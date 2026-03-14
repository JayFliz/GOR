import { prisma } from "@/lib/db/prisma";
import { createSignalSchema } from "@/lib/utils/validation";

const DEMO_USER_EMAIL = "demo@example.com";

async function getDemoUserId() {
  const user = await prisma.user.findUnique({ where: { email: DEMO_USER_EMAIL } });
  if (!user) {
    throw new Error("Demo user not found. Run seed first.");
  }
  return user.id;
}

export async function listSignals() {
  return prisma.signal.findMany({
    orderBy: { observedAt: "desc" },
    include: { tags: true }
  });
}

export async function createSignal(input: unknown) {
  const parsed = createSignalSchema.parse(input);
  const userId = await getDemoUserId();

  return prisma.signal.create({
    data: {
      userId,
      title: parsed.title,
      description: parsed.description,
      domain: parsed.domain,
      signalType: parsed.signalType,
      signalSpeed: parsed.signalSpeed,
      timeHorizon: parsed.timeHorizon,
      confidenceScore: parsed.confidenceScore,
      sourceName: parsed.sourceName,
      sourceUrl: parsed.sourceUrl,
      geography: parsed.geography,
      tags: {
        create: parsed.tags.map((tag) => ({ tag }))
      }
    },
    include: { tags: true }
  });
}

export async function approveAutoCapturedSignal(autoCapturedSignalId: string) {
  const userId = await getDemoUserId();
  const candidate = await prisma.autoCapturedSignal.findUnique({ where: { id: autoCapturedSignalId } });

  if (!candidate) {
    throw new Error("Auto-captured signal not found.");
  }

  const signal = await prisma.signal.create({
    data: {
      userId,
      title: candidate.title,
      description: candidate.summary,
      domain: candidate.domainGuess ?? "OTHER",
      signalType: candidate.signalTypeGuess ?? "WEAK_SIGNAL",
      signalSpeed: candidate.signalSpeed,
      timeHorizon: candidate.timeHorizon ?? "SHORT_TERM",
      confidenceScore: candidate.confidenceScore,
      sourceName: candidate.sourceName,
      sourceUrl: candidate.sourceUrl
    }
  });

  await prisma.autoCapturedSignal.update({
    where: { id: autoCapturedSignalId },
    data: { status: "APPROVED" }
  });

  return signal;
}

export async function listInbox() {
  return prisma.autoCapturedSignal.findMany({
    where: { status: "PENDING" },
    orderBy: { createdAt: "desc" }
  });
}
