-- AlterEnum
ALTER TYPE "BlueprintStatus" ADD VALUE 'ACTIVE';

-- DropIndex
DROP INDEX "Blueprint_analysisId_key";

-- AlterTable
ALTER TABLE "Blueprint" ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 1;

-- CreateIndex
CREATE UNIQUE INDEX "Blueprint_leadId_key" ON "Blueprint"("leadId");
