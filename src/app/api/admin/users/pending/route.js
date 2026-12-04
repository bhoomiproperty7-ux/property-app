import { NextResponse } from "next/server";
import { prisma, withDbRetry } from "@/lib/prisma";
import { requireAdmin } from "@/lib/serverAuth";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.user) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const now = new Date();
  const [, users] = await withDbRetry(() =>
    Promise.all([
      prisma.user.updateMany({
        where: { verificationStatus: "PENDING", verificationDeadline: { lt: now } },
        data: { verificationStatus: "EXPIRED" },
      }),
      prisma.user.findMany({
        where: {
          verificationStatus: "PENDING",
          OR: [{ verificationDeadline: null }, { verificationDeadline: { gte: now } }],
        },
        orderBy: { verificationSubmittedAt: "asc" },
        take: 100,
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          createdAt: true,
          verificationSubmittedAt: true,
          verificationDeadline: true,
          verificationStatus: true,
          documents: { select: { verificationStatus: true } },
        },
      }),
    ]),
  );

  const summarized = users.map(({ documents, ...user }) => ({
    ...user,
    documentCount: documents.length,
    verifiedDocuments: documents.filter((d) => d.verificationStatus === "VERIFIED").length,
    pendingDocuments: documents.filter((d) => d.verificationStatus === "PENDING").length,
    rejectedDocuments: documents.filter((d) => d.verificationStatus === "REJECTED").length,
  }));

  return NextResponse.json({ users: summarized });
}
