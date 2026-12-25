import { ArrowUpRight, ChevronDown, Star } from "lucide-react";
import type { getMarketplaceReviews, MarketplaceRating } from "@/sanity/lib/marketplaceReviews";

const ratingDate = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });
const starValue = new Intl.NumberFormat("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 2 });
const ratingCount = new Intl.NumberFormat("en-US");
const ratingsSectionId = "marketplace-ratings";
const initialRatingCount = 4;

type MarketplaceReviewsProps = {
  reviews: ReturnType<typeof getMarketplaceReviews>;
};

function ratingTimestamp(createdAt?: string) {
  const timestamp = createdAt ? Date.parse(createdAt) : NaN;
  return Number.isFinite(timestamp) ? timestamp : Number.MIN_SAFE_INTEGER;
}

function RatingGrid({ ratings }: { ratings: MarketplaceRating[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {ratings.map(({ _key, name, rating, createdAt }) => (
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
  );
}

export async function MarketplaceRatingSummary({ reviews, compact = false }: MarketplaceReviewsProps & { compact?: boolean }) {
  const sellerRating = (await reviews)?.sellerRating;
  if (!sellerRating) return null;

  return (
    <div className={compact ? undefined : "mt-2"}>
      <a
        href={`${compact ? "/about" : ""}#${ratingsSectionId}`}
        className={compact ? "inline-flex min-h-8 max-w-full items-center gap-2 text-sm font-medium text-zinc-300 underline-offset-4 hover:text-white hover:underline" : "editorial-link max-w-full"}
      >
        <Star size={16} fill="currentColor" className="shrink-0 text-[var(--store-accent)]" aria-hidden="true" />
        <span>
          {starValue.format(sellerRating.value)}{compact ? "/5 on Facebook Marketplace" : " out of 5 on Facebook Marketplace"}
          {!!sellerRating.count && (
            <span className="font-normal text-zinc-300">
              {" · "}{ratingCount.format(sellerRating.count)} {sellerRating.count === 1 ? "rating" : "ratings"}
            </span>
          )}
        </span>
      </a>
    </div>
  );
}

export default async function MarketplaceReviews({ reviews }: MarketplaceReviewsProps) {
  const snapshot = await reviews;
  if (!snapshot || (!snapshot.ratings.length && !snapshot.sellerRating)) return null;

  const { sellerRating } = snapshot;
  const sortedRatings = [...snapshot.ratings].sort(
    (first, second) => ratingTimestamp(second.createdAt) - ratingTimestamp(first.createdAt),
  );
  const firstRatings = sortedRatings.slice(0, initialRatingCount);
  const moreRatings = sortedRatings.slice(initialRatingCount);

  return (
    <section
      id={ratingsSectionId}
      tabIndex={-1}
      className="editorial-shell about-shell scroll-mt-8 py-12 sm:py-16"
      aria-labelledby="marketplace-reviews-title"
    >
      <h2 id="marketplace-reviews-title" className="editorial-heading text-center">
        Facebook Marketplace ratings
      </h2>
      {sellerRating && (
        <p className="mt-5 flex flex-col items-center gap-2 text-center text-sm text-zinc-300 sm:text-base">
          <span className="flex flex-wrap items-baseline justify-center gap-x-2">
            <Star size={26} fill="currentColor" className="self-center text-[var(--store-accent)]" aria-hidden="true" />
            <strong className="text-4xl leading-none tracking-tight text-zinc-100 sm:text-5xl">
              {starValue.format(sellerRating.value)}
            </strong>
            <span>out of 5</span>
          </span>
          {!!sellerRating.count && (
            <span>From {ratingCount.format(sellerRating.count)} seller {sellerRating.count === 1 ? "rating" : "ratings"}</span>
          )}
        </p>
      )}
      {firstRatings.length > 0 && (
        <div className="mt-8">
          <RatingGrid ratings={firstRatings} />
          {moreRatings.length > 0 && (
            <details className="group mt-3 text-center">
              <summary className="editorial-link cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                <span className="group-open:hidden">Show more ratings</span>
                <span className="hidden group-open:inline">Show fewer ratings</span>
                <ChevronDown size={17} className="group-open:rotate-180" aria-hidden="true" />
              </summary>
              <div className="mt-3 text-left">
                <RatingGrid ratings={moreRatings} />
              </div>
            </details>
          )}
        </div>
      )}
      {snapshot.profileUrl && (
        <div className="mt-6 text-center">
          <a href={snapshot.profileUrl} className="editorial-link">
            View seller profile on Facebook Marketplace <ArrowUpRight size={17} className="shrink-0" aria-hidden="true" />
          </a>
        </div>
      )}
    </section>
  );
}
