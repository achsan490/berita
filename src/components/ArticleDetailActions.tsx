"use client";

import { useEffect, useState } from "react";
import { Bookmark, Check, Copy, ExternalLink } from "lucide-react";

const BOOKMARK_STORAGE_KEY = "wartakini-bookmarks";

interface ArticleDetailActionsProps {
  articleId: string;
  articleUrl: string;
  sourceName: string;
}

export function ArticleDetailActions({
  articleId,
  articleUrl,
  sourceName,
}: ArticleDetailActionsProps) {
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(BOOKMARK_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        setIsBookmarked(parsed.includes(articleId));
      }
    } catch {
      // Ignore storage errors
    }
  }, [articleId]);

  function toggleBookmark() {
    try {
      const raw = localStorage.getItem(BOOKMARK_STORAGE_KEY);
      const existing: string[] = raw ? JSON.parse(raw) : [];
      const list = Array.isArray(existing)
        ? existing.filter((item) => typeof item === "string")
        : [];
      const next = list.includes(articleId)
        ? list.filter((item) => item !== articleId)
        : [articleId, ...list];
      localStorage.setItem(BOOKMARK_STORAGE_KEY, JSON.stringify(next));
      setIsBookmarked(next.includes(articleId));
    } catch {
      setIsBookmarked((prev) => !prev);
    }
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(articleUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <a
        href={articleUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--accent-crimson)] px-5 text-sm font-semibold text-white transition hover:bg-[var(--accent-crimson-hover)]"
      >
        Baca Selengkapnya di {sourceName}
        <ExternalLink className="h-4 w-4" />
      </a>

      <button
        type="button"
        onClick={toggleBookmark}
        className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-4 text-sm font-medium transition cursor-pointer ${
          isBookmarked
            ? "border-[var(--accent-crimson)] bg-[var(--accent-crimson)]/10 text-[var(--accent-crimson)]"
            : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--text-muted)] hover:text-[var(--text-primary)]"
        }`}
      >
        <Bookmark
          className="h-4 w-4"
          fill={isBookmarked ? "currentColor" : "none"}
        />
        {isBookmarked ? "Tersimpan" : "Simpan"}
      </button>

      <button
        type="button"
        onClick={handleCopyLink}
        className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--text-secondary)] transition hover:border-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
      >
        {copied ? (
          <>
            <Check className="h-4 w-4 text-emerald-600" />
            Link Tersalin
          </>
        ) : (
          <>
            <Copy className="h-4 w-4" />
            Salin Link
          </>
        )}
      </button>
    </div>
  );
}

