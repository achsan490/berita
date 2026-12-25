export type NewsCategoryId =
  | "semua"
  | "nasional"
  | "politik"
  | "ekonomi"
  | "bisnis"
  | "teknologi"
  | "internasional"
  | "olahraga"
  | "hukum";

export type NewsSourceId =
  | "detik"
  | "cnn"
  | "cnbc"
  | "antara"
  | "republika"
  | "kumparan";

export interface NewsCategory {
  id: NewsCategoryId;
  label: string;
  shortLabel: string;
  primaryNav?: boolean;
}

export interface NewsSource {
  id: NewsSourceId;
  name: string;
  shortCode: string;
  domain: string;
  badgeColor: string;
  badgeBgLight: string;
  badgeBgDark: string;
  accentHex: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  excerpt: string;
  aiSummary?: string[];
  category: Exclude<NewsCategoryId, "semua">;
  sourceId: NewsSourceId;
  publishedAt: string; // ISO string
  readingTimeMinutes: number;
  url: string;
  imageUrl: string;
  imageAlt: string;
  isHeadline?: boolean;
  isTrending?: boolean;
  tags: string[];
}

export interface LiveNewsResponse {
  articles: NewsArticle[];
  fetchedAt: string;
  isLive: boolean;
  activeSources: NewsSourceId[];
  failedFeeds: string[];
}
