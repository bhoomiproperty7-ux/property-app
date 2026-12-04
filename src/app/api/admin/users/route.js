import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma, withDbRetry } from "@/lib/prisma";
import { requireAdmin } from "@/lib/serverAuth";
import { ROLES, text } from "@/lib/validation";
import { notifyEmail, sendAccountVerifiedEmail, sendAccountRejectedEmail } from "@/lib/mailer";
import { getAppOrigin } from "@/lib/emailVerification";
import { hashPassword } from "@/lib/auth";
import { invalidateListingsCache } from "@/lib/cacheInvalidation";
import { adminJson, invalidateAdminCaches } from "@/lib/adminCache";

const safeUser = {
  id: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  adminArea: true,
  verified: true,
  verificationStatus: true,
  rejectionReason: true,
  rejectedAt: true,
  createdAt: true,
  documents: {
    select: {
      id: true,
      documentType: true,
      originalName: true,
      cloudinaryUrl: true,
      fileType: true,
      verificationStatus: true,
      rejectionReason: true,
      uploadedAt: true,
    },
    orderBy: { uploadedAt: "desc" },
  },
};

export async function GET(req) {
  try {
    const auth = await requireAdmin();
    if (!auth.user) return adminJson({ error: auth.error }, { status: auth.status });

    const { searchParams } = new URL(req.url);
    // FIFO order: First registered user appears first (createdAt: "asc" by default)
    const isDesc = searchParams.get("order") === "desc";
    const status = (searchParams.get("status") || "all").toLowerCase();
    const q = (searchParams.get("q") || "").trim();
    const likePattern = q ? `%${q}%` : null;
    const page = Math.max(parseInt(searchParams.get("page") || "1", 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "25", 10) || 25, 1), 100);
    const skip = (page - 1) * limit;
    const orderSql = isDesc ? Prisma.sql`DESC` : Prisma.sql`ASC`;

    const resultRows = await withDbRetry(() =>
      prisma.$queryRaw`
        WITH filtered AS (
          SELECT
            u."id",
            u."name",
            u."email",
            u."phone",
            u."role"::text AS "role",
            u."adminArea",
            u."verified",
            u."verificationStatus"::text AS "verificationStatus",
            u."rejectionReason",
            u."rejectedAt",
            u."createdAt"
          FROM "User" u
          WHERE (
            (${status} = 'rejected' AND u."verificationStatus" = 'REJECTED')
            OR (${status} = 'verified' AND u."verificationStatus" <> 'REJECTED' AND (u."verified" = true OR u."verificationStatus" = 'ACTIVE'))
            OR (${status} = 'pending' AND u."verificationStatus" = 'PENDING')
            OR (${status} NOT IN ('rejected', 'verified', 'pending') AND u."verificationStatus" <> 'REJECTED')
          )
          AND (
            ${likePattern}::text IS NULL
            OR u."name" ILIKE ${likePattern}
            OR u."email" ILIKE ${likePattern}
            OR u."phone" ILIKE ${likePattern}
            OR u."id" ILIKE ${likePattern}
          )
        ),
        page_rows AS (
          SELECT
            f.*,
            COALESCE(
              (
                SELECT json_agg(
                  json_build_object(
                    'id', d."id",
                    'documentType', d."documentType",
                    'originalName', d."originalName",
                    'cloudinaryUrl', d."cloudinaryUrl",
                    'fileType', d."fileType",
                    'verificationStatus', d."verificationStatus"::text,
                    'rejectionReason', d."rejectionReason",
                    'uploadedAt', d."uploadedAt"
                  )
                  ORDER BY d."uploadedAt" DESC
                )
                FROM "UserDocument" d
                WHERE d."userId" = f."id"
              ),
              '[]'::json
            ) AS "documents"
          FROM filtered f
          ORDER BY f."createdAt" ${orderSql}
          LIMIT ${limit} OFFSET ${skip}
        ),
        all_counts AS (
          SELECT
            COUNT(*) FILTER (WHERE "verificationStatus" <> 'REJECTED')::int AS "all",
            COUNT(*) FILTER (WHERE ("verified" = true OR "verificationStatus" = 'ACTIVE') AND "verificationStatus" <> 'REJECTED')::int AS "verified",
            COUNT(*) FILTER (WHERE "verificationStatus" = 'PENDING')::int AS "pending",
            COUNT(*) FILTER (WHERE "verificationStatus" = 'REJECTED')::int AS "rejected"
          FROM "User"
        )
        SELECT
          COALESCE((SELECT json_agg(page_rows ORDER BY page_rows."createdAt" ${orderSql}) FROM page_rows), '[]'::json) AS "users",
          (SELECT COUNT(*)::int FROM filtered) AS "total",
          (SELECT row_to_json(all_counts) FROM all_counts) AS "counts"
      `,
    );

    const row = resultRows?.[0] || {};
    const users = Array.isArray(row.users) ? row.users : [];
    const total = Number(row.total || 0);
    const counts = row.counts || { all: 0, verified: 0, pending: 0, rejected: 0 };
    const totalPages = Math.max(Math.ceil(total / limit), 1);

    return adminJson({
      users,
      total,
      page,
      limit,
      totalPages,
      counts,
    });
  } catch (error) {
    console.error("ADMIN USERS GET ERROR:", error);
    return adminJson({ error: error.message || "Failed to fetch users" }, { status: 500 });
  }
}

export async function PATCH(req) {
  const auth = await requireAdmin();
  if (!auth.user) return NextResponse.json({ error: auth.error }, { status: auth.status });
  if (auth.user.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Super-admin access required" }, { status: 403 });
  const body = await req.json().catch(() => null);
  if (!body?.userId || typeof body.userId !== "string") return NextResponse.json({ error: "userId is required" }, { status: 400 });
  const target = await prisma.user.findUnique({ where: { id: body.userId } });
  if (!target) return NextResponse.json({ error: "User not found" }, { status: 404 });
  if (target.id === auth.user.id && body.role && body.role !== "SUPER_ADMIN") return NextResponse.json({ error: "You cannot remove your own super-admin access" }, { status: 400 });
  if (body.role && !ROLES.includes(body.role)) return NextResponse.json({ error: "Invalid role" }, { status: 400 });
  if (body.role === "AREA_ADMIN" && !text(body.adminArea ?? target.adminArea, { min: 2, max: 80, required: true })) return NextResponse.json({ error: "Area admins require an assigned city" }, { status: 400 });
  if (body.verified !== undefined && typeof body.verified !== "boolean") return NextResponse.json({ error: "verified must be a boolean" }, { status: 400 });
  const data = {};
  if (body.role) data.role = body.role;
  if (body.adminArea !== undefined) data.adminArea = body.role === "AREA_ADMIN" || target.role === "AREA_ADMIN" ? text(body.adminArea, { min: 2, max: 80 }) : null;
  const requestedPassword =
    typeof body.password === "string"
      ? body.password.trim()
      : typeof body.newPassword === "string"
      ? body.newPassword.trim()
      : "";
  if (requestedPassword) {
    if (requestedPassword.length < 6 || requestedPassword.length > 128) {
      return NextResponse.json({ error: "Password must be 6–128 characters" }, { status: 400 });
    }
    data.passwordHash = await hashPassword(requestedPassword);
    data.sessionVersion = { increment: 1 };
  }

  if (body.action === "RESEND_VERIFICATION_EMAIL") {
    const origin = getAppOrigin(req);
    const emailResult = await notifyEmail({
      to: target.email,
      subject: "🎉 Your Yourdreamland Account is Verified by Admin - Start Posting Properties!",
      heading: "Account Verified Successfully!",
      message: `Hello ${target.name || "User"},\n\nGreat news! Your account and identity documents have been reviewed and approved by the administrator. Your Yourdreamland account is ACTIVE and verified.\n\nYou are now fully eligible to post and manage property listings on Yourdreamland for FREE.\n\nClick the button below to start posting your properties:`,
      action: {
        label: "Post Property Now",
        url: `${origin}/post-property`,
      },
    });
    return NextResponse.json({
      ok: Boolean(emailResult?.ok),
      emailSent: Boolean(emailResult?.ok),
      error: emailResult?.ok ? undefined : emailResult?.error,
      message: emailResult?.ok
        ? `Verification email sent successfully to ${target.email}`
        : `Email delivery failed: ${emailResult?.error || "Unknown error"}`,
    });
  }

  if (body.action === "REJECT" || body.verificationStatus === "REJECTED") {
    const reason = typeof body.rejectionReason === "string" && body.rejectionReason.trim()
      ? body.rejectionReason.trim().slice(0, 500)
      : "Account rejected by administrator.";
    data.verificationStatus = "REJECTED";
    data.verified = false;
    data.verifiedAt = null;
    data.rejectedAt = new Date();
    data.rejectionReason = reason;
  } else if (body.action === "RESTORE" || body.action === "RESET_PENDING" || (body.verificationStatus === "PENDING" && target.verificationStatus === "REJECTED")) {
    data.verificationStatus = "PENDING";
    data.verified = false;
    data.verifiedAt = null;
    data.rejectedAt = null;
    data.rejectionReason = null;
  }

  if (body.verified !== undefined) {
    if (body.verified === true) {
      const userDocs = await prisma.userDocument.findMany({
        where: { userId: target.id },
        select: { id: true, documentType: true, verificationStatus: true },
      });
      if (!userDocs.length) {
        return NextResponse.json(
          { error: "Cannot verify user: No verification documents have been uploaded by this user." },
          { status: 400 }
        );
      }
      const unverified = userDocs.filter((d) => d.verificationStatus !== "VERIFIED");
      if (unverified.length > 0) {
        return NextResponse.json(
          {
            error: `Cannot verify user: ${unverified.length} document(s) are not verified yet. Please review and verify all documents first.`,
          },
          { status: 400 }
        );
      }
      data.verified = true;
      data.verificationStatus = "ACTIVE";
      data.verifiedAt = new Date();
      data.rejectedAt = null;
      data.rejectionReason = null;
    } else {
      data.verified = false;
      data.verifiedAt = null;
      if (target.verificationStatus !== "REJECTED" && !data.verificationStatus) {
        data.verificationStatus = "PENDING";
      }
    }
  }
  if (!Object.keys(data).length) return NextResponse.json({ error: "No changes supplied" }, { status: 400 });
  const user = await prisma.user.update({ where: { id: target.id }, data: { ...data }, select: safeUser });

  await prisma.adminAudit.create({
    data: {
      adminId: auth.user.id,
      action: data.verificationStatus === "REJECTED" ? "USER_REJECTED" : "USER_UPDATED",
      targetType: "USER",
      targetId: target.id,
      metadata: {
        changedFields: Object.keys(data),
        previousRole: target.role,
        nextRole: user.role,
        verified: user.verified,
        verificationStatus: user.verificationStatus,
        rejectionReason: data.rejectionReason || null,
      },
    },
  });
  invalidateAdminCaches();
  if (data.verified !== undefined) {
    invalidateListingsCache();
  }

  // Send email to user's Gmail on Account Verification or Rejection
  let emailSent = false;
  const origin = getAppOrigin(req);

  if (data.verificationStatus === "ACTIVE" || body.verified === true) {
    const emailResult = await sendAccountVerifiedEmail({
      user: { ...target, ...data },
      origin,
    }).catch((err) => ({ ok: false, error: err?.message }));
    emailSent = Boolean(emailResult?.ok);
  } else if (data.verificationStatus === "REJECTED") {
    const emailResult = await sendAccountRejectedEmail({
      user: { ...target, ...data },
      reason: data.rejectionReason,
      origin,
    }).catch((err) => ({ ok: false, error: err?.message }));
    emailSent = Boolean(emailResult?.ok);
  }

  return NextResponse.json({ user, emailSent });
}
