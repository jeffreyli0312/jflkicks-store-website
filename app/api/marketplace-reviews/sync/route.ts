import { setTimeout as delay } from "node:timers/promises";
import { revalidatePath } from "next/cache";
import { client } from "@/sanity/lib/client";
import {
  marketplaceProfileUrl,
  marketplaceReviewsId,
  type MarketplaceRating,
  type MarketplaceSellerRating,
} from "@/sanity/lib/marketplaceReviews";

export const maxDuration = 60;

type LobstrReview = {
  id?: unknown;
  rating?: unknown;
  created_at?: unknown;
  author?: { name?: unknown } | null;
  source_url?: unknown;
};

type LobstrSeller = {
  rating?: { value?: unknown; count?: unknown } | null;
};

type LobstrOperation = "reviews/list" | "sellers/get";

function runLobstr(operation: LobstrOperation, seller: string, apiKey: string) {
  return fetch("https://api.lobstr.io/v2/run", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      source: "facebook_marketplace",
      operation,
      options: { seller },
      timeout_s: 20,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(23_000),
  });
}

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
    const response = await runLobstr("reviews/list", seller, LOBSTR_API_KEY);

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
      const timestamp = typeof review.created_at === "string" ? Date.parse(review.created_at) : NaN;
      byId.set(review.id, {
        _key: review.id,
        _type: "object",
        name: name || "Marketplace buyer",
        rating: review.rating,
        createdAt: Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : undefined,
      });
      profileUrl ??= marketplaceProfileUrl(review.source_url);
    }
    ratings = Array.from(byId.values());
  } catch {
    return Response.json({ error: "Could not read a valid ratings page from Lobstr" }, { status: 502 });
  }

  let sellerRating: MarketplaceSellerRating | undefined;
  try {
    // Lobstr spaces Marketplace calls for the same Facebook account 4 to 7 seconds apart.
    await delay(7_000);
    const response = await runLobstr("sellers/get", seller, LOBSTR_API_KEY);
    if (!response.ok) {
      return Response.json({ error: "Lobstr rejected the seller profile request", upstreamStatus: response.status }, { status: 502 });
    }

    const run = await response.json();
    const profile: LobstrSeller | undefined = Array.isArray(run?.results) ? run.results[0] : undefined;
    if (run?.status !== "succeeded" || !profile || typeof profile !== "object") {
      throw new Error("Invalid Lobstr seller profile");
    }

    const value = profile.rating?.value;
    const count = profile.rating?.count;
    if (typeof value === "number" && value >= 1 && value <= 5) {
      sellerRating = {
        value,
        count: typeof count === "number" && Number.isInteger(count) && count > 0 ? count : undefined,
      };
    }
  } catch {
    return Response.json({ error: "Could not read a valid seller profile from Lobstr" }, { status: 502 });
  }

  try {
    await client.withConfig({ token: SANITY_API_WRITE_TOKEN, useCdn: false }).createOrReplace({
      _id: marketplaceReviewsId,
      _type: "marketplaceReviews",
      profileUrl,
      ratings,
      sellerRating,
      syncedAt: new Date().toISOString(),
    }, { visibility: "sync" });
  } catch {
    return Response.json({ error: "Could not save the ratings to Sanity" }, { status: 502 });
  }

  revalidatePath("/about");
  return Response.json({ synced: ratings.length });
}
