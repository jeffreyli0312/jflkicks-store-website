import { client } from "./client";

export const marketplaceReviewsId = "facebookMarketplaceReviews";

export type MarketplaceRating = {
  _key: string;
  _type: "object";
  name: string;
  rating: number;
  createdAt?: string;
};

export type MarketplaceSellerRating = {
  value: number;
  count?: number;
};

type MarketplaceReviewsSnapshot = {
  profileUrl?: string;
  ratings: MarketplaceRating[];
  sellerRating?: MarketplaceSellerRating | null;
};

export function marketplaceProfileUrl(value: unknown): string | undefined {
  if (typeof value !== "string" || !URL.canParse(value)) return;

  const url = new URL(value);
  if ((url.origin === "https://www.facebook.com" || url.origin === "https://facebook.com")
    && url.pathname.startsWith("/marketplace/profile/")) {
    return `${url.origin}${url.pathname}`;
  }
}

export async function getMarketplaceReviews() {
  try {
    const snapshot = await client.withConfig({ useCdn: false }).fetch<MarketplaceReviewsSnapshot | null>(
      `*[_id == $id && _type == "marketplaceReviews"][0]{profileUrl, sellerRating, "ratings": coalesce(ratings, [])}`,
      { id: marketplaceReviewsId },
      { next: { revalidate: 3600 } },
    );

    return snapshot && { ...snapshot, profileUrl: marketplaceProfileUrl(snapshot.profileUrl) };
  } catch {
    console.error("Could not read the Facebook Marketplace ratings from Sanity.");
    return null;
  }
}
