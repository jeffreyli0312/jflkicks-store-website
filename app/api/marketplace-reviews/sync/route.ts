import { revalidatePath } from "next/cache";
import { client } from "@/sanity/lib/client";
import { marketplaceProfileUrl, marketplaceReviewsId, type MarketplaceRating } from "@/sanity/lib/marketplaceReviews";

export const maxDuration = 60;

type LobstrReview = {
  id?: unknown;
  rating?: unknown;
  author?: { name?: unknown } | null;
  source_url?: unknown;
};

export async function GET(request: Request) {
  const { CRON_SECRET, LOBSTR_API_KEY, FACEBOOK_MARKETPLACE_SELLER, SANITY_API_WRITE_TOKEN } = process.env;

  if (!CRON_SECRET || request.headers.get("authorization") !== `Bearer ${CRON_SECRET}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const seller = FACEBOOK_MARKETPLACE_SELLER?.trim();
  if (!LOBSTR_API_KEY || !seller || !SANITY_API_WRITE_TOKEN) {
    return Response.json({ error: "Marketplace sync environment variables are missing" }, { status: 503 });
  }

  let ratings: MarketplaceRating[];
  let profileUrl = marketplaceProfileUrl(seller);

  try {
    const response = await fetch("https://api.lobstr.io/v2/run", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOBSTR_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        source: "facebook_marketplace",
        operation: "reviews/list",
        options: { seller },
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(35_000),
    });

    if (!response.ok) {
      return Response.json({ error: "Lobstr rejected the review request", upstreamStatus: response.status }, { status: 502 });
    }

    const run = await response.json();
    if (run?.status !== "succeeded" || !Array.isArray(run.results)) {
      throw new Error("Invalid Lobstr response");
    }

    const byId = new Map<string, MarketplaceRating>();
    for (const review of run.results.slice(0, 8) as (LobstrReview | null)[]) {
      if (!review || typeof review.id !== "string" || !review.id.trim()
        || typeof review.rating !== "number" || !Number.isInteger(review.rating)
        || review.rating < 1 || review.rating > 5) {
        throw new Error("Invalid Lobstr rating");
      }

      const name = typeof review.author?.name === "string" ? review.author.name.trim() : "";
      byId.set(review.id, { _key: review.id, _type: "object", name: name || "Marketplace buyer", rating: review.rating });
      profileUrl ??= marketplaceProfileUrl(review.source_url);
    }
    ratings = Array.from(byId.values());
  } catch {
    return Response.json({ error: "Could not read a valid ratings page from Lobstr" }, { status: 502 });
  }

  try {
    await client.withConfig({ token: SANITY_API_WRITE_TOKEN, useCdn: false }).createOrReplace({
      _id: marketplaceReviewsId,
      _type: "marketplaceReviews",
      profileUrl,
      ratings,
      syncedAt: new Date().toISOString(),
    }, { visibility: "sync" });
  } catch {
    return Response.json({ error: "Could not save the ratings to Sanity" }, { status: 502 });
  }

  revalidatePath("/about");
  return Response.json({ synced: ratings.length });
}
