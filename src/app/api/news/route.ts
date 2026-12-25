import { NextRequest, NextResponse } from "next/server";
import { fetchLiveNews } from "@/lib/rss";

export const dynamic = "force-dynamic";
export const maxDuration = 15;

export async function GET(request: NextRequest) {
  const forceRefresh = request.nextUrl.searchParams.get("refresh") === "1";
  const data = await fetchLiveNews({ forceRefresh });

  return NextResponse.json(data, {
    headers: {
      "Cache-Control": forceRefresh
        ? "no-store"
        : "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}

