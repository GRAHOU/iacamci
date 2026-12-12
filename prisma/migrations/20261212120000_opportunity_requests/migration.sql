-- CreateEnum
CREATE TYPE "OpportunityInterest" AS ENUM ('RECRUITMENT', 'INTERNSHIP', 'PARTNERSHIP', 'SPONSORSHIP', 'PROJECT', 'OTHER');

-- CreateEnum
CREATE TYPE "OpportunityRequestStatus" AS ENUM ('NEW', 'CONTACTED', 'CLOSED');

-- CreateTable
CREATE TABLE "OpportunityRequest" (
    "id" TEXT NOT NULL,
    "organization" TEXT NOT NULL,
    "contactName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "interest" "OpportunityInterest" NOT NULL,
    "message" TEXT NOT NULL,
    "privacyAcceptedAt" TIMESTAMP(3) NOT NULL,
    "status" "OpportunityRequestStatus" NOT NULL DEFAULT 'NEW',
    "handledAt" TIMESTAMP(3),
    "handledById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OpportunityRequest_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "OpportunityRequest_status_createdAt_idx" ON "OpportunityRequest"("status", "createdAt");

-- CreateIndex
CREATE INDEX "OpportunityRequest_email_createdAt_idx" ON "OpportunityRequest"("email", "createdAt");

-- AddForeignKey
ALTER TABLE "OpportunityRequest" ADD CONSTRAINT "OpportunityRequest_handledById_fkey" FOREIGN KEY ("handledById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
