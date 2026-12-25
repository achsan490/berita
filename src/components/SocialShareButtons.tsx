"use client";

import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";

interface SocialShareButtonsProps {
  title: string;
  url: string;
}

export function SocialShareButtons({ title, url }: SocialShareButtonsProps) {
  const [copied, setCopied] = useState(false);
  const encodedTitle = encodeURIComponent(title);
  const encodedUrl = encodeURIComponent(url);

  const shareLinks = [
    {
      name: "WhatsApp",
      short: "WA",
      href: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`,
      className:
        "hover:border-emerald-600 hover:bg-emerald-600 hover:text-white",
    },
    {
      name: "X",
      short: "𝕏",
      href: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`,
      className:
        "hover:border-[#101D32] hover:bg-[#101D32] hover:text-white dark:hover:border-white dark:hover:bg-white dark:hover:text-[#101D32]",
    },
    {
      name: "Facebook",
      short: "FB",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      className:
        "hover:border-[#1877F2] hover:bg-[#1877F2] hover:text-white",
    },
    {
      name: "Telegram",
      short: "TG",
      href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`,
      className:
        "hover:border-[#0088CC] hover:bg-[#0088CC] hover:text-white",
    },
  ];

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1.5 mr-1 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-secondary)]">
        <Share2 className="h-3.5 w-3.5" />
        Bagikan:
      </span>
      {shareLinks.map((item) => (
        <a
          key={item.name}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Bagikan ke ${item.name}`}
          title={`Bagikan ke ${item.name}`}
          className={`inline-flex h-8 min-w-8 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 text-xs font-semibold text-[var(--text-primary)] transition ${item.className}`}
        >
          {item.short}
        </a>
      ))}
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--brand-navy)] hover:bg-[var(--brand-navy)] hover:text-white cursor-pointer"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-emerald-500" />
            Tersalin
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" />
            Salin
          </>
        )}
      </button>
    </div>
  );
}

