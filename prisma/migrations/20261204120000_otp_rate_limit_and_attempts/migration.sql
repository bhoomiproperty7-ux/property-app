-- Add OTP attempt tracking and soft invalidation for cooldown & rate limiting.
-- Drop unique constraint on tokenHash so historical rows retained for rate-limit
-- accounting cannot collide if the same 6-digit OTP is generated later.
DROP INDEX IF EXISTS "EmailVerificationToken_tokenHash_key";

ALTER TABLE "EmailVerificationToken"
  ADD COLUMN IF NOT EXISTS "invalidatedAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "attempts" INTEGER NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS "EmailVerificationToken_userId_createdAt_idx"
  ON "EmailVerificationToken"("userId", "createdAt");
