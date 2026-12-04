-- Remove plaintext password columns and any stored plaintext password values.
-- Also ensure DeletedUser exists if migrations are applied to a fresh database
-- that was not previously initialized via `prisma db push`.

CREATE TABLE IF NOT EXISTS "DeletedUser" (
  "id" TEXT NOT NULL,
  "originalUserId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "passwordHash" TEXT NOT NULL,
  "role" TEXT NOT NULL,
  "verificationStatus" TEXT NOT NULL,
  "deletedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "deletedBy" TEXT NOT NULL,
  "note" TEXT,
  "reRegisteredAt" TIMESTAMP(3),
  "reRegisteredUserId" TEXT,

  CONSTRAINT "DeletedUser_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "DeletedUser_originalUserId_key" ON "DeletedUser"("originalUserId");
CREATE INDEX IF NOT EXISTS "DeletedUser_email_idx" ON "DeletedUser"("email");
CREATE INDEX IF NOT EXISTS "DeletedUser_phone_idx" ON "DeletedUser"("phone");

ALTER TABLE "User" DROP COLUMN IF EXISTS "plainPassword";
ALTER TABLE IF EXISTS "DeletedUser" DROP COLUMN IF EXISTS "plainPassword";
