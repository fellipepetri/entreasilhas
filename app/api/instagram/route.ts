import { NextResponse } from "next/server";
import { getInstagramFeed } from "@/lib/instagram-service";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const forceRefresh = searchParams.get("refresh") === "1";

  const feed = await getInstagramFeed({ forceRefresh });

  return NextResponse.json(
    {
      profile: feed.profile,
      posts: feed.posts.slice(0, 9),
      isLive: feed.isLive,
      source: feed.source,
      lastSyncAt: feed.lastSyncAt
    },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0"
      }
    }
  );
}
