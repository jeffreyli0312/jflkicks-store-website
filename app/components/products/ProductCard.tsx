import { ImageIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { formatProductPrice } from "../../lib/products/price";
import type { Product } from "../../lib/products/types";

export default function ProductCard({ product, imageUrl }: {
    product: Product;
    imageUrl: string | null;
}) {
    const base = product._type === "product" ? "/product" : `/${product._type}`;
    const hasSize = product.size != null && product.size !== "";
    const id = `listing-${product._id}`;

    return (
        <li id={id} className="min-w-0">
            <Link
                href={`${base}/${product.slug.current}`}
                onNavigate={() => {
                    const card = document.getElementById(id);
                    if (!card) return;
                    window.history.replaceState({
                        ...window.history.state,
                        catalogPosition: {
                            url: window.location.href,
                            id,
                            offset: card.getBoundingClientRect().top,
                            scrollY: window.scrollY,
                        },
                    }, "");
                }}
                className="group flex h-full flex-col overflow-hidden rounded-xl border border-white/10 bg-[var(--studio-surface)] transition-colors hover:border-white/25 hover:bg-[#1b1b1b] sm:rounded-2xl"
            >
                <div className="relative aspect-square overflow-hidden bg-[var(--studio-image)]">
                    {imageUrl ? (
                        <Image
                            src={imageUrl}
                            alt=""
                            fill
                            unoptimized
                            className="object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out motion-safe:group-hover:scale-[1.035]"
                        />
                    ) : (
                        <div className="grid h-full place-items-center text-[var(--studio-muted)]">
                            <ImageIcon size={28} strokeWidth={1.5} aria-label="No product photo" />
                        </div>
                    )}
                    {product.sold && (
                        <span className="absolute left-2 top-2 rounded-full border border-white/20 bg-black/85 px-2.5 py-1 text-[0.6875rem] font-bold uppercase tracking-wide text-white sm:left-3 sm:top-3">
                            Sold
                        </span>
                    )}
                </div>

                <div className="flex flex-1 flex-col gap-1 px-3 py-3 sm:px-4 sm:py-4">
                    {product.brand && <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[var(--studio-muted)]">{product.brand}</p>}
                    <h3 className="break-words text-sm font-semibold leading-snug sm:text-base">{product.title}</h3>
                    {product.condition && <p className="break-words text-xs text-[var(--studio-muted)] sm:text-sm">{product.condition}</p>}
                    {(product.price != null || hasSize) && (
                        <div className="mt-auto flex flex-wrap items-baseline gap-x-3 gap-y-1 pt-1">
                            {product.price != null && <p className="text-sm font-semibold tabular-nums sm:text-base">{formatProductPrice(product.price)}</p>}
                            {hasSize && <p className="break-words text-xs font-medium text-[var(--studio-muted)] sm:text-sm">Size {product.size}</p>}
                        </div>
                    )}
                </div>
            </Link>
        </li>
    );
}
