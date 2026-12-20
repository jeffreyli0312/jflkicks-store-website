import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import sneakerPhoto from "@/images/sneakers.png";
import founderPhoto from "@/images/About_us_Photo.jpg";
import { getMarketplaceReviews } from "@/sanity/lib/marketplaceReviews";
import ProcessStory from "./ProcessStory";
import MarketplaceReviews, { MarketplaceRatingSummary } from "./MarketplaceReviews";
import { desktopFrames, desktopWidth, mobileFrames, motionAllowed } from "./handoffMedia";

export const metadata: Metadata = {
  title: { absolute: "About Us | JFLKicks" },
  description: "Meet the sneaker enthusiast behind JFLKicks and see how we source, photograph, and hand off every pair.",
};

export default function AboutPage() {
  const reviews = getMarketplaceReviews();

  return (
    <div className="editorial-page pt-5 sm:pt-8">
      <link rel="preload" as="image" href={desktopFrames.sheets[0]} media={`${motionAllowed} and ${desktopWidth}`} />
      <link rel="preload" as="image" href={mobileFrames.sheets[0]} media={`${motionAllowed} and (width < 64rem)`} />
      <section className="about-hero relative isolate overflow-hidden rounded-2xl border border-white/10 sm:rounded-3xl" aria-labelledby="about-title">
        <div className="about-hero-photo">
          <Image
            src={sneakerPhoto}
            alt="Sneakers arranged on a stack of shoeboxes"
            fill
            preload
            quality={88}
            sizes="(min-width: 1280px) 575px, (min-width: 768px) 47vw, 75vw"
            className="object-cover object-[center_36%]"
          />
        </div>
        <div className="editorial-shell about-shell about-hero-layout">
          <div className="store-enter relative mx-auto max-w-xl py-5 text-center md:mx-0 md:text-left">
            <p className="editorial-kicker">About JFLKicks</p>
            <h1 id="about-title" className="editorial-title about-title mt-4">
              Built for the love of <span className="text-[var(--store-accent)]">sneakers.</span>
            </h1>
            <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-zinc-200 sm:text-lg md:mx-0">
              Handpicked pairs, real photos, and a clear look at what you’re buying.
            </p>
            <a href="#how-we-work" className="banner-jump-link editorial-link mt-4">
              See how we work <ArrowDown size={17} aria-hidden="true" />
            </a>
            <Suspense fallback={null}>
              <MarketplaceRatingSummary reviews={reviews} />
            </Suspense>
          </div>
        </div>
      </section>

      <section id="how-we-work" tabIndex={-1} className="banner-jump-target editorial-shell about-shell scroll-mt-8 py-16 sm:py-24 lg:py-28" aria-labelledby="process-title">
        <h2 id="process-title" className="editorial-heading text-center">How we work</h2>
        <ProcessStory />
      </section>

      <section className="border-y border-white/10 bg-[#171915]" aria-labelledby="founder-title">
        <div className="editorial-shell about-shell grid items-center gap-8 py-12 sm:py-16 md:grid-cols-2 lg:gap-16 lg:py-20">
          <div className="relative aspect-[1536/1409] overflow-hidden rounded-2xl bg-zinc-900">
            <Image
              src={founderPhoto}
              alt="The JFLKicks founder holding a sneaker at an event"
              fill
              quality={88}
              sizes="(min-width: 1280px) 590px, (min-width: 768px) 52vw, 92vw"
              className="object-contain"
            />
          </div>
          <div className="mx-auto max-w-lg text-center md:mx-0 md:text-left">
            <h2 id="founder-title" className="editorial-heading">Behind JFLKicks</h2>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-zinc-300 sm:text-lg">
              JFLKicks began as a personal sneaker project and grew into an independent storefront.
              We select authentic pairs, photograph the actual items, and document their condition
              so customers know what to expect before they buy.
            </p>
          </div>
        </div>
      </section>

      <Suspense fallback={null}>
        <MarketplaceReviews reviews={reviews} />
      </Suspense>

      <section className="editorial-shell py-16 text-center sm:py-24" aria-labelledby="about-shop-title">
        <h2 id="about-shop-title" className="editorial-heading">Find your next pair.</h2>
        <Link href="/#catalog" className="editorial-button mt-6">
          Shop sneakers <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
