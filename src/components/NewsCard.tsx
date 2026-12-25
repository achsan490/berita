"use client";

import Link from "next/link";
import { useState } from "react";
import { Bookmark, Clock, ExternalLink } from "lucide-react";
import {
  CATEGORY_FALLBACK_IMAGE,
  CATEGORY_MAP,
  SOURCE_MAP,
} from "@/data/mock-news";
import { formatRelativeTime } from "@/lib/format";
import type { NewsArticle } from "@/types/news";
import { SourceBadge } from "./SourceBadge";

interface NewsCardProps {
  article: NewsArticle;
  referenceTimeIso: string;
  variant?: "grid" | "list" | "compact";
  isBookmarked: boolean;
  onToggleBookmark: (id: string) => void;
}

export function NewsCard({
  article,
  referenceTimeIso,
  variant = "grid",
  isBookmarked,
  onToggleBookmark,
}: NewsCardProps) {
  const [imgSrc, setImgSrc] = useState(article.imageUrl);
  const category = CATEGORY_MAP[article.category];
  const source = SOURCE_MAP[article.sourceId];
  const fallbackSrc = CATEGORY_FALLBACK_IMAGE[article.category];
  const detailHref = `/berita/${article.id}`;

  function handleImageError() {
    if (imgSrc !== fallbackSrc) {
      setImgSrc(fallbackSrc);
    }
  }

  if (variant === "compact") {
    return (
      <Link
        href={detailHref}
        className="group flex flex-col overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] transition duration-200 hover:-translate-y-0.5 hover:border-[#101D32]/30 hover:shadow-md dark:hover:border-[#C9A45C]/40"
      >
        <div className="relative overflow-hidden bg-[var(--bg-subtle)]">
          <img
            src={imgSrc}
            alt={article.imageAlt}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={handleImageError}
            className="aspect-[16/10] w-full object-cover transition duration-300 group-hover:scale-[1.04]"
          />
          <span className="absolute bottom-2 left-2 rounded bg-[#C73535] px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-white shadow-sm">
            {category.shortLabel}
          </span>
        </div>
        <div className="flex flex-1 flex-col p-3">
          <h3 className="font-editorial line-clamp-2 text-[0.95rem] font-bold leading-snug text-[var(--text-primary)] transition group-hover:text-[#C73535]">
            {article.title}
          </h3>
          <div className="mt-auto flex items-center justify-between gap-2 pt-2.5 text-[11px] text-[var(--text-secondary)]">
            <span className="truncate font-medium">{source.name}</span>
            <span className="shrink-0">
              {formatRelativeTime(article.publishedAt, referenceTimeIso)}
            </span>
          </div>
        </div>
      </Link>
    );
  }

  if (variant === "list") {
    return (
      <article className="group flex flex-col gap-4 border-b border-[var(--border-hairline)] py-5 first:pt-2 sm:flex-row sm:items-start">
        <Link
          href={detailHref}
          className="relative shrink-0 overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] sm:w-56"
          aria-label={`Baca berita: ${article.title}`}
        >
          <img
            src={imgSrc}
            alt={article.imageAlt}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={handleImageError}
            className="aspect-[16/10] w-full object-cover transition duration-300 group-hover:scale-[1.04]"
          />
        </Link>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center gap-2 text-[11px]">
            <span className="font-bold uppercase tracking-[0.11em] text-[#C73535]">
              {category.shortLabel}
            </span>
            <span className="text-[var(--border-hairline)]">•</span>
            <span className="inline-flex items-center gap-1 text-[var(--text-secondary)]">
              <Clock className="h-3 w-3" />
              {formatRelativeTime(article.publishedAt, referenceTimeIso)}
            </span>
          </div>

          <h3 className="mt-1.5">
            <Link
              href={detailHref}
              className="font-editorial block text-lg font-bold leading-snug tracking-tight text-[var(--text-primary)] transition group-hover:text-[#C73535] sm:text-[1.22rem]"
            >
              {article.title}
            </Link>
          </h3>

          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[var(--text-secondary)]">
            {article.excerpt}
          </p>

          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
            <SourceBadge sourceId={article.sourceId} size="sm" />
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onToggleBookmark(article.id)}
                className={`inline-flex h-7 w-7 items-center justify-center rounded border transition cursor-pointer ${
                  isBookmarked
                    ? "border-[#C73535] bg-[#C73535]/10 text-[#C73535]"
                    : "border-transparent text-[var(--text-muted)] hover:border-[var(--border-hairline)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                }`}
                aria-label={isBookmarked ? "Hapus dari simpanan" : "Simpan berita"}
                title={isBookmarked ? "Tersimpan" : "Simpan berita"}
              >
                <Bookmark
                  className="h-3.5 w-3.5"
                  fill={isBookmarked ? "currentColor" : "none"}
                />
              </button>
              <a
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-7 items-center gap-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 text-[11px] font-semibold text-[var(--text-secondary)] transition hover:border-[#101D32] hover:text-[#101D32] dark:hover:border-white dark:hover:text-white"
                title={`Baca selengkapnya di ${source.name}`}
              >
                Sumber
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] transition duration-200 hover:-translate-y-0.5 hover:border-[#101D32]/25 hover:shadow-md dark:hover:border-[#C9A45C]/35">
      <Link
        href={detailHref}
        className="relative block overflow-hidden bg-[var(--bg-subtle)]"
        aria-label={`Baca berita: ${article.title}`}
      >
        <img
          src={imgSrc}
          alt={article.imageAlt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={handleImageError}
          className="aspect-[16/9] w-full object-cover transition duration-300 group-hover:scale-[1.04]"
        />
        <span className="absolute bottom-2.5 left-2.5 rounded bg-[#C73535] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-white shadow-sm">
          {category.shortLabel}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--text-secondary)]">
          <SourceBadge sourceId={article.sourceId} size="sm" />
          <span className="shrink-0">
            {formatRelativeTime(article.publishedAt, referenceTimeIso)}
          </span>
        </div>

        <h3 className="mt-2.5">
          <Link
            href={detailHref}
            className="font-editorial line-clamp-3 block text-[1.1rem] font-bold leading-snug tracking-tight text-[var(--text-primary)] transition group-hover:text-[#C73535]"
          >
            {article.title}
          </Link>
        </h3>

        <p className="mt-2 mb-4 line-clamp-2 text-[13px] leading-relaxed text-[var(--text-secondary)]">
          {article.excerpt}
        </p>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
          <Link
            href={detailHref}
            className="text-xs font-semibold text-[#101D32] transition hover:text-[#C73535] dark:text-slate-200 dark:hover:text-[#e04f4f]"
          >
            Baca berita →
          </Link>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onToggleBookmark(article.id)}
              className={`inline-flex h-7 w-7 items-center justify-center rounded border transition cursor-pointer ${
                isBookmarked
                  ? "border-[#C73535] bg-[#C73535]/10 text-[#C73535]"
                  : "border-transparent text-[var(--text-muted)] hover:border-[var(--border-hairline)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
              }`}
              aria-label={isBookmarked ? "Hapus dari simpanan" : "Simpan berita"}
              title={isBookmarked ? "Tersimpan" : "Simpan berita"}
            >
              <Bookmark
                className="h-3.5 w-3.5"
                fill={isBookmarked ? "currentColor" : "none"}
              />
            </button>
            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-7 items-center gap-1 rounded border border-[var(--border-hairline)] px-2 text-[11px] font-semibold text-[var(--text-secondary)] transition hover:border-[#101D32] hover:text-[#101D32] dark:hover:border-white dark:hover:text-white"
              title={`Baca selengkapnya di ${source.name}`}
            >
              Asli
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
