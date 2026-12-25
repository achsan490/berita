"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUp,
  Bookmark,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  LayoutGrid,
  List,
  Menu,
  Newspaper,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  CATEGORY_FALLBACK_IMAGE,
  CATEGORY_MAP,
  NEWS_CATEGORIES,
  NEWS_SOURCES,
  SOURCE_MAP,
} from "@/data/mock-news";
import { formatRelativeTime } from "@/lib/format";
import type {
  LiveNewsResponse,
  NewsArticle,
  NewsCategoryId,
  NewsSourceId,
} from "@/types/news";
import { BookmarkDrawer } from "./BookmarkDrawer";
import { NewsCard } from "./NewsCard";
import { SourceBadge } from "./SourceBadge";
import { ThemeToggle } from "./ThemeToggle";
import { VeroFooter } from "./VeroFooter";
import { VeroLogo } from "./VeroLogo";

const BOOKMARK_STORAGE_KEY = "wartakini-bookmarks";
const AUTO_REFRESH_STORAGE_KEY = "wartakini-auto-refresh";
const AUTO_REFRESH_INTERVAL_MS = 5 * 60 * 1000;

interface NewsAggregatorAppProps {
  initialArticles: NewsArticle[];
  initialFetchedAt: string;
  initialIsLive: boolean;
  initialActiveSources: NewsSourceId[];
  initialCategory?: NewsCategoryId;
}

export function NewsAggregatorApp({
  initialArticles,
  initialFetchedAt,
  initialIsLive,
  initialActiveSources,
  initialCategory = "semua",
}: NewsAggregatorAppProps) {
  const [articles, setArticles] = useState<NewsArticle[]>(initialArticles);
  const [fetchedAt, setFetchedAt] = useState<string>(initialFetchedAt);
  const [isLive, setIsLive] = useState<boolean>(initialIsLive);
  const [activeSources, setActiveSources] = useState<NewsSourceId[]>(
    initialActiveSources
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState<string | null>(null);
  const [autoRefreshEnabled, setAutoRefreshEnabled] = useState(true);
  const [pendingUpdate, setPendingUpdate] = useState<{
    data: LiveNewsResponse;
    newCount: number;
  } | null>(null);

  const [selectedCategory, setSelectedCategory] =
    useState<NewsCategoryId>(initialCategory);
  const [selectedSource, setSelectedSource] = useState<NewsSourceId | "semua">(
    "semua"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [bookmarkIds, setBookmarkIds] = useState<string[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [activeSlide, setActiveSlide] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const currentIdsRef = useRef<Set<string>>(
    new Set(initialArticles.map((article) => article.id))
  );
  const lastCheckAtRef = useRef<number>(Date.now());
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const moreMenuRef = useRef<HTMLDivElement | null>(null);

  const primaryCategories = useMemo(
    () => NEWS_CATEGORIES.filter((c) => c.primaryNav),
    []
  );
  const secondaryCategories = useMemo(
    () => NEWS_CATEGORIES.filter((c) => !c.primaryNav),
    []
  );

  // Sync URL query param ?kategori=... on mount
  useEffect(() => {
    setSelectedCategory(initialCategory);
  }, [initialCategory]);

  // Load saved bookmarks & auto-refresh preference
  useEffect(() => {
    try {
      const raw = localStorage.getItem(BOOKMARK_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setBookmarkIds(parsed.filter((id) => typeof id === "string"));
        }
      }
      const autoRaw = localStorage.getItem(AUTO_REFRESH_STORAGE_KEY);
      if (autoRaw === "0") {
        setAutoRefreshEnabled(false);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    currentIdsRef.current = new Set(articles.map((article) => article.id));
  }, [articles]);

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  // Close "Lainnya" dropdown on outside click
  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (
        moreMenuRef.current &&
        !moreMenuRef.current.contains(e.target as Node)
      ) {
        setMoreMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const applyLiveData = useCallback((data: LiveNewsResponse) => {
    setArticles(data.articles);
    setFetchedAt(data.fetchedAt);
    setIsLive(data.isLive);
    setActiveSources(data.activeSources);
    setFailedImages({});
    setPendingUpdate(null);
    setActiveSlide(0);
    lastCheckAtRef.current = Date.now();
  }, []);

  const checkForUpdates = useCallback(async () => {
    if (document.hidden) return;
    lastCheckAtRef.current = Date.now();
    try {
      const res = await fetch("/api/news", { cache: "no-store" });
      if (!res.ok) return;
      const data: LiveNewsResponse = await res.json();
      if (!data.isLive || data.articles.length === 0) return;

      const newCount = data.articles.filter(
        (article) => !currentIdsRef.current.has(article.id)
      ).length;

      if (newCount > 0) {
        setPendingUpdate({ data, newCount });
      } else {
        setFetchedAt(data.fetchedAt);
        setActiveSources(data.activeSources);
      }
    } catch {
      // Silent background failure
    }
  }, []);

  useEffect(() => {
    if (!autoRefreshEnabled) return;

    const timer = window.setInterval(() => {
      void checkForUpdates();
    }, AUTO_REFRESH_INTERVAL_MS);

    function handleVisibilityChange() {
      if (
        !document.hidden &&
        Date.now() - lastCheckAtRef.current >= AUTO_REFRESH_INTERVAL_MS
      ) {
        void checkForUpdates();
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [autoRefreshEnabled, checkForUpdates]);

  const featuredSlides = useMemo(() => articles.slice(0, 4), [articles]);

  // Subtle auto-advance for featured carousel
  useEffect(() => {
    if (featuredSlides.length <= 1) return;
    const id = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % featuredSlides.length);
    }, 8000);
    return () => window.clearInterval(id);
  }, [featuredSlides.length]);

  function toggleAutoRefresh() {
    const next = !autoRefreshEnabled;
    setAutoRefreshEnabled(next);
    try {
      localStorage.setItem(AUTO_REFRESH_STORAGE_KEY, next ? "1" : "0");
    } catch {
      // Ignore storage errors
    }
  }

  async function handleRefresh() {
    setIsRefreshing(true);
    setRefreshError(null);
    try {
      const res = await fetch("/api/news?refresh=1", { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: LiveNewsResponse = await res.json();
      applyLiveData(data);
    } catch {
      setRefreshError("Gagal memperbarui feed RSS.");
    } finally {
      setIsRefreshing(false);
    }
  }

  function persistBookmarks(nextIds: string[]) {
    setBookmarkIds(nextIds);
    try {
      localStorage.setItem(BOOKMARK_STORAGE_KEY, JSON.stringify(nextIds));
    } catch {
      // Ignore storage errors
    }
  }

  function toggleBookmark(id: string) {
    const exists = bookmarkIds.includes(id);
    const next = exists
      ? bookmarkIds.filter((item) => item !== id)
      : [id, ...bookmarkIds];
    persistBookmarks(next);
  }

  function selectCategory(cat: NewsCategoryId) {
    setSelectedCategory(cat);
    setMoreMenuOpen(false);
    setMobileMenuOpen(false);
  }

  function clearFilters() {
    setSelectedCategory("semua");
    setSelectedSource("semua");
    setSearchQuery("");
    setSearchOpen(false);
    setMoreMenuOpen(false);
    setMobileMenuOpen(false);
  }

  const isFiltered =
    selectedCategory !== "semua" ||
    selectedSource !== "semua" ||
    searchQuery.trim().length > 0;

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return articles.filter((article) => {
      if (selectedCategory !== "semua" && article.category !== selectedCategory) {
        return false;
      }
      if (selectedSource !== "semua" && article.sourceId !== selectedSource) {
        return false;
      }
      if (!q) return true;
      const sourceName = SOURCE_MAP[article.sourceId].name.toLowerCase();
      return (
        article.title.toLowerCase().includes(q) ||
        article.excerpt.toLowerCase().includes(q) ||
        sourceName.includes(q) ||
        article.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [articles, selectedCategory, selectedSource, searchQuery]);

  // Slices for homepage sections (zero duplication on default view)
  const heroSideArticles = useMemo(() => articles.slice(4, 8), [articles]);
  const popularArticles = useMemo(() => articles.slice(8, 12), [articles]);
  const breakingArticles = useMemo(() => articles.slice(0, 4), [articles]);

  const feedArticles = useMemo(() => {
    if (isFiltered) return filteredArticles;
    const usedIds = new Set([
      ...featuredSlides.map((a) => a.id),
      ...heroSideArticles.map((a) => a.id),
      ...popularArticles.map((a) => a.id),
    ]);
    return articles.filter((a) => !usedIds.has(a.id));
  }, [
    articles,
    filteredArticles,
    isFiltered,
    featuredSlides,
    heroSideArticles,
    popularArticles,
  ]);

  const sourceCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const source of NEWS_SOURCES) {
      counts[source.id] = 0;
    }
    for (const article of articles) {
      counts[article.sourceId] = (counts[article.sourceId] || 0) + 1;
    }
    return counts;
  }, [articles]);

  const bookmarkedArticles = useMemo(
    () =>
      bookmarkIds
        .map((id) => articles.find((a) => a.id === id))
        .filter((item): item is NewsArticle => Boolean(item)),
    [articles, bookmarkIds]
  );

  const isSecondaryActive = secondaryCategories.some(
    (c) => c.id === selectedCategory
  );

  const currentHero = featuredSlides[activeSlide] ?? featuredSlides[0] ?? null;

  function resolveImage(article: NewsArticle) {
    return failedImages[article.id]
      ? CATEGORY_FALLBACK_IMAGE[article.category]
      : article.imageUrl;
  }

  function markImageFailed(id: string) {
    setFailedImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  }

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)]">
      {/* Sticky Professional VERO Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 backdrop-blur-md">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={clearFilters}
            className="shrink-0 text-left cursor-pointer"
            aria-label="VERO — Kembali ke Beranda"
          >
            <span className="inline-flex dark:hidden">
              <VeroLogo variant="light" size="md" />
            </span>
            <span className="hidden dark:inline-flex">
              <VeroLogo variant="dark" size="md" />
            </span>
          </button>

          {/* Desktop Navigation */}
          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-1 lg:flex"
          >
            {primaryCategories.map((category) => {
              const active = selectedCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => selectCategory(category.id)}
                  className={`relative px-3 py-2 text-[13px] font-semibold transition cursor-pointer ${
                    active
                      ? "text-[#C73535]"
                      : "text-[var(--text-primary)] hover:text-[#C73535]"
                  }`}
                >
                  {category.shortLabel}
                  {active && (
                    <span className="absolute bottom-0 left-3 right-3 h-[2px] rounded-full bg-[#C73535]" />
                  )}
                </button>
              );
            })}

            {/* Lainnya Dropdown */}
            <div ref={moreMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setMoreMenuOpen((prev) => !prev)}
                className={`relative inline-flex items-center gap-1 px-3 py-2 text-[13px] font-semibold transition cursor-pointer ${
                  isSecondaryActive
                    ? "text-[#C73535]"
                    : "text-[var(--text-primary)] hover:text-[#C73535]"
                }`}
              >
                {isSecondaryActive
                  ? CATEGORY_MAP[selectedCategory as Exclude<NewsCategoryId, "semua">]
                      .shortLabel
                  : "Lainnya"}
                <ChevronDown
                  className={`h-3.5 w-3.5 transition ${
                    moreMenuOpen ? "rotate-180" : ""
                  }`}
                />
                {isSecondaryActive && (
                  <span className="absolute bottom-0 left-3 right-3 h-[2px] rounded-full bg-[#C73535]" />
                )}
              </button>

              {moreMenuOpen && (
                <div className="absolute left-0 top-full mt-2 w-44 overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] py-1 shadow-xl">
                  {secondaryCategories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => selectCategory(cat.id)}
                      className={`flex w-full items-center justify-between px-4 py-2 text-left text-xs font-semibold transition cursor-pointer ${
                        selectedCategory === cat.id
                          ? "bg-[#C73535]/10 text-[#C73535]"
                          : "text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-md border transition cursor-pointer ${
                searchOpen || searchQuery
                  ? "border-[#C73535] bg-[#C73535]/10 text-[#C73535]"
                  : "border-transparent text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              }`}
              aria-label="Cari berita"
              title="Cari berita"
            >
              <Search className="h-4.5 w-4.5" />
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-md text-[var(--text-primary)] transition hover:bg-[var(--bg-subtle)] cursor-pointer"
              aria-label="Daftar bacaan tersimpan"
              title="Daftar bacaan tersimpan"
            >
              <Bookmark className="h-4.5 w-4.5" />
              {bookmarkIds.length > 0 && (
                <span className="absolute right-1 top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C73535] px-1 text-[9px] font-bold text-white">
                  {bookmarkIds.length}
                </span>
              )}
            </button>

            <span className="hidden sm:inline-flex">
              <ThemeToggle />
            </span>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border-hairline)] text-[var(--text-primary)] transition hover:bg-[var(--bg-subtle)] lg:hidden cursor-pointer"
              aria-label={mobileMenuOpen ? "Tutup menu" : "Buka menu"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 sm:px-6">
            <div className="relative mx-auto max-w-2xl">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari berita nasional, politik, ekonomi, bisnis, atau nama media..."
                className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] pl-10 pr-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[#101D32] focus:outline-none focus:ring-2 focus:ring-[#101D32]/10 dark:focus:border-[#C9A45C] transition"
                aria-label="Kolom pencarian berita"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  aria-label="Hapus kata kunci"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  aria-label="Tutup pencarian"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Mobile Hamburger Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 pb-5 pt-3 shadow-xl lg:hidden">
            <div className="grid grid-cols-2 gap-1.5">
              {NEWS_CATEGORIES.map((category) => {
                const active = selectedCategory === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => selectCategory(category.id)}
                    className={`rounded-lg px-3 py-2.5 text-left text-xs font-semibold transition cursor-pointer ${
                      active
                        ? "bg-[#101D32] text-white dark:bg-[#C73535]"
                        : "bg-[var(--bg-page)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                    }`}
                  >
                    {category.shortLabel}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleAutoRefresh}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium cursor-pointer ${
                    autoRefreshEnabled
                      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : "border-[var(--border-hairline)] text-[var(--text-secondary)]"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      autoRefreshEnabled ? "bg-emerald-500" : "bg-[var(--text-muted)]"
                    }`}
                  />
                  Auto 5m
                </button>
                <button
                  type="button"
                  onClick={handleRefresh}
                  disabled={isRefreshing}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-hairline)] px-2.5 text-xs font-medium text-[var(--text-primary)] cursor-pointer"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
                  />
                  Perbarui
                </button>
              </div>
              <ThemeToggle />
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-7xl px-4 pt-4 sm:px-6">
        {refreshError && (
          <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-center text-xs text-amber-800 dark:text-amber-300">
            {refreshError}
          </div>
        )}

        {/* Background Auto-Refresh Notification Pill */}
        {pendingUpdate && (
          <div className="sticky top-[78px] z-30 mb-4 flex justify-center">
            <button
              type="button"
              onClick={() => {
                applyLiveData(pendingUpdate.data);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="inline-flex items-center gap-2 rounded-full border border-[#C9A45C]/40 bg-[#101D32] px-4 py-2 text-xs font-semibold text-white shadow-lg transition hover:scale-[1.02] cursor-pointer"
            >
              <span className="h-2 w-2 rounded-full bg-[#C73535] animate-pulse" />
              Ada {pendingUpdate.newCount} berita baru — tampilkan sekarang
              <ArrowUp className="h-3.5 w-3.5 text-[#C9A45C]" />
            </button>
          </div>
        )}

        {/* Breaking News Bar */}
        {breakingArticles.length > 0 && (
          <section
            aria-label="Breaking News"
            className="mb-5 flex items-center gap-3 overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-2 shadow-[0_1px_2px_rgba(16,29,50,0.03)]"
          >
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#C73535] px-3 py-1 text-[11px] font-bold tracking-wide text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
              Breaking News
            </span>
            <div className="no-scrollbar flex items-center gap-4 overflow-x-auto text-xs">
              {breakingArticles.map((item, index) => (
                <Link
                  key={item.id}
                  href={`/berita/${item.id}`}
                  className="inline-flex shrink-0 items-center gap-2 font-medium text-[var(--text-primary)] transition hover:text-[#C73535]"
                >
                  {index > 0 && (
                    <span className="h-3.5 w-px bg-[var(--border-hairline)] mr-2" />
                  )}
                  <span className="max-w-[260px] truncate sm:max-w-[320px]">
                    {item.title}
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Hero Section: Featured Carousel + 4 Side Cards (only on default view) */}
        {!isFiltered && currentHero && (
          <section
            aria-label="Berita utama"
            className="mb-10 grid grid-cols-1 gap-5 lg:grid-cols-12"
          >
            {/* Left Featured Carousel */}
            <div className="relative overflow-hidden rounded-xl bg-[#101D32] shadow-sm lg:col-span-8">
              <Link
                href={`/berita/${currentHero.id}`}
                className="group relative block h-full min-h-[320px] sm:min-h-[410px]"
              >
                <img
                  src={resolveImage(currentHero)}
                  alt={currentHero.imageAlt}
                  referrerPolicy="no-referrer"
                  onError={() => markImageFailed(currentHero.id)}
                  className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                />
                {/* Midnight Navy Editorial Scrim */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#101D32] via-[#101D32]/65 to-[#101D32]/10" />

                <div className="relative flex h-full min-h-[320px] flex-col justify-end p-5 sm:min-h-[410px] sm:p-8">
                  <span className="inline-flex w-fit rounded bg-[#C73535] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
                    {CATEGORY_MAP[currentHero.category].shortLabel}
                  </span>

                  <h1 className="font-editorial mt-3 max-w-3xl text-2xl font-bold leading-[1.16] tracking-tight text-white sm:text-4xl">
                    {currentHero.title}
                  </h1>

                  <p className="mt-2.5 hidden max-w-2xl line-clamp-2 text-sm leading-relaxed text-slate-200 sm:block">
                    {currentHero.excerpt}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 pr-24 text-xs text-slate-300">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[#C9A45C]" />
                      {formatRelativeTime(currentHero.publishedAt, fetchedAt)}
                    </span>
                    <span>•</span>
                    <span className="font-semibold text-white">
                      {SOURCE_MAP[currentHero.sourceId].name}
                    </span>
                  </div>
                </div>
              </Link>

              {/* Carousel Controls */}
              {featuredSlides.length > 1 && (
                <>
                  <div className="absolute bottom-5 right-24 flex items-center gap-1.5 sm:bottom-8 sm:right-28">
                    {featuredSlides.map((slide, idx) => (
                      <button
                        key={slide.id}
                        type="button"
                        onClick={() => setActiveSlide(idx)}
                        aria-label={`Tampilkan berita utama ${idx + 1}`}
                        className={`h-2 rounded-full transition-all cursor-pointer ${
                          idx === activeSlide
                            ? "w-5 bg-[#C73535]"
                            : "w-2 bg-white/60 hover:bg-white"
                        }`}
                      />
                    ))}
                  </div>
                  <div className="absolute bottom-4 right-4 flex items-center gap-1.5 sm:bottom-6 sm:right-6">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveSlide(
                          (prev) =>
                            (prev - 1 + featuredSlides.length) %
                            featuredSlides.length
                        )
                      }
                      aria-label="Slide sebelumnya"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-black/35 text-white backdrop-blur-sm transition hover:bg-[#101D32] cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveSlide(
                          (prev) => (prev + 1) % featuredSlides.length
                        )
                      }
                      aria-label="Slide berikutnya"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-black/35 text-white backdrop-blur-sm transition hover:bg-[#101D32] cursor-pointer"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Right 4 Stacked Compact Horizontal News Cards */}
            <div className="flex flex-col gap-3 lg:col-span-4">
              {heroSideArticles.map((article) => (
                <Link
                  key={article.id}
                  href={`/berita/${article.id}`}
                  className="group flex flex-1 items-center gap-3.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2.5 transition hover:border-[#101D32]/25 hover:shadow-sm dark:hover:border-[#C9A45C]/35"
                >
                  <div className="relative h-[78px] w-[112px] shrink-0 overflow-hidden rounded-md bg-[var(--bg-subtle)]">
                    <img
                      src={resolveImage(article)}
                      alt={article.imageAlt}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={() => markImageFailed(article.id)}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.05]"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#C73535]">
                      {CATEGORY_MAP[article.category].shortLabel}
                    </span>
                    <h2 className="font-editorial mt-0.5 line-clamp-2 text-[0.92rem] font-bold leading-snug text-[var(--text-primary)] transition group-hover:text-[#C73535]">
                      {article.title}
                    </h2>
                    <div className="mt-1.5 flex items-center gap-1.5 text-[10px] text-[var(--text-secondary)]">
                      <span className="truncate font-medium">
                        {SOURCE_MAP[article.sourceId].name}
                      </span>
                      <span>•</span>
                      <span className="shrink-0">
                        {formatRelativeTime(article.publishedAt, fetchedAt)}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Berita Terpopuler Row + Signature VERO Midnight Navy Card */}
        {!isFiltered && popularArticles.length > 0 && (
          <section aria-label="Berita Terpopuler" className="mb-12">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <span className="h-5 w-1 rounded-full bg-[#C73535]" />
                <h2 className="font-brand text-lg font-extrabold tracking-tight text-[var(--text-primary)]">
                  Berita Terpopuler
                </h2>
              </div>
              <a
                href="#berita-terbaru"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#101D32] transition hover:text-[#C73535] dark:text-slate-200 dark:hover:text-[#e04f4f]"
              >
                Lihat Semua
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-9 lg:grid-cols-4">
                {popularArticles.map((article) => (
                  <NewsCard
                    key={article.id}
                    article={article}
                    referenceTimeIso={fetchedAt}
                    variant="compact"
                    isBookmarked={bookmarkIds.includes(article.id)}
                    onToggleBookmark={toggleBookmark}
                  />
                ))}
              </div>

              {/* Signature VERO Brand Card */}
              <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#101D32] via-[#132642] to-[#0B1525] p-6 text-center text-white shadow-sm lg:col-span-3">
                <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#C9A45C]/15 blur-2xl" />
                <div className="pointer-events-none absolute -bottom-10 -left-10 h-32 w-32 rounded-full bg-[#C73535]/20 blur-2xl" />

                <VeroLogo variant="dark" size="md" stacked />
                <p className="mt-4 text-xs font-medium leading-relaxed text-slate-200">
                  Menyajikan Fakta.
                  <br />
                  Membangun Perspektif.
                </p>
                <a
                  href="#tentang-vero"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#C73535] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#a92828]"
                >
                  Tentang Kami
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </section>
        )}

        {/* Latest News Feed + Right Sidebar */}
        <section id="berita-terbaru" className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {/* Section Header & Controls */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="h-5 w-1 rounded-full bg-[#101D32] dark:bg-[#C9A45C]" />
                <h2 className="font-brand text-lg font-extrabold tracking-tight text-[var(--text-primary)]">
                  {isFiltered
                    ? `${
                        selectedCategory === "semua"
                          ? "Hasil Pencarian"
                          : CATEGORY_MAP[selectedCategory].label
                      } (${feedArticles.length})`
                    : "Berita Terbaru"}
                </h2>
                {isFiltered && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="inline-flex items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)] transition hover:border-[#C73535] hover:text-[#C73535] cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleAutoRefresh}
                  className={`hidden h-8 items-center gap-1.5 rounded-md border px-2.5 text-[11px] font-semibold transition sm:inline-flex cursor-pointer ${
                    autoRefreshEnabled
                      ? "border-emerald-600/35 bg-emerald-600/10 text-emerald-700 dark:text-emerald-300"
                      : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                  }`}
                  title="Auto-update tiap 5 menit"
                  aria-pressed={autoRefreshEnabled}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      autoRefreshEnabled
                        ? "bg-emerald-500 animate-pulse"
                        : "bg-[var(--text-muted)]"
                    }`}
                  />
                  Auto 5m
                </button>
                <button
                  type="button"
                  onClick={handleRefresh}
                  disabled={isRefreshing}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 text-[11px] font-semibold text-[var(--text-primary)] transition hover:border-[#101D32] disabled:opacity-60 cursor-pointer"
                  title="Perbarui berita terbaru"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
                  />
                  <span className="hidden sm:inline">Perbarui</span>
                </button>
                <div className="inline-flex rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5">
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    className={`inline-flex h-7 w-7 items-center justify-center rounded transition cursor-pointer ${
                      viewMode === "grid"
                        ? "bg-[#101D32] text-white dark:bg-[#C73535]"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                    aria-label="Tampilan grid"
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    className={`inline-flex h-7 w-7 items-center justify-center rounded transition cursor-pointer ${
                      viewMode === "list"
                        ? "bg-[#101D32] text-white dark:bg-[#C73535]"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                    aria-label="Tampilan daftar"
                  >
                    <List className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Source Filter Chips */}
            <div className="no-scrollbar mb-5 flex items-center gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setSelectedSource("semua")}
                className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                  selectedSource === "semua"
                    ? "border-[#101D32] bg-[#101D32] text-white dark:border-white dark:bg-white dark:text-[#101D32]"
                    : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[#101D32]/40"
                }`}
              >
                Semua Media
              </button>
              {NEWS_SOURCES.map((source) => {
                const active = selectedSource === source.id;
                return (
                  <button
                    key={source.id}
                    type="button"
                    onClick={() =>
                      setSelectedSource(active ? "semua" : source.id)
                    }
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                      active
                        ? "border-[#C73535] bg-[#C73535]/10 text-[#C73535]"
                        : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[#101D32]/40"
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: source.accentHex }}
                      aria-hidden="true"
                    />
                    {source.name}
                  </button>
                );
              })}
            </div>

            {/* Articles Feed */}
            {feedArticles.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--border-hairline)] bg-[var(--bg-surface)] px-6 py-16 text-center">
                <Newspaper className="mx-auto h-9 w-9 text-[var(--text-muted)]" />
                <p className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
                  Tidak ada berita yang cocok
                </p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Coba ubah kata kunci pencarian atau pilih rubrik & sumber lain.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#C73535] px-4 text-xs font-semibold text-white transition hover:bg-[#a92828] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Tampilkan Semua Berita
                </button>
              </div>
            ) : viewMode === "grid" ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {feedArticles.map((article) => (
                  <NewsCard
                    key={article.id}
                    article={article}
                    referenceTimeIso={fetchedAt}
                    variant="grid"
                    isBookmarked={bookmarkIds.includes(article.id)}
                    onToggleBookmark={toggleBookmark}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-2">
                {feedArticles.map((article) => (
                  <NewsCard
                    key={article.id}
                    article={article}
                    referenceTimeIso={fetchedAt}
                    variant="list"
                    isBookmarked={bookmarkIds.includes(article.id)}
                    onToggleBookmark={toggleBookmark}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Right Sticky Sidebar */}
          <aside className="lg:col-span-4">
            <div className="space-y-6 lg:sticky lg:top-[88px]">
              {/* Live Sources Status Card */}
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-4 w-1 rounded-full bg-[#C73535]" />
                    <h3 className="font-brand text-xs font-extrabold uppercase tracking-[0.12em] text-[var(--text-primary)]">
                      Sumber Media Mitra
                    </h3>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      isLive
                        ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                        : "bg-amber-500/10 text-amber-700 dark:text-amber-300"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isLive ? "bg-emerald-500" : "bg-amber-500"
                      }`}
                    />
                    {isLive ? `${activeSources.length} Live` : "Offline"}
                  </span>
                </div>

                <ul className="mt-4 divide-y divide-[var(--border-hairline)]">
                  {NEWS_SOURCES.map((source) => {
                    const active = selectedSource === source.id;
                    return (
                      <li key={source.id}>
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedSource(active ? "semua" : source.id)
                          }
                          className={`flex w-full items-center justify-between py-2.5 text-left transition cursor-pointer ${
                            active
                              ? "text-[#C73535]"
                              : "hover:opacity-80"
                          }`}
                        >
                          <SourceBadge sourceId={source.id} size="sm" />
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              active
                                ? "bg-[#C73535] text-white"
                                : "bg-[var(--bg-page)] text-[var(--text-secondary)]"
                            }`}
                          >
                            {sourceCounts[source.id]}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Editorial Principles Card */}
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4.5 w-4.5 text-[#C9A45C]" />
                  <h3 className="font-brand text-xs font-extrabold uppercase tracking-[0.12em] text-[var(--text-primary)]">
                    Komitmen Editorial
                  </h3>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  VERO menyajikan berita secara ringkas, berimbang, dan transparan.
                  Seluruh judul, foto pratinjau, dan tautan mengarah langsung ke media
                  penerbit asli.
                </p>
                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {["Independent", "Credible", "Modern", "Editorial"].map(
                    (value) => (
                      <span
                        key={value}
                        className="rounded border border-[#C9A45C]/40 bg-[#C9A45C]/10 px-2 py-0.5 text-[10px] font-semibold text-[#101D32] dark:text-[#C9A45C]"
                      >
                        {value}
                      </span>
                    )
                  )}
                </div>
              </div>
            </div>
          </aside>
        </section>
      </main>

      <VeroFooter />

      <BookmarkDrawer
        open={drawerOpen}
        articles={bookmarkedArticles}
        referenceTimeIso={fetchedAt}
        onClose={() => setDrawerOpen(false)}
        onRemoveBookmark={toggleBookmark}
        onClearAll={() => persistBookmarks([])}
      />
    </div>
  );
}
