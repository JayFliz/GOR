import { PrismaClient, Domain, SignalSpeed, SignalType, TimeHorizon, PatternStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.upsert({
    where: { email: "demo@example.com" },
    update: {},
    create: { email: "demo@example.com", name: "Demo User" }
  });

  await prisma.$transaction([
    prisma.patternRitual.deleteMany(),
    prisma.patternSignal.deleteMany(),
    prisma.weeklyRitualSignal.deleteMany(),
    prisma.signalTag.deleteMany(),
    prisma.aiGeneration.deleteMany(),
    prisma.pattern.deleteMany({ where: { userId: user.id } }),
    prisma.weeklyRitual.deleteMany({ where: { userId: user.id } }),
    prisma.signal.deleteMany({ where: { userId: user.id } }),
    prisma.autoCapturedSignal.deleteMany()
  ]);

  const signal = await prisma.signal.create({
    data: {
      userId: user.id,
      title: "AI infrastructure investment accelerating",
      description: "Large technology firms are increasing capital expenditure on compute and data center infrastructure.",
      domain: Domain.TECHNOLOGY,
      signalType: SignalType.EMERGING_PATTERN,
      signalSpeed: SignalSpeed.STRUCTURAL,
      timeHorizon: TimeHorizon.MEDIUM_TERM,
      confidenceScore: 0.74,
      sourceName: "Seed data",
      tags: {
        create: [{ tag: "ai" }, { tag: "infrastructure" }, { tag: "compute" }]
      }
    }
  });

  const ritual = await prisma.weeklyRitual.create({
    data: {
      userId: user.id,
      weekStart: new Date("2026-03-09"),
      weekEnd: new Date("2026-03-15"),
      title: "Week of March 9, 2026",
      summary: "This week reinforced the theme of infrastructure concentration in AI.",
      confidenceScore: 0.68,
      signals: {
        create: [{ signalId: signal.id }]
      }
    }
  });

  await prisma.pattern.create({
    data: {
      userId: user.id,
      name: "AI compressing junior knowledge work",
      description: "AI tools may be reducing apprenticeship-style routine work for early-career knowledge workers.",
      status: PatternStatus.EMERGING,
      convictionScore: 0.69,
      signals: {
        create: [{ signalId: signal.id }]
      },
      rituals: {
        create: [{ weeklyRitualId: ritual.id }]
      }
    }
  });

  await prisma.autoCapturedSignal.create({
    data: {
      title: "Leader statement creates near-term alliance uncertainty",
      summary: "A high-profile political statement may affect short-term expectations around alliance commitments.",
      sourceName: "Seed feed",
      signalSpeed: SignalSpeed.TACTICAL,
      confidenceScore: 0.57
    }
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
