type SignalSpeed = "TACTICAL" | "STRATEGIC" | "STRUCTURAL";
type Domain = "TECHNOLOGY" | "ECONOMICS" | "GEOPOLITICS" | "CULTURE" | "ENVIRONMENT" | "OTHER";
type SignalType = "EVENT" | "WEAK_SIGNAL" | "EMERGING_PATTERN" | "CONTRADICTION" | "QUESTION" | "TREND";
type TimeHorizon = "SHORT_TERM" | "MEDIUM_TERM" | "LONG_TERM";

export type FeedItem = {
  sourceId: string;
  sourceName: string;
  title: string;
  summary?: string;
  link?: string;
  observedAt?: Date;
  signalSpeed: SignalSpeed;
  domainGuess?: Domain;
  signalTypeGuess?: SignalType;
  timeHorizon?: TimeHorizon;
  confidenceScore?: number;
};

export type IngestionSource = {
  id: string;
  name: string;
  lane: SignalSpeed;
  transport: "api" | "rss" | "html";
  description: string;
};

export type IngestionRunSummary = {
  source: IngestionSource;
  fetched: number;
  error?: string;
};

const DEFAULT_RSS_FEEDS = [
  "https://www.reuters.com/world/rss",
  "https://www.reuters.com/technology/rss"
];

const DEFAULT_OECD_PAGES = [
  "https://www.oecd.org/en/data/insights/data-explainers/2024/09/api.html"
];

const DEFAULT_IMF_PAGES = [
  "https://data.imf.org/en/datasets/IMF.STA%3ACOFER",
  "https://data.imf.org/en/datasets/IMF.RES%3AWEO"
];

const WORLD_BANK_INDICATORS: Array<{ code: string; label: string }> = [
  { code: "NY.GDP.MKTP.KD.ZG", label: "World GDP growth" },
  { code: "FP.CPI.TOTL.ZG", label: "World inflation" },
  { code: "NE.GDI.TOTL.ZS", label: "World investment share of GDP" }
];

const INGESTION_SOURCE_CATALOG: IngestionSource[] = [
  {
    id: "arxiv",
    name: "arXiv",
    lane: "STRUCTURAL",
    transport: "api",
    description: "Research preprints for slow-moving technical and scientific shifts."
  },
  {
    id: "world-bank",
    name: "World Bank",
    lane: "STRUCTURAL",
    transport: "api",
    description: "Global macro and development indicators for structural context."
  },
  {
    id: "oecd",
    name: "OECD",
    lane: "STRUCTURAL",
    transport: "html",
    description: "Institutional analysis and data publication pages for slower changes."
  },
  {
    id: "imf",
    name: "IMF",
    lane: "STRUCTURAL",
    transport: "html",
    description: "Macro dataset pages and releases that affect structural narratives."
  },
  {
    id: "rss-public-feeds",
    name: "Public RSS feeds",
    lane: "TACTICAL",
    transport: "rss",
    description: "Breaking news, official statements, and other fast-moving public feeds."
  }
];

function listFromEnv(value: string | undefined, fallback: string[]) {
  if (!value?.trim()) {
    return fallback;
  }

  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function decodeXml(value: string) {
  return value
    .replace(/<!\[CDATA\[(.*?)\]\]>/gs, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function stripHtml(value: string) {
  return value
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getTagValue(block: string, tag: string) {
  const match = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"));
  return match ? decodeXml(match[1]) : "";
}

function getAttr(block: string, attr: string) {
  const match = block.match(new RegExp(`${attr}="([^"]+)"`, "i"));
  return match ? match[1] : "";
}

function getMetaContent(html: string, name: string) {
  const match = html.match(
    new RegExp(`<meta[^>]+(?:name|property)=["']${name}["'][^>]+content=["']([^"']+)["']`, "i")
  );
  return match ? decodeXml(match[1]) : "";
}

async function fetchText(url: string) {
  const response = await fetch(url, {
    headers: {
      "User-Agent": "global-orientation-scaffold/0.1"
    },
    next: { revalidate: 0 }
  });

  if (!response.ok) {
    throw new Error(`Fetch failed: ${response.status} ${response.statusText}`);
  }

  return response.text();
}

async function fetchJson<T>(url: string) {
  const response = await fetch(url, {
    headers: {
      "User-Agent": "global-orientation-scaffold/0.1"
    },
    next: { revalidate: 0 }
  });

  if (!response.ok) {
    throw new Error(`Fetch failed: ${response.status} ${response.statusText}`);
  }

  return response.json() as Promise<T>;
}

function parseRss(xml: string, sourceId: string, fallbackName: string, lane: SignalSpeed): FeedItem[] {
  const channelTitle = getTagValue(xml, "title") || fallbackName;
  const itemMatches = [...xml.matchAll(/<item\b[\s\S]*?<\/item>/gi)];
  const entryMatches = [...xml.matchAll(/<entry\b[\s\S]*?<\/entry>/gi)];
  const blocks = itemMatches.length ? itemMatches.map((match) => match[0]) : entryMatches.map((match) => match[0]);

  return blocks.slice(0, 6).map((block) => {
    const title = getTagValue(block, "title");
    const summary = getTagValue(block, "description") || getTagValue(block, "summary");
    const link = getTagValue(block, "link") || getAttr(block, "href");
    const dateValue = getTagValue(block, "pubDate") || getTagValue(block, "updated") || getTagValue(block, "published");

    return {
      sourceId,
      sourceName: channelTitle,
      title,
      summary,
      link,
      observedAt: dateValue ? new Date(dateValue) : undefined,
      signalSpeed: lane,
      domainGuess: "OTHER",
      signalTypeGuess: lane === "TACTICAL" ? "EVENT" : "WEAK_SIGNAL",
      timeHorizon: lane === "TACTICAL" ? "SHORT_TERM" : "MEDIUM_TERM",
      confidenceScore: lane === "TACTICAL" ? 0.58 : 0.54
    };
  });
}

async function fetchArxiv(): Promise<FeedItem[]> {
  const query = process.env.ARXIV_QUERY ?? 'all:"artificial intelligence"';
  const maxResults = Number(process.env.ARXIV_MAX_RESULTS ?? 4);
  const url =
    `https://export.arxiv.org/api/query?search_query=${encodeURIComponent(query)}` +
    `&sortBy=submittedDate&sortOrder=descending&start=0&max_results=${maxResults}`;
  const xml = await fetchText(url);
  const entries = [...xml.matchAll(/<entry\b[\s\S]*?<\/entry>/gi)];

  return entries.map((match) => {
    const block = match[0];
    const title = getTagValue(block, "title");
    const summary = getTagValue(block, "summary");
    const link = getTagValue(block, "id");
    const updated = getTagValue(block, "updated");

    return {
      sourceId: "arxiv",
      sourceName: "arXiv",
      title,
      summary,
      link,
      observedAt: updated ? new Date(updated) : undefined,
      signalSpeed: "STRUCTURAL",
      domainGuess: "TECHNOLOGY",
      signalTypeGuess: "EMERGING_PATTERN",
      timeHorizon: "LONG_TERM",
      confidenceScore: 0.68
    };
  });
}

async function fetchWorldBank(): Promise<FeedItem[]> {
  const items: Array<FeedItem | null> = await Promise.all(
    WORLD_BANK_INDICATORS.map(async (indicator) => {
      const url =
        `https://api.worldbank.org/v2/country/WLD/indicator/${indicator.code}` +
        "?format=json&per_page=3&mrv=1";
      const payload = await fetchJson<[unknown, Array<Record<string, unknown>>]>(url);
      const records = payload[1] ?? [];
      const latest = records.find((record) => record.value !== null && record.value !== undefined);
      if (!latest) {
        return null;
      }

      const value = typeof latest.value === "number" ? latest.value.toFixed(2) : String(latest.value);
      const date = String(latest.date ?? "latest");
      const unit = latest.unit ? ` ${String(latest.unit)}` : "";

      return {
        sourceId: "world-bank",
        sourceName: "World Bank API",
        title: `${indicator.label}: ${value}${unit} (${date})`,
        summary: `Latest World Bank global reading for ${indicator.label.toLowerCase()} recorded for ${date}.`,
        link: url,
        signalSpeed: "STRUCTURAL" as const,
        domainGuess: "ECONOMICS" as const,
        signalTypeGuess: "TREND" as const,
        timeHorizon: "LONG_TERM" as const,
        confidenceScore: 0.72
      };
    })
  );

  return items.filter((item): item is FeedItem => item !== null);
}

async function fetchHtmlPages(
  sourceId: string,
  sourceName: string,
  lane: SignalSpeed,
  urls: string[],
  domainGuess: Domain
): Promise<FeedItem[]> {
  const pages = await Promise.all(
    urls.map(async (url) => {
      const html = await fetchText(url);
      const title =
        decodeXml(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "") ||
        decodeXml(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? "") ||
        sourceName;
      const description =
        getMetaContent(html, "description") ||
        getMetaContent(html, "og:description") ||
        stripHtml(html.match(/<main[\s\S]*?<\/main>/i)?.[0] ?? html).slice(0, 320);

      return {
        sourceId,
        sourceName,
        title,
        summary: description,
        link: url,
        signalSpeed: lane,
        domainGuess,
        signalTypeGuess: "EMERGING_PATTERN" as const,
        timeHorizon: "LONG_TERM" as const,
        confidenceScore: 0.6
      };
    })
  );

  return pages;
}

async function fetchOecd(): Promise<FeedItem[]> {
  const urls = listFromEnv(process.env.OECD_PAGE_URLS, DEFAULT_OECD_PAGES);
  return fetchHtmlPages("oecd", "OECD", "STRUCTURAL", urls, "ECONOMICS");
}

async function fetchImf(): Promise<FeedItem[]> {
  const urls = listFromEnv(process.env.IMF_PAGE_URLS, DEFAULT_IMF_PAGES);
  return fetchHtmlPages("imf", "IMF Data", "STRUCTURAL", urls, "ECONOMICS");
}

async function fetchPublicRssFeeds(): Promise<FeedItem[]> {
  const urls = listFromEnv(process.env.RSS_FEED_LIST, DEFAULT_RSS_FEEDS);
  const feeds = await Promise.all(
    urls.map(async (url, index) => {
      const xml = await fetchText(url);
      return parseRss(xml, `rss-${index + 1}`, new URL(url).hostname, "TACTICAL");
    })
  );

  return feeds.flat();
}

export function getIngestionSourceCatalog() {
  return INGESTION_SOURCE_CATALOG;
}

export async function fetchIngestionBatch() {
  const sourceFetches = await Promise.allSettled([
    fetchArxiv(),
    fetchWorldBank(),
    fetchOecd(),
    fetchImf(),
    fetchPublicRssFeeds()
  ]);

  const sources = sourceFetches.map((result, index) => {
    if (result.status === "fulfilled") {
      return {
        source: INGESTION_SOURCE_CATALOG[index],
        fetched: result.value.length
      };
    }

    return {
      source: INGESTION_SOURCE_CATALOG[index],
      fetched: 0,
      error: result.reason instanceof Error ? result.reason.message : "Unknown error"
    };
  });

  const items = sourceFetches.flatMap((result) => (result.status === "fulfilled" ? result.value : []));

  return { items, sources };
}

export async function fetchRssFeeds(): Promise<FeedItem[]> {
  const result = await fetchIngestionBatch();
  return result.items;
}

export async function runIngestionSources() {
  const result = await fetchIngestionBatch();
  return result.sources;
}
