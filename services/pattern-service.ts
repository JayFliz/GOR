import { prisma } from "@/lib/db/prisma";
import { createPatternSchema } from "@/lib/utils/validation";

const DEMO_USER_EMAIL = "demo@example.com";

async function getDemoUserId() {
  const user = await prisma.user.findUnique({ where: { email: DEMO_USER_EMAIL } });
  if (!user) {
    throw new Error("Demo user not found. Run seed first.");
  }
  return user.id;
}

export async function listPatterns() {
  return prisma.pattern.findMany({
    include: { signals: { include: { signal: true } } },
    orderBy: { updatedAt: "desc" }
  });
}

export async function createPattern(input: unknown) {
  const parsed = createPatternSchema.parse(input);
  const userId = await getDemoUserId();

  return prisma.pattern.create({
    data: {
      userId,
      name: parsed.name,
      description: parsed.description,
      convictionScore: parsed.convictionScore,
      signals: {
        create: parsed.signalIds.map((signalId) => ({ signalId }))
      }
    }
  });
}
