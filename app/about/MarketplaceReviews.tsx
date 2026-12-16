import { ArrowUpRight, Star } from "lucide-react";
import { getMarketplaceReviews } from "@/sanity/lib/marketplaceReviews";

export default async function MarketplaceReviews() {
  const snapshot = await getMarketplaceReviews();

  if (!snapshot?.ratings.length) return null;

  return (
    <section className="editorial-shell about-shell py-12 sm:py-16" aria-labelledby="marketplace-reviews-title">
      <h2 id="marketplace-reviews-title" className="editorial-heading text-center">
        Facebook Marketplace ratings
      </h2>
      <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {snapshot.ratings.map(({ _key, name, rating }) => (
          <li key={_key} className="rounded-xl border border-white/10 bg-[#171915] p-4">
            <p className="break-words font-medium text-zinc-100">{name}</p>
            <div className="mt-2 flex gap-1 text-[var(--store-accent)]" role="img" aria-label={`${rating} out of 5 stars`}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} size={17} fill={star <= rating ? "currentColor" : "none"} aria-hidden="true" />
              ))}
            </div>
          </li>
        ))}
      </ul>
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
