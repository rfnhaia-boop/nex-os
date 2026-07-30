-- CreateEnum
CREATE TYPE "RequestCategory" AS ENUM ('OPERATIONAL', 'CONTENT', 'CORRECTION', 'MODULE_ACTIVATION', 'CORE_IMPROVEMENT', 'CUSTOM_DEVELOPMENT', 'QUESTION', 'INCIDENT');

-- CreateEnum
CREATE TYPE "EvolutionQueueStatus" AS ENUM ('ALREADY_EXISTS', 'ROADMAP', 'CUSTOM_PROPOSAL', 'NEEDS_MEETING', 'REJECTED', 'APPROVED', 'IN_DEVELOPMENT', 'DELIVERED');

-- AlterTable
ALTER TABLE "Request" ADD COLUMN     "aiSummary" TEXT,
ADD COLUMN     "attachmentRefs" TEXT[],
ADD COLUMN     "businessImpact" TEXT,
ADD COLUMN     "category" "RequestCategory" NOT NULL DEFAULT 'OPERATIONAL',
ADD COLUMN     "context" TEXT,
ADD COLUMN     "currentBehavior" TEXT,
ADD COLUMN     "desiredBehavior" TEXT,
ADD COLUMN     "evolutionQueueStatus" "EvolutionQueueStatus",
ADD COLUMN     "expectedBenefit" TEXT,
ADD COLUMN     "objective" TEXT,
ADD COLUMN     "problemReported" TEXT,
ADD COLUMN     "urgency" "BlueprintPriority";

-- CreateTable
CREATE TABLE "_ModuleToRequest" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_ModuleToRequest_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_ModuleToRequest_B_index" ON "_ModuleToRequest"("B");

-- CreateIndex
CREATE INDEX "Request_category_idx" ON "Request"("category");

-- AddForeignKey
ALTER TABLE "_ModuleToRequest" ADD CONSTRAINT "_ModuleToRequest_A_fkey" FOREIGN KEY ("A") REFERENCES "Module"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ModuleToRequest" ADD CONSTRAINT "_ModuleToRequest_B_fkey" FOREIGN KEY ("B") REFERENCES "Request"("id") ON DELETE CASCADE ON UPDATE CASCADE;
