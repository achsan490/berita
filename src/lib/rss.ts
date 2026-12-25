import crypto from "crypto";
import {
  CATEGORY_FALLBACK_IMAGE,
  MOCK_ARTICLES,
  REFERENCE_TIME_ISO,
} from "@/data/mock-news";
import type {
  LiveNewsResponse,
  NewsArticle,
  NewsCategoryId,
  NewsSourceId,
} from "@/types/news";

interface FeedConfig {
  id: string;
  sourceId: NewsSourceId;
  category: Exclude<NewsCategoryId, "semua">;
  url: string;
  limit: number;
  autoCategorize?: boolean;
}

const RSS_FEEDS: FeedConfig[] = [
  // CNN Indonesia
  { id: "cnn-nasional", sourceId: "cnn", category: "nasional", url: "https://www.cnnindonesia.com/nasional/rss", limit: 6, autoCategorize: true },
  { id: "cnn-ekonomi", sourceId: "cnn", category: "ekonomi", url: "https://www.cnnindonesia.com/ekonomi/rss", limit: 5, autoCategorize: true },
  { id: "cnn-internasional", sourceId: "cnn", category: "internasional", url: "https://www.cnnindonesia.com/internasional/rss", limit: 4 },
  { id: "cnn-teknologi", sourceId: "cnn", category: "teknologi", url: "https://www.cnnindonesia.com/teknologi/rss", limit: 4 },
  { id: "cnn-olahraga", sourceId: "cnn", category: "olahraga", url: "https://www.cnnindonesia.com/olahraga/rss", limit: 3 },
  // Detik
  { id: "detik-news", sourceId: "detik", category: "nasional", url: "https://news.detik.com/berita/rss", limit: 6, autoCategorize: true },
  { id: "detik-finance", sourceId: "detik", category: "ekonomi", url: "https://finance.detik.com/rss", limit: 5, autoCategorize: true },
  { id: "detik-inet", sourceId: "detik", category: "teknologi", url: "https://inet.detik.com/rss", limit: 4 },
  { id: "detik-sport", sourceId: "detik", category: "olahraga", url: "https://sport.detik.com/rss", limit: 3 },
  // CNBC Indonesia
  { id: "cnbc-news", sourceId: "cnbc", category: "nasional", url: "https://www.cnbcindonesia.com/news/rss", limit: 5, autoCategorize: true },
  { id: "cnbc-market", sourceId: "cnbc", category: "bisnis", url: "https://www.cnbcindonesia.com/market/rss", limit: 6, autoCategorize: true },
  // ANTARA
  { id: "antara-politik", sourceId: "antara", category: "politik", url: "https://www.antaranews.com/rss/politik.xml", limit: 6 },
  { id: "antara-ekonomi", sourceId: "antara", category: "ekonomi", url: "https://www.antaranews.com/rss/ekonomi.xml", limit: 5 },
  { id: "antara-hukum", sourceId: "antara", category: "hukum", url: "https://www.antaranews.com/rss/hukum.xml", limit: 6 },
  { id: "antara-dunia", sourceId: "antara", category: "internasional", url: "https://www.antaranews.com/rss/dunia.xml", limit: 4 },
  { id: "antara-tekno", sourceId: "antara", category: "teknologi", url: "https://www.antaranews.com/rss/tekno.xml", limit: 4 },
  { id: "antara-olahraga", sourceId: "antara", category: "olahraga", url: "https://www.antaranews.com/rss/olahraga.xml", limit: 3 },
  // Republika
  { id: "republika-news", sourceId: "republika", category: "nasional", url: "https://www.republika.co.id/rss/news", limit: 5 },
  { id: "republika-ekonomi", sourceId: "republika", category: "ekonomi", url: "https://www.republika.co.id/rss/ekonomi", limit: 4 },
  { id: "republika-internasional", sourceId: "republika", category: "internasional", url: "https://www.republika.co.id/rss/internasional", limit: 3 },
  // Kumparan
  { id: "kumparan-all", sourceId: "kumparan", category: "nasional", url: "https://lapi.kumparan.com/v2.0/rss/", limit: 12, autoCategorize: true },
];

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
let cachedResponse: { timestamp: number; data: LiveNewsResponse } | null = null;
let inFlightPromise: Promise<LiveNewsResponse> | null = null;

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;|&#x27;/g, "'")
    .replace(/&#8216;|&#8217;|&lsquo;|&rsquo;/g, "’")
    .replace(/&#8220;|&#8221;|&ldquo;|&rdquo;/g, '"')
    .replace(/&#8211;|&ndash;/g, "–")
    .replace(/&#8212;|&mdash;/g, "—")
    .replace(/&#(\d+);/g, (_, code) => {
      const n = Number(code);
      return Number.isFinite(n) ? String.fromCharCode(n) : "";
    })
    .replace(/&nbsp;/g, " ");
}

function stripTags(input: string): string {
  return decodeHtmlEntities(input)
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractTag(block: string, tagName: string): string {
  const re = new RegExp(`<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`, "i");
  const match = re.exec(block);
  if (!match) return "";
  return match[1].replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/, "$1").trim();
}

function normalizeImageUrl(raw: string | undefined): string | null {
  if (!raw) return null;
  let url = decodeHtmlEntities(raw).trim();
  if (!url) return null;
  if (url.startsWith("//")) url = `https:${url}`;
  if (url.startsWith("http://")) url = url.replace(/^http:\/\//i, "https://");
  if (!/^https:\/\//i.test(url)) return null;
  // Filter out 1x1 tracking pixels or tiny icons
  if (/pixel|tracker|spacer|logo|favicon/i.test(url)) return null;
  return url;
}

function extractImageUrl(itemXml: string, rawDescription: string): string | null {
  // 1. <enclosure url="..." type="image/..." />
  const enclosureMatch = /<enclosure[^>]+url=["']([^"']+)["'][^>]*>/i.exec(itemXml);
  const encUrl = normalizeImageUrl(enclosureMatch?.[1]);
  if (encUrl) return encUrl;

  // 2. <media:content url="..." /> or <media:thumbnail url="..." />
  const mediaMatch =
    /<media:(?:content|thumbnail)[^>]+url=["']([^"']+)["'][^>]*>/i.exec(itemXml);
  const mediaUrl = normalizeImageUrl(mediaMatch?.[1]);
  if (mediaUrl) return mediaUrl;

  // 3. <img src="..." /> inside description or content:encoded
  const contentEncoded = extractTag(itemXml, "content:encoded");
  const htmlHaystack = `${decodeHtmlEntities(rawDescription)} ${decodeHtmlEntities(contentEncoded)}`;
  const imgMatch = /<img[^>]+src=["']([^"']+)["']/i.exec(htmlHaystack);
  const imgUrl = normalizeImageUrl(imgMatch?.[1]);
  if (imgUrl) return imgUrl;

  return null;
}

function detectCategory(
  title: string,
  excerpt: string,
  fallback: Exclude<NewsCategoryId, "semua">
): Exclude<NewsCategoryId, "semua"> {
  const text = `${title} ${excerpt}`.toLowerCase();
  if (/(emiten|saham|ihsg|perusahaan|bumn|startup|umkm|investasi|merger|akuisisi|ekspor|impor|dividen|laba|rugi|manufaktur|properti|ritel|korporasi|market|bursa|ceo)/.test(text)) {
    return "bisnis";
  }
  if (/(rupiah|inflasi|bank indonesia|bi rate|ekonomi|pajak|apbn|suku bunga|fiskal|subsidi|harga emas|minyak dunia|pangan|daya beli|pdb)/.test(text)) {
    return "ekonomi";
  }
  if (/(prabowo|presiden|wapres|gibran|istana|dpr|mpr|dpd|menteri|kabinet|koalisi|partai|pemilu|pilkada|kpu|bawaslu|ruu|undang-undang|parlemen|menko|politisi)/.test(text)) {
    return "politik";
  }
  if (/(kpk|kejaksaan|polri|polisi|pengadilan|hakim|sidang|korupsi|tersangka|vonis|hukum|pidana|jaksa|mahkamah|ditangkap|bui)/.test(text)) {
    return "hukum";
  }
  if (/(timnas|fifa|liga|sepak bola|badminton|bulu tangkis|motogp|f1|olahraga|pertandingan|gol|pelatih|stadion|pssi)/.test(text)) {
    return "olahraga";
  }
  if (/(kecerdasan buatan|\bai\b|apple|google|microsoft|iphone|android|teknologi|aplikasi|siber|hacker|gadget|data center|chip)/.test(text)) {
    return "teknologi";
  }
  if (/(as |amerika|china|tiongkok|rusia|ukraina|gaza|israel|eropa|jepang|korea|asean|pbb|singapura|malaysia|luar negeri|dunia|trump|putin)/.test(text)) {
    return "internasional";
  }
  return fallback;
}

function extractTags(title: string, category: Exclude<NewsCategoryId, "semua">): string[] {
  const keywords: Array<[RegExp, string]> = [
    [/prabowo|presiden|istana/i, "Istana"],
    [/\bdpr\b/i, "DPR"],
    [/\bkpk\b/i, "KPK"],
    [/ihsg/i, "IHSG"],
    [/rupiah/i, "Rupiah"],
    [/inflasi/i, "Inflasi"],
    [/timnas/i, "Timnas"],
    [/\bai\b|kecerdasan buatan/i, "AI"],
    [/asean/i, "ASEAN"],
    [/pajak|\bppn\b/i, "Pajak"],
    [/pertamina|bbm/i, "Energi"],
    [/polri|polisi/i, "Polri"],
    [/kejaksaan|\bma\b|\bmk\b/i, "Peradilan"],
  ];

  const found: string[] = [];
  for (const [re, label] of keywords) {
    if (re.test(title) && !found.includes(label)) {
      found.push(label);
    }
    if (found.length >= 3) break;
  }

  if (found.length === 0) {
    const labelMap: Record<Exclude<NewsCategoryId, "semua">, string> = {
      nasional: "Nasional",
      politik: "Politik",
      ekonomi: "Ekonomi",
      bisnis: "Bisnis",
      hukum: "Hukum",
      internasional: "Dunia",
      teknologi: "Teknologi",
      olahraga: "Olahraga",
    };
    found.push(labelMap[category]);
  }
  return found;
}

function estimateReadingMinutes(excerpt: string): number {
  const words = excerpt.split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.min(6, Math.round(words / 22) + 2));
}

function buildArticleId(url: string): string {
  return crypto.createHash("sha1").update(url).digest("hex").slice(0, 12);
}

function parseRssFeed(xml: string, config: FeedConfig): NewsArticle[] {
  const items = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || [];
  const results: NewsArticle[] = [];

  for (const itemXml of items) {
    if (results.length >= config.limit) break;

    const rawTitle = extractTag(itemXml, "title");
    const rawLink = extractTag(itemXml, "link") || extractTag(itemXml, "guid");
    const rawDesc = extractTag(itemXml, "description");
    const rawDate = extractTag(itemXml, "pubDate") || extractTag(itemXml, "dc:date");

    const title = stripTags(rawTitle);
    const url = decodeHtmlEntities(rawLink).trim();
    if (!title || !/^https?:\/\//i.test(url)) continue;

    const excerpt = stripTags(rawDesc) || `Baca liputan lengkap "${title}" langsung di sumber asli.`;
    const imageUrl = extractImageUrl(itemXml, rawDesc);

    const parsedDate = rawDate ? new Date(rawDate) : new Date();
    const publishedAt = Number.isNaN(parsedDate.getTime())
      ? new Date().toISOString()
      : parsedDate.toISOString();

    const category = config.autoCategorize
      ? detectCategory(title, excerpt, config.category)
      : config.category;

    results.push({
      id: buildArticleId(url),
      title,
      excerpt,
      category,
      sourceId: config.sourceId,
      publishedAt,
      readingTimeMinutes: estimateReadingMinutes(excerpt),
      url,
      imageUrl: imageUrl || CATEGORY_FALLBACK_IMAGE[category],
      imageAlt: title,
      tags: extractTags(title, category),
    });
  }

  return results;
}

async function fetchSingleFeed(config: FeedConfig): Promise<NewsArticle[]> {
  const res = await fetch(config.url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; WartaKini/1.0; +https://localhost)",
      Accept: "application/rss+xml, application/xml, text/xml, */*",
    },
    signal: AbortSignal.timeout(5000),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }

  const xml = await res.text();
  return parseRssFeed(xml, config);
}

export async function fetchLiveNews(options?: {
  forceRefresh?: boolean;
}): Promise<LiveNewsResponse> {
  const forceRefresh = options?.forceRefresh ?? false;
  if (
    !forceRefresh &&
    cachedResponse &&
    Date.now() - cachedResponse.timestamp < CACHE_TTL_MS
  ) {
    return cachedResponse.data;
  }

  // Coalesce concurrent requests so parallel users share a single upstream RSS sweep
  if (!forceRefresh && inFlightPromise) {
    return inFlightPromise;
  }

  const runFetch = async (): Promise<LiveNewsResponse> => {
    const settled = await Promise.allSettled(RSS_FEEDS.map((cfg) => fetchSingleFeed(cfg)));

    const seenUrls = new Set<string>();
    const activeSourceSet = new Set<NewsSourceId>();
    const failedFeeds: string[] = [];
    const collected: NewsArticle[] = [];

    settled.forEach((result, idx) => {
      const config = RSS_FEEDS[idx];
      if (result.status === "fulfilled" && result.value.length > 0) {
        activeSourceSet.add(config.sourceId);
        for (const article of result.value) {
          const canonical = article.url.replace(/[?#].*$/, "");
          if (seenUrls.has(canonical)) continue;
          seenUrls.add(canonical);
          collected.push(article);
        }
      } else {
        failedFeeds.push(config.id);
      }
    });

    if (collected.length === 0) {
      return {
        articles: MOCK_ARTICLES,
        fetchedAt: REFERENCE_TIME_ISO,
        isLive: false,
        activeSources: [],
        failedFeeds,
      };
    }

    // Sort newest first; prefer articles that actually have real source photos at the very top
    collected.sort(
      (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );

    // Cap to keep page crisp and balanced (up to 60 latest articles)
    const limited = collected.slice(0, 60);

    // Mark headline & trending flags cleanly (pick first article with an external photo as headline)
    const firstWithPhotoIndex = limited.findIndex((a) => /^https:\/\//i.test(a.imageUrl));
    if (firstWithPhotoIndex > 0) {
      const [hero] = limited.splice(firstWithPhotoIndex, 1);
      limited.unshift(hero);
    }
    if (limited[0]) {
      limited[0].isHeadline = true;
      limited[0].isTrending = true;
    }
    // Pick trending stories from diverse sources when possible
    const trendingSources = new Set<NewsSourceId>(limited[0] ? [limited[0].sourceId] : []);
    let trendingCount = 0;
    for (let i = 1; i < limited.length && trendingCount < 4; i++) {
      if (!trendingSources.has(limited[i].sourceId)) {
        limited[i].isTrending = true;
        trendingSources.add(limited[i].sourceId);
        trendingCount++;
      }
    }
    for (let i = 1; i < limited.length && trendingCount < 4; i++) {
      if (!limited[i].isTrending) {
        limited[i].isTrending = true;
        trendingCount++;
      }
    }

    const response: LiveNewsResponse = {
      articles: limited,
      fetchedAt: new Date().toISOString(),
      isLive: true,
      activeSources: Array.from(activeSourceSet),
      failedFeeds,
    };

    cachedResponse = {
      timestamp: Date.now(),
      data: response,
    };

    return response;
  };

  const promise = runFetch().finally(() => {
    if (inFlightPromise === promise) {
      inFlightPromise = null;
    }
  });

  if (!forceRefresh) {
    inFlightPromise = promise;
  }

  return promise;
}

