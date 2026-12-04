import { after, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { parseLocationString } from "@/lib/indianLocations";
import { hashPassword } from "@/lib/auth";
import { email, personName, phone } from "@/lib/validation";
import { validateCountryPhone } from "@/lib/phoneCountries";
import { getAppOrigin, sendEmailVerificationOtp } from "@/lib/emailVerification";
import { sendAdminNewUserNotification } from "@/lib/mailer";
import { destroyUserDocument, uploadUserDocument, validateDocument } from "@/lib/userDocuments";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function uploadAndSaveSignupDocuments(validatedFiles, userId) {
  const results = await Promise.allSettled(
    validatedFiles.map(({ file, documentType, bytes }) =>
      uploadUserDocument(file, userId, documentType, { validatedBytes: bytes })
    )
  );

  const succeededUploads = [];
  let hasUploadFailure = false;

  results.forEach((outcome, index) => {
    if (outcome.status === "fulfilled") {
      succeededUploads.push({
        documentType: validatedFiles[index].documentType,
        document: outcome.value,
      });
    } else {
      hasUploadFailure = true;
      console.error(
        `SIGNUP DOCUMENT UPLOAD ERROR (${validatedFiles[index].documentType}):`,
        outcome.reason?.message || outcome.reason
      );
    }
  });

  if (succeededUploads.length > 0) {
    try {
      await prisma.userDocument.createMany({
        data: succeededUploads.map(({ documentType, document }) => ({
          userId,
          documentType,
          originalName: document.originalName,
          cloudinaryUrl: document.cloudinaryUrl,
          cloudinaryPublicId: document.cloudinaryPublicId,
          fileType: document.fileType,
          format: document.format,
          resourceType: document.resourceType,
          size: document.size,
        })),
      });
    } catch (dbError) {
      console.error("SIGNUP DOCUMENT DB SAVE ERROR:", dbError?.message || dbError);
      // Roll back Cloudinary assets if persisting metadata to PostgreSQL failed
      // so orphaned files do not accumulate without DB references.
      await Promise.allSettled(
        succeededUploads.map(({ document }) =>
          destroyUserDocument(document.cloudinaryPublicId, document.resourceType)
        )
      );
      return { documentUploadPending: true };
    }
  }

  return { documentUploadPending: hasUploadFailure };
}

export async function POST(req) {
  try {
    const body = await req.formData().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: "Invalid registration form" }, { status: 400 });
    }

    const value = (key) => String(body.get(key) || "");

    const nameValue = value("name");
    const emailValue = value("email");
    const phoneValue = value("phone");
    const phoneCountryValue = value("phoneCountry").trim();
    const password = value("password");
    const role = value("role");
    const preferredLocationValue = value("preferredLocation").trim();
    let preferredCityValue = value("preferredCity").trim();

    if (!preferredCityValue && preferredLocationValue) {
      const parsedLoc = parseLocationString(preferredLocationValue);
      preferredCityValue = parsedLoc.city || preferredLocationValue;
    }

    const name = personName(nameValue);
    const safeEmail = email(emailValue);
    const countryPhoneResult = phoneCountryValue
      ? validateCountryPhone(phoneValue, phoneCountryValue)
      : null;
    const safePhone = phoneCountryValue
      ? countryPhoneResult?.valid
        ? countryPhoneResult.normalized
        : null
      : phone(phoneValue);

    if (
      !name ||
      !safeEmail ||
      !safePhone ||
      typeof password !== "string" ||
      password.length < 12 ||
      password.length > 128
    ) {
      return NextResponse.json(
        {
          error:
            (phoneCountryValue &&
              countryPhoneResult &&
              !countryPhoneResult.valid &&
              countryPhoneResult.error) ||
            "Use a valid name, email, phone, and a password of 12–128 characters",
        },
        { status: 400 }
      );
    }

    const documents = [
      ["aadhaarDocument", "AADHAAR"],
      ["panDocument", "PAN"],
      ["addressProofDocument", "ADDRESS_PROOF"],
    ];

    const files = documents.map(([key, documentType]) => ({
      file: body.get(key),
      documentType,
    }));

    const allowedSignupRoles = ["BUYER", "OWNER", "BROKER"];
    const safeRole = allowedSignupRoles.includes(role) ? role : "BUYER";

    // Run document validation, duplicate user check, and password hashing concurrently
    const [docValidationOutcome, existing, passwordHash] = await Promise.all([
      Promise.all(
        files.map(async ({ file, documentType }) => ({
          file,
          documentType,
          bytes: await validateDocument(file, documentType),
        }))
      ).then(
        (validatedFiles) => ({ ok: true, validatedFiles }),
        (error) => ({ ok: false, error })
      ),
      prisma.user.findFirst({
        where: {
          OR: [{ email: safeEmail }, { phone: safePhone }],
        },
        select: { id: true },
      }),
      hashPassword(password),
    ]);

    if (!docValidationOutcome.ok) {
      return NextResponse.json(
        { error: docValidationOutcome.error?.message || "Invalid document." },
        { status: 400 }
      );
    }

    if (existing) {
      return NextResponse.json(
        { error: "An account with this email or phone already exists" },
        { status: 409 }
      );
    }

    const submittedAt = new Date();
    const verificationDeadline = new Date(submittedAt.getTime() + 24 * 60 * 60 * 1000);

    let user;
    try {
      user = await prisma.user.create({
        data: {
          name,
          email: safeEmail,
          phone: safePhone,
          passwordHash,
          role: safeRole,
          verificationSubmittedAt: submittedAt,
          verificationDeadline,
          preferredLocation: preferredLocationValue || null,
          preferredCity: preferredCityValue || null,
        },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
        },
      });
    } catch (error) {
      if (error?.code === "P2002") {
        return NextResponse.json(
          { error: "An account with this email or phone already exists" },
          { status: 409 }
        );
      }
      throw error;
    }

    console.log("User created:", user.id);

    const origin = getAppOrigin(req);

    // Schedule non-critical background tasks via Next.js after() so they complete reliably
    // on Vercel serverless without adding latency to the signup response or competing with OTP SMTP.
    after(async () => {
      await Promise.allSettled([
        (async () => {
          const totalUsers = await prisma.user.count();
          await sendAdminNewUserNotification({
            user,
            userCount: totalUsers,
            origin,
          });
        })().catch((err) => console.error("Admin notification background error:", err?.message)),
        prisma.deletedUser
          .updateMany({
            where: {
              OR: [{ email: safeEmail }, { phone: safePhone }],
              reRegisteredUserId: null,
            },
            data: {
              reRegisteredAt: new Date(),
              reRegisteredUserId: user.id,
            },
          })
          .catch((err) => console.warn("DeletedUser archive update error:", err?.message)),
      ]);
    });

    // Run Cloudinary document uploads and verification OTP email delivery in parallel
    const [uploadOutcome, verificationEmail] = await Promise.all([
      uploadAndSaveSignupDocuments(docValidationOutcome.validatedFiles, user.id),
      sendEmailVerificationOtp({
        user,
        origin,
        skipRateLimitCheck: true,
        isNewUser: true,
      }).catch((err) => {
        console.error("Signup verification OTP error:", err?.message || err);
        return { ok: false, error: err?.message || "Email delivery failed" };
      }),
    ]);

    return NextResponse.json(
      {
        ok: true,
        email: user.email,
        emailSent: Boolean(verificationEmail?.ok),
        cooldownSeconds: verificationEmail?.ok ? verificationEmail.cooldownSeconds : 0,
        message: verificationEmail?.ok
          ? "Account created! We sent a verification code to your email."
          : "Your account was saved, but we could not send the verification code. Please request a new code.",
        documentsUploadPending: uploadOutcome.documentUploadPending,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("SIGNUP API ERROR:", error);

    return NextResponse.json(
      {
        error: "Something went wrong while creating your account.",
        details: process.env.NODE_ENV === "development" ? error?.message : undefined,
      },
      { status: 500 }
    );
  }
}
