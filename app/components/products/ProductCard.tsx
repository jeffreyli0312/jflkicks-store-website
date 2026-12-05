import { ArrowUpRight, ImageIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Product } from "../../lib/products/types";

const currency = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
});

export default function ProductCard({ product, imageUrl }: {
    product: Product;
    imageUrl: string | null;
}) {
    const base = product._type === "product" ? "/product" : `/${product._type}`;
    const details = [
        product.size != null && product.size !== "" ? `Size ${product.size}` : "",
        product.condition,
    ].filter(Boolean).join(" · ");

    return (
        <li className="min-w-0">
            <Link
                href={`${base}/${product.slug.current}`}
                className="group flex h-full flex-col overflow-hidden rounded-xl border border-white/10 bg-[#151515] transition-colors hover:border-white/25 hover:bg-[#1b1b1b] sm:rounded-2xl"
            >
                <div className="relative aspect-square overflow-hidden bg-[#202020]">
                    {imageUrl ? (
                        <Image
                            src={imageUrl}
                            alt=""
                            fill
                            sizes="(min-width: 1280px) 290px, (min-width: 768px) 33vw, 50vw"
                            className="object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out motion-safe:group-hover:scale-[1.035]"
                        />
                    ) : (
                        <div className="grid h-full place-items-center text-zinc-500">
                            <ImageIcon size={28} strokeWidth={1.5} aria-label="No product photo" />
                        </div>
                    )}
                    {product.sold && (
                        <span className="absolute left-2 top-2 rounded-full border border-white/20 bg-black/85 px-2.5 py-1 text-[0.6875rem] font-bold uppercase tracking-wide text-white sm:left-3 sm:top-3">
                            Sold
                        </span>
                    )}
                </div>

                <div className="flex flex-1 flex-col gap-2 px-3 py-3.5 sm:px-4 sm:py-4">
                    {product.brand && <p className="text-[0.6875rem] font-semibold uppercase tracking-wider text-zinc-400">{product.brand}</p>}
                    <h3 className="break-words text-sm font-semibold leading-snug text-zinc-50 sm:text-base">{product.title}</h3>
                    {details && <p className="break-words text-xs text-zinc-400 sm:text-sm">{details}</p>}
                    <div className="mt-auto flex min-h-5 items-center justify-between gap-2 pt-1">
                        {product.price != null && <p className="text-sm font-bold tabular-nums text-zinc-50 sm:text-base">{currency.format(product.price)}</p>}
                        <ArrowUpRight size={16} aria-hidden="true" className="ml-auto shrink-0 text-zinc-400 transition-colors group-hover:text-[var(--store-accent)] group-focus-visible:text-[var(--store-accent)]" />
                    </div>
                </div>
            </Link>
        </li>
    );
}
