"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Bookmark, ExternalLink, Trash2, X } from "lucide-react";
import { CATEGORY_MAP, SOURCE_MAP } from "@/data/mock-news";
import { formatRelativeTime } from "@/lib/format";
import type { NewsArticle } from "@/types/news";
import { SourceBadge } from "./SourceBadge";

interface BookmarkDrawerProps {
  open: boolean;
  articles: NewsArticle[];
  referenceTimeIso: string;
  onClose: () => void;
  onRemoveBookmark: (id: string) => void;
  onClearAll: () => void;
}

export function BookmarkDrawer({
  open,
  articles,
  referenceTimeIso,
  onClose,
  onRemoveBookmark,
  onClearAll,
}: BookmarkDrawerProps) {
  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Berita tersimpan"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-4">
          <div className="flex items-center gap-2">
            <Bookmark className="h-4.5 w-4.5 text-[var(--accent-crimson)]" />
            <h2 className="text-sm font-bold tracking-tight text-[var(--text-primary)]">
              Daftar Bacaan ({articles.length})
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {articles.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-[var(--text-muted)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--accent-crimson)] cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Hapus semua
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-muted)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
              aria-label="Tutup daftar bacaan"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {articles.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center px-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-muted)]">
                <Bookmark className="h-5 w-5" />
              </div>
              <p className="mt-4 text-sm font-semibold text-[var(--text-primary)]">
                Belum ada berita tersimpan
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                Klik ikon simpan pada kartu berita untuk menaruh artikel di daftar bacaan lokal browser Anda.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--border-hairline)]">
              {articles.map((article) => {
                const source = SOURCE_MAP[article.sourceId];
                return (
                  <li key={article.id} className="py-4 first:pt-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--accent-crimson)]">
                          {CATEGORY_MAP[article.category].shortLabel}
                        </span>
                        <span className="text-[var(--border-hairline)]">•</span>
                        <span className="text-[11px] text-[var(--text-muted)]">
                          {formatRelativeTime(article.publishedAt, referenceTimeIso)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveBookmark(article.id)}
                        className="text-xs text-[var(--text-muted)] transition hover:text-[var(--accent-crimson)] cursor-pointer"
                        aria-label={`Hapus ${article.title} dari simpanan`}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <Link
                      href={`/berita/${article.id}`}
                      onClick={onClose}
                      className="font-editorial mt-1.5 block text-left text-base font-semibold leading-snug text-[var(--text-primary)] transition hover:text-[var(--accent-crimson)]"
                    >
                      {article.title}
                    </Link>
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <SourceBadge sourceId={article.sourceId} size="sm" />
                      <a
                        href={article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--text-secondary)] transition hover:text-[var(--accent-crimson)]"
                      >
                        Buka {source.name}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-page)] px-5 py-3 text-[11px] text-[var(--text-muted)]">
          Disimpan secara lokal di browser Anda (tanpa perlu login).
        </div>
      </div>
    </div>
  );
}

