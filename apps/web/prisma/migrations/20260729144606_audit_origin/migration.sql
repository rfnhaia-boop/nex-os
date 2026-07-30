-- CreateEnum
CREATE TYPE "AuditOrigin" AS ENUM ('TEAM', 'CLIENT', 'SYSTEM', 'AI');

-- AlterTable
ALTER TABLE "AuditLog" ADD COLUMN     "origin" "AuditOrigin" NOT NULL DEFAULT 'TEAM';
