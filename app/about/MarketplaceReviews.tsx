import { ArrowUpRight, Star } from "lucide-react";
import { getMarketplaceReviews } from "@/sanity/lib/marketplaceReviews";

const ratingDate = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });
const starValue = new Intl.NumberFormat("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 2 });
const ratingCount = new Intl.NumberFormat("en-US");

export default async function MarketplaceReviews() {
  const snapshot = await getMarketplaceReviews();

  if (!snapshot || (!snapshot.ratings.length && !snapshot.sellerRating)) return null;

  const { sellerRating } = snapshot;

  return (
    <section className="editorial-shell about-shell py-12 sm:py-16" aria-labelledby="marketplace-reviews-title">
      <h2 id="marketplace-reviews-title" className="editorial-heading text-center">
        Facebook Marketplace ratings
      </h2>
      {sellerRating && (
        <p className="mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm text-zinc-300 sm:text-base">
          <Star size={20} fill="currentColor" className="text-[var(--store-accent)]" aria-hidden="true" />
          <strong className="text-lg text-zinc-100">{starValue.format(sellerRating.value)} out of 5</strong>
          <span>
            {sellerRating.count
              ? `from ${ratingCount.format(sellerRating.count)} seller ${sellerRating.count === 1 ? "rating" : "ratings"}`
              : "overall seller rating"}
          </span>
        </p>
      )}
      {snapshot.ratings.length > 0 && (
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {snapshot.ratings.map(({ _key, name, rating, createdAt }) => (
            <li key={_key} className="rounded-xl border border-white/10 bg-[#171915] p-4">
              <p className="break-words font-medium text-zinc-100">{name}</p>
              <div className="mt-2 flex gap-1 text-[var(--store-accent)]" role="img" aria-label={`${rating} out of 5 stars`}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} size={17} fill={star <= rating ? "currentColor" : "none"} aria-hidden="true" />
                ))}
              </div>
              {createdAt && Number.isFinite(Date.parse(createdAt)) && (
                <time dateTime={createdAt} className="mt-2 block text-sm text-zinc-300">
                  {ratingDate.format(new Date(createdAt))}
                </time>
              )}
            </li>
          ))}
        </ul>
      )}
      {snapshot.profileUrl && (
        <div className="mt-6 text-center">
          <a href={snapshot.profileUrl} className="editorial-link">
            View on Facebook Marketplace <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </div>
      )}
    </section>
  );
}
