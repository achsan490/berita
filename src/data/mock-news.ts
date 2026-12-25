import type { NewsArticle, NewsCategory, NewsCategoryId, NewsSource } from "@/types/news";

export const NEWS_CATEGORIES: NewsCategory[] = [
  { id: "semua", label: "Semua Berita", shortLabel: "Beranda", primaryNav: true },
  { id: "nasional", label: "Nasional", shortLabel: "Nasional", primaryNav: true },
  { id: "politik", label: "Politik", shortLabel: "Politik", primaryNav: true },
  { id: "ekonomi", label: "Ekonomi", shortLabel: "Ekonomi", primaryNav: true },
  { id: "bisnis", label: "Bisnis", shortLabel: "Bisnis", primaryNav: true },
  { id: "teknologi", label: "Teknologi", shortLabel: "Teknologi", primaryNav: true },
  { id: "internasional", label: "Dunia", shortLabel: "Dunia", primaryNav: true },
  { id: "olahraga", label: "Olahraga", shortLabel: "Olahraga", primaryNav: false },
  { id: "hukum", label: "Hukum & Kriminal", shortLabel: "Hukum", primaryNav: false },
];

export const NEWS_SOURCES: NewsSource[] = [
  {
    id: "cnn",
    name: "CNN Indonesia",
    shortCode: "CNN",
    domain: "cnnindonesia.com",
    badgeColor: "#C73535",
    badgeBgLight: "#FDECEC",
    badgeBgDark: "#3B1517",
    accentHex: "#C73535",
  },
  {
    id: "detik",
    name: "Detik",
    shortCode: "D",
    domain: "detik.com",
    badgeColor: "#1D3B8B",
    badgeBgLight: "#EEF1FB",
    badgeBgDark: "#192244",
    accentHex: "#1D3B8B",
  },
  {
    id: "cnbc",
    name: "CNBC Indonesia",
    shortCode: "CNBC",
    domain: "cnbcindonesia.com",
    badgeColor: "#0B665A",
    badgeBgLight: "#E8F6F3",
    badgeBgDark: "#102D2A",
    accentHex: "#0B665A",
  },
  {
    id: "antara",
    name: "ANTARA",
    shortCode: "A",
    domain: "antaranews.com",
    badgeColor: "#B91C1C",
    badgeBgLight: "#FEECEC",
    badgeBgDark: "#341517",
    accentHex: "#B91C1C",
  },
  {
    id: "republika",
    name: "Republika",
    shortCode: "R",
    domain: "republika.co.id",
    badgeColor: "#0F766E",
    badgeBgLight: "#E6F7F5",
    badgeBgDark: "#112E2C",
    accentHex: "#0F766E",
  },
  {
    id: "kumparan",
    name: "Kumparan",
    shortCode: "Km",
    domain: "kumparan.com",
    badgeColor: "#0284C7",
    badgeBgLight: "#E0F2FE",
    badgeBgDark: "#0F293A",
    accentHex: "#0284C7",
  },
];

export const SOURCE_MAP: Record<NewsSource["id"], NewsSource> = Object.fromEntries(
  NEWS_SOURCES.map((source) => [source.id, source])
) as Record<NewsSource["id"], NewsSource>;

export const CATEGORY_MAP: Record<
  Exclude<NewsCategory["id"], "semua">,
  NewsCategory
> = Object.fromEntries(
  NEWS_CATEGORIES.filter((c) => c.id !== "semua").map((c) => [c.id, c])
) as Record<Exclude<NewsCategory["id"], "semua">, NewsCategory>;

export const CATEGORY_FALLBACK_IMAGE: Record<
  Exclude<NewsCategoryId, "semua">,
  string
> = {
  nasional: "/images/editorial-nasional.svg",
  politik: "/images/editorial-nasional.svg",
  ekonomi: "/images/editorial-ekonomi.svg",
  bisnis: "/images/editorial-energi.svg",
  teknologi: "/images/editorial-teknologi.svg",
  internasional: "/images/editorial-internasional.svg",
  olahraga: "/images/editorial-olahraga.svg",
  hukum: "/images/editorial-hukum.svg",
};

// Offline fallback timestamp & message (only used if all live RSS feeds are unreachable)
export const REFERENCE_TIME_ISO = "2026-12-25T19:00:00+07:00";

export const MOCK_ARTICLES: NewsArticle[] = [
  {
    id: "fallback-01",
    title:
      "Gagal memuat feed RSS saat ini — menampilkan mode cadangan sementara",
    excerpt:
      "Pastikan koneksi internet server aktif, lalu klik tombol Perbarui untuk mengambil judul dan foto asli langsung dari jaringan sumber berita.",
    category: "nasional",
    sourceId: "antara",
    publishedAt: REFERENCE_TIME_ISO,
    readingTimeMinutes: 1,
    url: "https://www.antaranews.com/",
    imageUrl: CATEGORY_FALLBACK_IMAGE.nasional,
    imageAlt: "Ilustrasi fallback berita nasional",
    isHeadline: true,
    isTrending: true,
    tags: ["Offline"],
  },
];
