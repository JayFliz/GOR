import { prisma } from "@/lib/db/prisma";
import { createRitualSchema } from "@/lib/utils/validation";

const DEMO_USER_EMAIL = "demo@example.com";

async function getDemoUserId() {
  const user = await prisma.user.findUnique({ where: { email: DEMO_USER_EMAIL } });
  if (!user) {
    throw new Error("Demo user not found. Run seed first.");
  }
  return user.id;
}

export async function listRituals() {
  return prisma.weeklyRitual.findMany({
    include: { signals: { include: { signal: true } } },
    orderBy: { weekStart: "desc" }
  });
}

export async function createRitual(input: unknown) {
  const parsed = createRitualSchema.parse(input);
  const userId = await getDemoUserId();

  return prisma.weeklyRitual.create({
    data: {
      userId,
      title: parsed.title,
      weekStart: new Date(parsed.weekStart),
      weekEnd: new Date(parsed.weekEnd),
      summary: parsed.summary,
      signals: {
        create: parsed.signalIds.map((signalId) => ({ signalId }))
      }
    }
  });
}
