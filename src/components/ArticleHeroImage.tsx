"use client";

import { useState } from "react";
import { CATEGORY_FALLBACK_IMAGE } from "@/data/mock-news";
import type { NewsCategoryId } from "@/types/news";

interface ArticleHeroImageProps {
  src: string;
  alt: string;
  category: Exclude<NewsCategoryId, "semua">;
  className?: string;
  loading?: "eager" | "lazy";
}

export function ArticleHeroImage({
  src,
  alt,
  category,
  className = "aspect-[16/9] w-full object-cover",
  loading = "eager",
}: ArticleHeroImageProps) {
  const [imgSrc, setImgSrc] = useState(src);
  const fallback = CATEGORY_FALLBACK_IMAGE[category];

  return (
    <img
      src={imgSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={loading}
      onError={() => {
        if (imgSrc !== fallback) setImgSrc(fallback);
      }}
      className={className}
    />
  );
}
