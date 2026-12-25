import Link from "next/link";
import { Suspense } from "react";
import { Instagram } from "lucide-react";
import { MarketplaceRatingSummary } from "@/app/about/MarketplaceReviews";
import { getMarketplaceReviews } from "@/sanity/lib/marketplaceReviews";

export default function ProductPurchase({ sold, sneakers = false }: { sold?: boolean; sneakers?: boolean }) {
    const inquiryLabel = sneakers ? "Ask us about this pair" : "Ask about this item";

    return (
        <div>
            {sold ? (
                <p className="rounded-full border border-[var(--studio-line)] px-5 py-3 text-center font-semibold text-[var(--studio-muted)]">Sold</p>
            ) : (
                <>
                    <a
                        href="https://instagram.com/jflkicks"
                        aria-label={`${inquiryLabel} on Instagram`}
                        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--store-accent)] px-5 py-3 text-sm font-bold text-[#171915] transition-colors hover:bg-white motion-safe:active:scale-[0.98]"
                    >
                        <Instagram size={18} aria-hidden="true" />
                        {inquiryLabel}
                    </a>
                    <p className="mt-2.5 text-center text-sm text-zinc-300">GTA pickup · Tracked shipping</p>
                </>
            )}
            <div className="mt-4 space-y-1 border-t border-[var(--studio-line)] pt-3">
                {!sold && (
                    <Suspense fallback={null}>
                        <MarketplaceRatingSummary reviews={getMarketplaceReviews()} compact />
                    </Suspense>
                )}
                <Link href="/about#how-we-work" className="inline-flex min-h-8 items-center text-sm font-medium text-zinc-300 underline decoration-white/30 underline-offset-4 hover:text-white">
                    How we check authenticity
                </Link>
            </div>
        </div>
    );
}
