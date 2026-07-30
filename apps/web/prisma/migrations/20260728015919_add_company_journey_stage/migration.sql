-- CreateEnum
CREATE TYPE "JourneyStage" AS ENUM ('IMPLANTACAO', 'SITE', 'GOOGLE', 'CONTEUDO', 'PERFORMANCE', 'EVOLUCAO');

-- AlterTable
ALTER TABLE "Company" ADD COLUMN     "currentStage" "JourneyStage" NOT NULL DEFAULT 'IMPLANTACAO';
