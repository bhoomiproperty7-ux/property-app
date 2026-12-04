import { NextResponse } from "next/server";
import { prisma, withDbRetry } from "@/lib/prisma";
import { requireAdmin } from "@/lib/serverAuth";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.user) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const users = await withDbRetry(() =>
    prisma.user.findMany({
      where: { verificationStatus: "ACTIVE" },
      orderBy: { createdAt: "asc" },
      take: 100,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        verifiedAt: true,
        verificationStatus: true,
        _count: { select: { documents: true } },
      },
    }),
  );

  const summarized = users.map(({ _count, ...user }) => ({
    ...user,
    documentsVerified: _count.documents,
  }));

  return NextResponse.json({ users: summarized });
}
