import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { fetchIngestionBatch, getIngestionSourceCatalog } from "@/lib/ingestion/rss";

export async function GET() {
  const [catalog, inbox] = await Promise.all([
    Promise.resolve(getIngestionSourceCatalog()),
    prisma.autoCapturedSignal.findMany({
      select: { sourceName: true, createdAt: true },
      orderBy: { createdAt: "desc" },
      take: 100
    })
  ]);

  return NextResponse.json({
    sources: catalog.map((source) => ({
      ...source,
      recentItems: inbox.filter((item) => item.sourceName.includes(source.name)).length
    }))
  });
}

export async function POST() {
  const { items, sources: sourceRuns } = await fetchIngestionBatch();
  let inserted = 0;
  let skipped = 0;

  for (const item of items) {
    const existing = item.link
      ? await prisma.autoCapturedSignal.findFirst({
          where: {
            OR: [
              { sourceUrl: item.link },
              { title: item.title, sourceName: item.sourceName }
            ]
          }
        })
      : await prisma.autoCapturedSignal.findFirst({
          where: { title: item.title, sourceName: item.sourceName }
        });

    if (existing) {
      skipped += 1;
      continue;
    }

    await prisma.autoCapturedSignal.create({
      data: {
        title: item.title,
        summary: item.summary ?? item.title,
        rawText: item.summary ?? item.title,
        sourceName: item.sourceName,
        sourceUrl: item.link,
        observedAt: item.observedAt,
        signalSpeed: item.signalSpeed,
        domainGuess: item.domainGuess,
        signalTypeGuess: item.signalTypeGuess,
        timeHorizon: item.timeHorizon,
        confidenceScore: item.confidenceScore ?? 0.55
      }
    });

    inserted += 1;
  }

  return NextResponse.json({
    inserted,
    skipped,
    fetched: items.length,
    sources: sourceRuns
  });
}
