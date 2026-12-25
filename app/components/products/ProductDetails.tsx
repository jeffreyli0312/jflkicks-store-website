import type { ComponentProps } from "react";
import Link from "next/link";
import ProductCarousel from "@/app/product/[slug]/ProductCarousel";
import { formatProductPrice } from "@/app/lib/products/price";
import ProductPurchase from "./ProductPurchase";

type Listing = {
    title: string;
    price?: number;
    size?: string | number;
    condition?: string;
    description?: string;
    sold?: boolean;
    images?: ComponentProps<typeof ProductCarousel>["images"];
};

const catalogs = {
    sneakers: { href: "/#catalog", label: "Sneakers" },
    clothing: { href: "/clothing#catalog", label: "Clothing" },
    accessories: { href: "/accessories#catalog", label: "Accessories" },
};

export default function ProductDetails({ listing, category }: { listing: Listing; category: keyof typeof catalogs }) {
    const { title, price, size, condition, sold, images } = listing;
    const description = listing.description?.trim();
    const hasPhotos = Array.isArray(images) && images.length > 0;
    const hasSize = size != null && size !== "";
    const catalog = catalogs[category];

    return (
        <article className="studio-page studio-detail min-h-[70svh]">
            <div className="mx-auto max-w-6xl px-4 pb-14 pt-3 sm:px-6 sm:pb-24 sm:pt-5 lg:px-10">
                <Link href={catalog.href} className="mb-2 inline-flex min-h-11 items-center text-sm font-medium text-[var(--studio-muted)] underline underline-offset-4 hover:text-[var(--studio-ink)] sm:mb-4">
                    {catalog.label}
                </Link>
                <div className={hasPhotos ? "grid items-start gap-4 sm:gap-8 md:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] lg:gap-10 xl:gap-14" : "max-w-xl"}>
                    {hasPhotos && <ProductCarousel images={images} title={title} />}
                    <div className="min-w-0 lg:sticky lg:top-8 lg:pt-4">
                        <h1 className="break-words text-[clamp(1.85rem,5vw,3.5rem)] font-semibold leading-[1.04] tracking-[-0.055em]">{title}</h1>
                        {typeof price === "number" && (
                            <p className="mt-2.5 text-xl font-semibold tabular-nums sm:mt-4 sm:text-2xl">{formatProductPrice(price)}</p>
                        )}
                        {(hasSize || condition || description) && (
                            <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 border-y border-[var(--studio-line)] py-3 sm:mt-6 sm:py-4">
                                {hasSize && (
                                    <div>
                                        <dt className="text-xs font-medium text-[var(--studio-muted)]">Size</dt>
                                        <dd className="mt-0.5 text-sm font-semibold sm:text-base">{size}</dd>
                                    </div>
                                )}
                                {condition && (
                                    <div>
                                        <dt className="text-xs font-medium text-[var(--studio-muted)]">Condition</dt>
                                        <dd className="mt-0.5 text-sm font-semibold sm:text-base">{condition}</dd>
                                    </div>
                                )}
                                {description && (
                                    <div className="min-w-0 flex-[1_1_10rem]">
                                        <dt className="text-xs font-medium text-[var(--studio-muted)]">Description</dt>
                                        <dd className="mt-0.5 whitespace-pre-line break-words text-sm sm:text-base">{description}</dd>
                                    </div>
                                )}
                            </dl>
                        )}
                        <div className="mt-4 sm:mt-6">
                            <ProductPurchase sold={sold} sneakers={category === "sneakers"} />
                        </div>
                    </div>
                </div>
            </div>
        </article>
    );
}
