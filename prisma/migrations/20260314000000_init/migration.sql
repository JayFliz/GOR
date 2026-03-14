-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Domain" AS ENUM ('TECHNOLOGY', 'ECONOMICS', 'GEOPOLITICS', 'CULTURE', 'ENVIRONMENT', 'OTHER');

-- CreateEnum
CREATE TYPE "SignalType" AS ENUM ('EVENT', 'WEAK_SIGNAL', 'EMERGING_PATTERN', 'CONTRADICTION', 'QUESTION', 'TREND');

-- CreateEnum
CREATE TYPE "SignalSpeed" AS ENUM ('TACTICAL', 'STRATEGIC', 'STRUCTURAL');

-- CreateEnum
CREATE TYPE "TimeHorizon" AS ENUM ('SHORT_TERM', 'MEDIUM_TERM', 'LONG_TERM');

-- CreateEnum
CREATE TYPE "InboxStatus" AS ENUM ('PENDING', 'APPROVED', 'DISMISSED');

-- CreateEnum
CREATE TYPE "PatternStatus" AS ENUM ('EMERGING', 'STRENGTHENING', 'STABLE', 'WEAKENING', 'RETIRED');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Signal" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "domain" "Domain" NOT NULL,
    "signalType" "SignalType" NOT NULL,
    "signalSpeed" "SignalSpeed" NOT NULL,
    "timeHorizon" "TimeHorizon" NOT NULL,
    "confidenceScore" DOUBLE PRECISION NOT NULL DEFAULT 0.5,
    "sourceName" TEXT,
    "sourceUrl" TEXT,
    "geography" TEXT,
    "observedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Signal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SignalTag" (
    "id" TEXT NOT NULL,
    "signalId" TEXT NOT NULL,
    "tag" TEXT NOT NULL,

    CONSTRAINT "SignalTag_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AutoCapturedSignal" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "rawText" TEXT,
    "domainGuess" "Domain",
    "signalTypeGuess" "SignalType",
    "signalSpeed" "SignalSpeed" NOT NULL DEFAULT 'TACTICAL',
    "timeHorizon" "TimeHorizon",
    "confidenceScore" DOUBLE PRECISION NOT NULL DEFAULT 0.5,
    "sourceName" TEXT NOT NULL,
    "sourceUrl" TEXT,
    "observedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" "InboxStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AutoCapturedSignal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WeeklyRitual" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "weekStart" TIMESTAMP(3) NOT NULL,
    "weekEnd" TIMESTAMP(3) NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT,
    "emergingPatterns" TEXT,
    "contradictions" TEXT,
    "implications" TEXT,
    "openQuestions" TEXT,
    "confidenceScore" DOUBLE PRECISION NOT NULL DEFAULT 0.5,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WeeklyRitual_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WeeklyRitualSignal" (
    "id" TEXT NOT NULL,
    "weeklyRitualId" TEXT NOT NULL,
    "signalId" TEXT NOT NULL,

    CONSTRAINT "WeeklyRitualSignal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Pattern" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "status" "PatternStatus" NOT NULL DEFAULT 'EMERGING',
    "convictionScore" DOUBLE PRECISION NOT NULL DEFAULT 0.5,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Pattern_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PatternSignal" (
    "id" TEXT NOT NULL,
    "patternId" TEXT NOT NULL,
    "signalId" TEXT NOT NULL,

    CONSTRAINT "PatternSignal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PatternRitual" (
    "id" TEXT NOT NULL,
    "patternId" TEXT NOT NULL,
    "weeklyRitualId" TEXT NOT NULL,

    CONSTRAINT "PatternRitual_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AiGeneration" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT,
    "promptType" TEXT NOT NULL,
    "modelName" TEXT NOT NULL,
    "inputJson" JSONB NOT NULL,
    "outputText" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AiGeneration_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "SignalTag_signalId_tag_key" ON "SignalTag"("signalId", "tag");

-- CreateIndex
CREATE UNIQUE INDEX "WeeklyRitualSignal_weeklyRitualId_signalId_key" ON "WeeklyRitualSignal"("weeklyRitualId", "signalId");

-- CreateIndex
CREATE UNIQUE INDEX "PatternSignal_patternId_signalId_key" ON "PatternSignal"("patternId", "signalId");

-- CreateIndex
CREATE UNIQUE INDEX "PatternRitual_patternId_weeklyRitualId_key" ON "PatternRitual"("patternId", "weeklyRitualId");

-- AddForeignKey
ALTER TABLE "Signal" ADD CONSTRAINT "Signal_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SignalTag" ADD CONSTRAINT "SignalTag_signalId_fkey" FOREIGN KEY ("signalId") REFERENCES "Signal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WeeklyRitual" ADD CONSTRAINT "WeeklyRitual_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WeeklyRitualSignal" ADD CONSTRAINT "WeeklyRitualSignal_weeklyRitualId_fkey" FOREIGN KEY ("weeklyRitualId") REFERENCES "WeeklyRitual"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WeeklyRitualSignal" ADD CONSTRAINT "WeeklyRitualSignal_signalId_fkey" FOREIGN KEY ("signalId") REFERENCES "Signal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pattern" ADD CONSTRAINT "Pattern_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PatternSignal" ADD CONSTRAINT "PatternSignal_patternId_fkey" FOREIGN KEY ("patternId") REFERENCES "Pattern"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PatternSignal" ADD CONSTRAINT "PatternSignal_signalId_fkey" FOREIGN KEY ("signalId") REFERENCES "Signal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PatternRitual" ADD CONSTRAINT "PatternRitual_patternId_fkey" FOREIGN KEY ("patternId") REFERENCES "Pattern"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PatternRitual" ADD CONSTRAINT "PatternRitual_weeklyRitualId_fkey" FOREIGN KEY ("weeklyRitualId") REFERENCES "WeeklyRitual"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AiGeneration" ADD CONSTRAINT "AiGeneration_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
