"use client";

import { SOURCE_MAP } from "@/data/mock-news";
import type { NewsSourceId } from "@/types/news";

interface SourceBadgeProps {
  sourceId: NewsSourceId;
  size?: "sm" | "md";
  showDomain?: boolean;
}

export function SourceBadge({
  sourceId,
  size = "sm",
  showDomain = false,
}: SourceBadgeProps) {
  const source = SOURCE_MAP[sourceId];
  const isSmall = size === "sm";

  return (
    <span className="inline-flex items-center gap-1.5 min-w-0">
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded font-bold tracking-tight text-white ${
          isSmall
            ? "h-4 min-w-4 px-1 text-[9px] leading-none"
            : "h-5 min-w-5 px-1.5 text-[10px] leading-none"
        }`}
        style={{ backgroundColor: source.accentHex }}
        aria-hidden="true"
      >
        {source.shortCode}
      </span>
      <span
        className={`truncate font-semibold text-[var(--text-primary)] ${
          isSmall ? "text-xs" : "text-sm"
        }`}
      >
        {source.name}
      </span>
      {showDomain && (
        <span className="hidden sm:inline text-xs text-[var(--text-muted)]">
          ({source.domain})
        </span>
      )}
    </span>
  );
}

