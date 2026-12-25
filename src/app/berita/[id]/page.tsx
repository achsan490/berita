import Link from "next/link";
import {
  ArrowLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Newspaper,
  ShieldCheck,
} from "lucide-react";
import { CATEGORY_MAP, SOURCE_MAP } from "@/data/mock-news";
import {
  formatIndonesianDate,
  formatIndonesianTime,
  formatRelativeTime,
} from "@/lib/format";
import { fetchLiveNews } from "@/lib/rss";
import { ArticleDetailActions } from "@/components/ArticleDetailActions";
import { ArticleHeroImage } from "@/components/ArticleHeroImage";
import { SocialShareButtons } from "@/components/SocialShareButtons";
import { SourceBadge } from "@/components/SourceBadge";
import { ThemeToggle } from "@/components/ThemeToggle";
import { VeroFooter } from "@/components/VeroFooter";
import { VeroLogo } from "@/components/VeroLogo";

export const dynamic = "force-dynamic";
export const maxDuration = 15;

interface ArticlePageProps {
  params: Promise<{ id: string }>;
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { id } = await params;
  const liveData = await fetchLiveNews();
  const article = liveData.articles.find((item) => item.id === id);

  if (!article) {
    return (
      <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)]">
        <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between px-4 sm:px-6">
            <Link href="/">
              <span className="inline-flex dark:hidden">
                <VeroLogo variant="light" size="md" />
              </span>
              <span className="hidden dark:inline-flex">
                <VeroLogo variant="dark" size="md" />
              </span>
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto max-w-xl px-4 py-24 text-center sm:px-6">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-muted)]">
            <Newspaper className="h-6 w-6" />
          </div>
          <h1 className="font-editorial mt-5 text-2xl font-bold text-[var(--text-primary)]">
            Berita tidak lagi tersedia di feed terbaru
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
            Feed RSS hanya menampilkan 60 berita terkini. Artikel ini kemungkinan sudah bergeser keluar dari daftar terbaru.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-[#C73535] px-5 text-sm font-semibold text-white transition hover:bg-[#a92828]"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Beranda VERO
          </Link>
        </main>
        <VeroFooter />
      </div>
    );
  }

  const category = CATEGORY_MAP[article.category];
  const source = SOURCE_MAP[article.sourceId];

  const relatedArticles = liveData.articles
    .filter((item) => item.id !== article.id && item.category === article.category)
    .slice(0, 4);

  const popularArticles = liveData.articles
    .filter((item) => item.id !== article.id && item.sourceId !== article.sourceId)
    .slice(0, 5);

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)]">
      {/* Sticky VERO Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 backdrop-blur-md">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-4 min-w-0">
            <Link href="/" className="shrink-0">
              <span className="inline-flex dark:hidden">
                <VeroLogo variant="light" size="md" />
              </span>
              <span className="hidden dark:inline-flex">
                <VeroLogo variant="dark" size="md" />
              </span>
            </Link>
            <Link
              href={`/?kategori=${article.category}`}
              className="hidden items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition hover:border-[#101D32] hover:text-[#101D32] dark:hover:border-white dark:hover:text-white md:inline-flex"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ke {category.shortLabel}
            </Link>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#C73535] px-3.5 text-xs font-semibold text-white transition hover:bg-[#a92828]"
            >
              <span className="hidden sm:inline">Baca di</span> {source.name}
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-secondary)]"
        >
          <Link href="/" className="font-medium hover:text-[#C73535]">
            Beranda
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
          <Link
            href={`/?kategori=${article.category}`}
            className="font-semibold text-[#C73535] hover:underline"
          >
            {category.shortLabel}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
          <span className="max-w-[260px] truncate text-[var(--text-muted)]">
            {article.title}
          </span>
        </nav>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Article Content Column */}
          <article className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-8 lg:col-span-8">
            <span className="inline-flex rounded bg-[#C73535] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
              {category.label}
            </span>

            <h1 className="font-editorial mt-4 text-3xl font-bold leading-[1.18] tracking-tight text-[var(--text-primary)] sm:text-[2.45rem]">
              {article.title}
            </h1>

            {/* Author & Date Meta */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-y border-[var(--border-hairline)] py-3.5">
              <div className="flex flex-wrap items-center gap-3">
                <SourceBadge sourceId={article.sourceId} size="md" showDomain />
                <span className="hidden text-[var(--border-hairline)] sm:inline">
                  |
                </span>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <span className="font-medium text-[var(--text-primary)]">
                    Redaksi {source.name}
                  </span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-[#C9A45C]" />
                    {formatIndonesianDate(article.publishedAt)},{" "}
                    {formatIndonesianTime(article.publishedAt)}
                  </span>
                </div>
              </div>

              <span className="text-xs font-medium text-[var(--text-muted)]">
                {formatRelativeTime(article.publishedAt, liveData.fetchedAt)} •{" "}
                {article.readingTimeMinutes} mnt baca
              </span>
            </div>

            {/* Hero Photo */}
            <figure className="mt-6">
              <div className="overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
                <ArticleHeroImage
                  src={article.imageUrl}
                  alt={article.imageAlt}
                  category={article.category}
                />
              </div>
              <figcaption className="mt-2 text-xs text-[var(--text-muted)]">
                Dokumentasi / Foto: {source.name} ({source.domain})
              </figcaption>
            </figure>

            {/* Body Summary */}
            <div className="mt-7 space-y-6">
              {article.aiSummary && article.aiSummary.length > 0 && (
                <section className="rounded-xl border border-[#C9A45C]/35 bg-[#C9A45C]/8 p-5">
                  <h2 className="font-brand text-xs font-extrabold uppercase tracking-[0.14em] text-[#101D32] dark:text-[#C9A45C]">
                    Poin Utama Berita
                  </h2>
                  <ul className="mt-3 space-y-2.5 text-[15px] leading-relaxed text-[var(--text-primary)]">
                    {article.aiSummary.map((point, index) => (
                      <li key={index} className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C73535]" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <div className="text-[17px] leading-[1.85] text-[var(--text-primary)]">
                <p>{article.excerpt}</p>
              </div>

              {/* Tags */}
              {article.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {article.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-page)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Social Share Row */}
              <div className="border-t border-[var(--border-hairline)] pt-5">
                <SocialShareButtons title={article.title} url={article.url} />
              </div>

              {/* Continue Reading Source Attribution CTA */}
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-5 sm:p-6">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#C9A45C]" />
                  <div className="min-w-0 flex-1">
                    <h2 className="font-brand text-sm font-bold text-[var(--text-primary)]">
                      Baca Liputan Lengkap di {source.name}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                      VERO menjunjung etika jurnalistik dan hak cipta. Seluruh isi lengkap
                      artikel dapat dibaca langsung di situs resmi{" "}
                      <span className="font-semibold text-[var(--text-primary)]">
                        {source.domain}
                      </span>
                      .
                    </p>
                    <div className="mt-4">
                      <ArticleDetailActions
                        articleId={article.id}
                        articleUrl={article.url}
                        sourceName={source.name}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </article>

          {/* Right Sticky Sidebar */}
          <aside className="lg:col-span-4">
            <div className="space-y-6 lg:sticky lg:top-[88px]">
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
                <div className="flex items-center gap-2 border-b border-[var(--border-hairline)] pb-3">
                  <span className="h-4 w-1 rounded-full bg-[#C73535]" />
                  <h2 className="font-brand text-xs font-extrabold uppercase tracking-[0.14em] text-[var(--text-primary)]">
                    Berita Populer Lainnya
                  </h2>
                </div>

                <ol className="divide-y divide-[var(--border-hairline)]">
                  {popularArticles.map((item, idx) => (
                    <li key={item.id} className="py-3.5 last:pb-0">
                      <Link
                        href={`/berita/${item.id}`}
                        className="group flex gap-3"
                      >
                        <span className="font-editorial text-2xl font-bold leading-none text-[#101D32]/20 transition group-hover:text-[#C73535] dark:text-white/20">
                          0{idx + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#C73535]">
                            {CATEGORY_MAP[item.category].shortLabel}
                          </span>
                          <h3 className="font-editorial mt-0.5 line-clamp-2 text-[0.95rem] font-bold leading-snug text-[var(--text-primary)] transition group-hover:text-[#C73535]">
                            {item.title}
                          </h3>
                          <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                            {SOURCE_MAP[item.sourceId].name} •{" "}
                            {formatRelativeTime(
                              item.publishedAt,
                              liveData.fetchedAt
                            )}
                          </p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Compact Brand Card */}
              <div className="rounded-xl bg-[#101D32] p-5 text-center text-white">
                <VeroLogo variant="dark" size="sm" stacked />
                <p className="mt-3 text-xs text-slate-300">
                  Menyajikan Fakta. Membangun Perspektif.
                </p>
                <Link
                  href="/"
                  className="mt-4 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#C73535] text-xs font-semibold text-white transition hover:bg-[#a92828]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Kembali ke Beranda
                </Link>
              </div>
            </div>
          </aside>
        </div>

        {/* Related Articles Grid */}
        {relatedArticles.length > 0 && (
          <section className="mt-12">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="h-5 w-1 rounded-full bg-[#C73535]" />
              <h2 className="font-brand text-lg font-extrabold tracking-tight text-[var(--text-primary)]">
                Berita Terkait — {category.shortLabel}
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {relatedArticles.map((item) => (
                <Link
                  key={item.id}
                  href={`/berita/${item.id}`}
                  className="group flex flex-col overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="relative overflow-hidden bg-[var(--bg-subtle)]">
                    <ArticleHeroImage
                      src={item.imageUrl}
                      alt={item.imageAlt}
                      category={item.category}
                      loading="lazy"
                      className="aspect-[16/10] w-full object-cover transition duration-300 group-hover:scale-[1.04]"
                    />
                    <span className="absolute bottom-2 left-2 rounded bg-[#C73535] px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-white">
                      {CATEGORY_MAP[item.category].shortLabel}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-3.5">
                    <h3 className="font-editorial line-clamp-2 text-[0.95rem] font-bold leading-snug text-[var(--text-primary)] transition group-hover:text-[#C73535]">
                      {item.title}
                    </h3>
                    <p className="mt-auto pt-2.5 text-[11px] text-[var(--text-secondary)]">
                      {SOURCE_MAP[item.sourceId].name} •{" "}
                      {formatRelativeTime(item.publishedAt, liveData.fetchedAt)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      <VeroFooter />
    </div>
  );
}
