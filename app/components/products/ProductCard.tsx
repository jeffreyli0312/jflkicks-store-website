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
                            unoptimized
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
                    {product.condition && <p className="break-words text-xs text-zinc-400 sm:text-sm">{product.condition}</p>}
                    {(product.price != null || hasSize) && (
                        <div className="mt-auto flex flex-wrap items-baseline gap-x-2 gap-y-1 pt-1">
                            {product.price != null && <p className="text-sm font-bold tabular-nums text-zinc-50 sm:text-base">{formatProductPrice(product.price)}</p>}
                            {hasSize && <p className="break-words text-xs font-medium text-zinc-300 sm:text-sm">Size {product.size}</p>}
                        </div>
                    )}
                </div>
            </Link>
        </li>
    );
}
