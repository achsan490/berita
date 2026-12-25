import { NewsAggregatorApp } from "@/components/NewsAggregatorApp";
import { NEWS_CATEGORIES } from "@/data/mock-news";
import { fetchLiveNews } from "@/lib/rss";
import type { NewsCategoryId } from "@/types/news";

export const dynamic = "force-dynamic";
export const maxDuration = 15;

interface HomePageProps {
  searchParams: Promise<{ kategori?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const liveData = await fetchLiveNews();

  const validCategory = NEWS_CATEGORIES.some(
    (c) => c.id === params.kategori
  )
    ? (params.kategori as NewsCategoryId)
    : "semua";

  return (
    <NewsAggregatorApp
      initialArticles={liveData.articles}
      initialFetchedAt={liveData.fetchedAt}
      initialIsLive={liveData.isLive}
      initialActiveSources={liveData.activeSources}
      initialCategory={validCategory}
    />
  );
}
