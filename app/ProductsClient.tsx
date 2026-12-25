// app/products/ProductsClient.tsx
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@sanity/client";
import imageUrlBuilder from "@sanity/image-url";
import { ArrowDown, SlidersHorizontal } from "lucide-react";
import Image from "next/image";
import collectionPhoto from "@/images/About_us_Collection.jpeg";
import chainPhoto from "@/images/chain.jpg";

import type { Product } from "../app/lib/products/types";
import { uniqSorted } from "../app/lib/products/filterUtils";

import Chip from "../app/components/products/Chip";
import ProductCard from "../app/components/products/ProductCard";
import FiltersDesktop from "../app/components/products/FiltersDesktop";
import FiltersMobileDrawer from "../app/components/products/FiltersMobileDrawer";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

const sanity = createClient({
    projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET!,
    apiVersion: "2024-01-01",
    useCdn: true,
});

const builder = imageUrlBuilder(sanity);
const inventoryViews = ["Available", "Sold"] as const;
const catalogHeroes = {
    "/": {
        image: collectionPhoto,
        imageClass: "object-cover object-[60%_47%] md:object-[center_45%]",
        panelClass: "w-[62%] sm:w-[49%] md:w-[42%]",
        sizes: "(min-width: 1280px) 510px, (min-width: 768px) 42vw, 62vw",
        firstLine: "Find your",
        secondLine: "next pair.",
        description: "Sneaker resale in the GTA. Local pickup and tracked shipping.",
        action: "Browse sneakers",
    },
    "/accessories": {
        image: chainPhoto,
        imageClass: "object-cover object-[center_44%]",
        panelClass: "aspect-[4/3] h-full w-auto max-w-[62%]",
        sizes: "(min-width: 1280px) 490px, (min-width: 640px) 44vw, 62vw",
        firstLine: "Finish",
        secondLine: "the fit.",
        description: null,
        action: "Browse accessories",
    },
};

function urlFor(source: any) {
    return builder.image(source);
}

export default function ProductsClient({ products }: { products: Product[] }) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const searchTerm = (searchParams.get("q") ?? "").trim();
    const hero = !searchTerm && (pathname === "/" || pathname === "/accessories") ? catalogHeroes[pathname] : null;
    const catalogTitle = pathname === "/clothing" ? "Clothing" : pathname === "/accessories" ? "Accessories" : "Sneakers";
    const [inventoryView, setInventoryView] = useState<(typeof inventoryViews)[number]>("Available");

    // ✅ Determine which types this page should show by default
    const pageTypes = useMemo(() => {
        if (pathname === "/") return ["product"];
        if (pathname.startsWith("/clothing")) return ["clothing"];
        if (pathname.startsWith("/accessories")) return ["accessories"];

        // fallback (safe)
        return ["product"];
    }, [pathname]);

    // ✅ If searching, allow ALL types. Otherwise, only show this page’s type(s).
    const scopedProducts = useMemo(() => {
        if (searchTerm) return products;
        return products.filter((p) => pageTypes.includes(p._type));
    }, [products, pageTypes, searchTerm]);

    // ✅ Type filter for search results only (All by default)
    const typeOptions = useMemo(
        () => [
            { label: "All", value: "all" as const },
            { label: "Sneakers", value: "product" as const },
            { label: "Clothing", value: "clothing" as const },
            { label: "Accessories", value: "accessories" as const },
        ],
        []
    );

    const [typeFilter, setTypeFilter] = useState<"all" | "product" | "clothing" | "accessories">("all");

    // Optional: when user clears/changes search, reset to All
    useEffect(() => {
        if (!searchTerm) setTypeFilter("all");
    }, [searchTerm]);



    function clearSearchParam() {
        const next = new URLSearchParams(searchParams.toString());
        next.delete("q");
        const qs = next.toString();
        router.replace(qs ? `${pathname}?${qs}` : pathname);
    }

    const brandOptions = useMemo(
        () => uniqSorted(scopedProducts.map((p) => p.brand)),
        [scopedProducts]
    );

    const conditionOptions = useMemo(
        () => uniqSorted(scopedProducts.map((p) => p.condition)),
        [scopedProducts]
    );

    const sizeOptions = useMemo(
        () => uniqSorted(scopedProducts.map((p) => String(p.size ?? ""))),
        [scopedProducts]
    );


    // ------------------ APPLIED FILTERS ------------------
    const [brands, setBrands] = useState<(string | number)[]>([]);
    const [conditions, setConditions] = useState<(string | number)[]>([]);
    const [sizes, setSizes] = useState<(string | number)[]>([]);
    const [minPrice, setMinPrice] = useState<string>("");
    const [maxPrice, setMaxPrice] = useState<string>("");

    const [sort, setSort] = useState<
        "Newest" | "Oldest" | "PriceLow" | "PriceHigh"
    >("Newest");


    function normalize(s: string) {
        return s
            .toLowerCase()
            .replace(/['"]/g, "")
            .replace(/[^a-z0-9]+/g, " ")
            .trim();
    }

    function tokenize(q: string) {
        return normalize(q).split(" ").filter(Boolean);
    }

    // very small, safe fuzzy matcher (edit distance <= 1 for short words, <=2 for longer)
    function editDistance(a: string, b: string) {
        const m = a.length;
        const n = b.length;
        const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
        for (let i = 0; i <= m; i++) dp[i][0] = i;
        for (let j = 0; j <= n; j++) dp[0][j] = j;
        for (let i = 1; i <= m; i++) {
            for (let j = 1; j <= n; j++) {
                const cost = a[i - 1] === b[j - 1] ? 0 : 1;
                dp[i][j] = Math.min(
                    dp[i - 1][j] + 1,      // delete
                    dp[i][j - 1] + 1,      // insert
                    dp[i - 1][j - 1] + cost // replace
                );
            }
        }
        return dp[m][n];
    }

    function fuzzyIncludesToken(hayTokens: string[], token: string) {
        // exact match first
        if (hayTokens.includes(token)) return true;

        // avoid expensive fuzzy for tiny tokens
        if (token.length <= 2) return false;

        // threshold
        const maxDist = token.length <= 4 ? 1 : 2;

        for (const ht of hayTokens) {
            if (Math.abs(ht.length - token.length) > maxDist) continue;
            if (editDistance(ht, token) <= maxDist) return true;
        }
        return false;
    }

    function scoreProduct(p: Product, tokens: string[]) {
        const title = normalize(p.title ?? "");
        const brand = normalize(String(p.brand ?? ""));
        const condition = normalize(String(p.condition ?? ""));
        const size = normalize(String(p.size ?? ""));
        const combined = normalize([p.title, p.brand, p.condition, p.size].filter(Boolean).join(" "));

        const combinedTokens = combined.split(" ").filter(Boolean);

        let score = 0;

        // AND requirement: every token must match somewhere (exact or fuzzy)
        for (const t of tokens) {
            const ok =
                combined.includes(t) || fuzzyIncludesToken(combinedTokens, t);

            if (!ok) return { ok: false, score: 0 };
        }

        // scoring (relevance)
        for (const t of tokens) {
            // stronger signals
            if (title.includes(t)) score += 50;
            if (brand.includes(t)) score += 35;

            // bonuses
            if (title.startsWith(t)) score += 10;
            if (brand.startsWith(t)) score += 6;

            // weaker fields
            if (condition.includes(t)) score += 8;
            if (size.includes(t)) score += 6;

            // fuzzy bonus (only if not exact)
            if (!combined.includes(t) && fuzzyIncludesToken(combinedTokens, t)) score += 4;
        }

        return { ok: true, score };
    }


    const filteredAndSorted = useMemo(() => {
        const min = minPrice.trim() === "" ? null : Number(minPrice);
        const max = maxPrice.trim() === "" ? null : Number(maxPrice);

        const tokens = tokenize(searchTerm);

        // Filter first
        let list = scopedProducts.filter((p) => {

            // ✅ Type filter (only when searching)
            if (tokens.length && typeFilter !== "all") {
                if (p._type !== typeFilter) return false;
            }


            if (Boolean(p.sold) !== (inventoryView === "Sold")) return false;

            if (brands.length && !brands.includes(p.brand ?? "")) return false;
            if (conditions.length && !conditions.includes(p.condition ?? "")) return false;
            if (sizes.length && !sizes.includes(String(p.size ?? ""))) return false;

            const price = p.price ?? null;
            if (min !== null && (price === null || price < min)) return false;
            if (max !== null && (price === null || price > max)) return false;

            // search requirement
            if (tokens.length) {
                const res = scoreProduct(p, tokens);
                if (!res.ok) return false;
            }

            return true;
        });

        if (tokens.length) {
            list = [...list]
                .map((p) => ({ p, s: scoreProduct(p, tokens).score }))
                .sort((a, b) => {
                    // primary: relevance
                    if (b.s !== a.s) return b.s - a.s;

                    // tie-breaker: selected sort
                    if (sort === "PriceLow") return (a.p.price ?? Infinity) - (b.p.price ?? Infinity);
                    if (sort === "PriceHigh") return (b.p.price ?? -Infinity) - (a.p.price ?? -Infinity);

                    const at = a.p._createdAt ? new Date(a.p._createdAt).getTime() : 0;
                    const bt = b.p._createdAt ? new Date(b.p._createdAt).getTime() : 0;

                    if (sort === "Oldest") return at - bt;
                    return bt - at;
                })
                .map((x) => x.p);

            return list; // ✅ important: don't sort again below
        }

        // no search term -> normal sorting
        list = [...list].sort((a, b) => {
            if (sort === "PriceLow") return (a.price ?? Infinity) - (b.price ?? Infinity);
            if (sort === "PriceHigh") return (b.price ?? -Infinity) - (a.price ?? -Infinity);

            const at = a._createdAt ? new Date(a._createdAt).getTime() : 0;
            const bt = b._createdAt ? new Date(b._createdAt).getTime() : 0;

            if (sort === "Oldest") return at - bt;
            return bt - at;
        });

        return list;

    }, [scopedProducts, brands, conditions, sizes, inventoryView, minPrice, maxPrice, sort, searchTerm, typeFilter]);

    const hasAnyFilters =
        brands.length ||
        conditions.length ||
        sizes.length ||
        minPrice.trim() ||
        maxPrice.trim();


    function clearAll() {
        setBrands([]);
        setConditions([]);
        setSizes([]);
        setMinPrice("");
        setMaxPrice("");
        setTypeFilter("all");
    }

    // ------------------ MOBILE DRAWER (DRAFT) ------------------
    const mobileFiltersRef = useRef<HTMLDialogElement>(null);

    // Draft values (user edits these in drawer)
    const [mBrands, setMBrands] = useState<(string | number)[]>([]);
    const [mConditions, setMConditions] = useState<(string | number)[]>([]);
    const [mSizes, setMSizes] = useState<(string | number)[]>([]);
    const [mMinPrice, setMMinPrice] = useState("");
    const [mMaxPrice, setMMaxPrice] = useState("");
    const [mSort, setMSort] = useState<
        "Newest" | "Oldest" | "PriceLow" | "PriceHigh"
    >("Newest");

    // Drawer sections (start closed)
    const [secBrand, setSecBrand] = useState(false);
    const [secCond, setSecCond] = useState(false);
    const [secSize, setSecSize] = useState(false);
    const [secPrice, setSecPrice] = useState(false);
    const [secSort, setSecSort] = useState(false);

    function openMobileDrawer(trigger: HTMLButtonElement, openSize = false) {
        setMBrands(brands);
        setMConditions(conditions);
        setMSizes(sizes);
        setMMinPrice(minPrice);
        setMMaxPrice(maxPrice);
        setMSort(sort);
        setSecBrand(false);
        setSecCond(false);
        setSecSize(openSize);
        setSecPrice(false);
        setSecSort(false);
        trigger.focus({ preventScroll: true });
        mobileFiltersRef.current?.showModal();
    }

    function closeMobileDrawerDiscard() {
        mobileFiltersRef.current?.close();
    }

    function mobileApply() {
        setBrands(mBrands);
        setConditions(mConditions);
        setSizes(mSizes);
        setMinPrice(mMinPrice);
        setMaxPrice(mMaxPrice);
        setSort(mSort);
        closeMobileDrawerDiscard();
    }

    function clearMobileDraft() {
        setMBrands([]);
        setMConditions([]);
        setMSizes([]);
        setMMinPrice("");
        setMMaxPrice("");
        setMSort("Newest");
    }

    const mobileAppliedCount = useMemo(() => {
        let count = 0;

        count += brands.length;
        count += conditions.length;
        count += sizes.length;
        if (minPrice.trim() || maxPrice.trim()) count += 1;
        return count;
    }, [brands, conditions, sizes, minPrice, maxPrice]);

    return (
        <div className="store-catalog bg-[#0b0b0b] text-zinc-50">
            <div className="mx-auto w-full max-w-7xl px-4 pb-16 pt-5 sm:px-6 sm:pb-24 sm:pt-8 lg:px-8">
                {hero && (
                    <section aria-labelledby="catalog-hero-title" className="store-enter relative isolate overflow-hidden rounded-2xl border border-white/10 bg-[#151712] sm:rounded-3xl">
                        <div className={`absolute inset-y-0 right-0 -z-10 bg-[#151712] ${hero.panelClass}`}>
                            <Image
                                src={hero.image}
                                alt=""
                                fill
                                preload
                                quality={88}
                                sizes={hero.sizes}
                                className={hero.imageClass}
                            />
                            <div className="absolute inset-0 bg-gradient-to-r from-[#151712] via-[#151712]/45 to-transparent md:via-[#151712]/20" />
                        </div>
                        <div className={`max-w-xl px-5 sm:px-10 sm:py-12 lg:px-12 lg:py-14 ${hero.description ? "py-5" : "py-9"}`}>
                            <h1 id="catalog-hero-title" className="text-[clamp(2.25rem,7vw,5.5rem)] font-black leading-[0.95] tracking-[-0.065em]">
                                {hero.firstLine} <span className="block">{hero.secondLine}</span>
                            </h1>
                            {hero.description && (
                                <p className="mt-2.5 max-w-44 text-sm leading-snug text-zinc-200 sm:mt-4 sm:max-w-sm sm:text-base">
                                    {hero.description}
                                </p>
                            )}
                            <a
                                href="#catalog"
                                onClick={(event) => {
                                    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
                                    const catalog = document.getElementById("catalog");
                                    if (!catalog) return;

                                    event.preventDefault();
                                    if (window.location.hash !== "#catalog") window.history.pushState(null, "", "#catalog");
                                    catalog.focus({ preventScroll: true });
                                    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                                    catalog.scrollIntoView({ behavior: reduceMotion ? "instant" : "smooth" });
                                }}
                                className={`banner-jump-link group inline-flex min-h-11 items-center gap-2.5 rounded-full bg-[var(--store-accent)] px-4 py-2.5 text-sm font-bold text-[#151712] transition-[background-color,scale] duration-200 hover:bg-white motion-safe:active:scale-[0.96] sm:mt-8 sm:px-5 ${hero.description ? "mt-3.5" : "mt-6"}`}
                            >
                                {hero.action}
                                <ArrowDown
                                    size={17}
                                    aria-hidden="true"
                                    className="shrink-0 motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:translate-y-0.5 motion-safe:group-focus-visible:translate-y-0.5 motion-safe:group-active:translate-y-1"
                                />
                            </a>
                        </div>
                    </section>
                )}

                <section id="catalog" tabIndex={-1} className={`banner-jump-target scroll-mt-5 ${hero ? "mt-5 sm:mt-10" : ""}`} aria-labelledby="catalog-title">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 sm:mb-5">
                        <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 md:block">
                            {hero ? (
                                <h2 id="catalog-title" className="text-3xl font-bold tracking-tight sm:text-4xl">{catalogTitle}</h2>
                            ) : (
                                <h1 id="catalog-title" className="break-words text-3xl font-bold tracking-tight sm:text-4xl">
                                    {searchTerm ? `Results for “${searchTerm}”` : catalogTitle}
                                </h1>
                            )}
                            <p role="status" className="mt-1 text-sm tabular-nums text-zinc-400">
                                {filteredAndSorted.length} {filteredAndSorted.length === 1 ? "item" : "items"}
                            </p>
                        </div>
                        <div className="flex w-full flex-wrap items-center justify-between gap-2 md:w-auto">
                            <div role="group" aria-label="Inventory" className="inline-flex rounded-full border border-white/15 bg-white/5 p-0.5">
                                {inventoryViews.map((view) => (
                                    <button
                                        key={view}
                                        type="button"
                                        aria-pressed={inventoryView === view}
                                        onClick={() => setInventoryView(view)}
                                        className="min-h-10 rounded-full px-2.5 text-sm font-semibold text-zinc-300 transition-colors hover:text-white aria-pressed:bg-[var(--store-accent)] aria-pressed:text-black sm:px-4"
                                    >
                                        {view}
                                    </button>
                                ))}
                            </div>
                            <div className="flex gap-2 md:hidden">
                                {sizeOptions.length > 0 && (
                                    <button
                                        type="button"
                                        onClick={(event) => openMobileDrawer(event.currentTarget, true)}
                                        aria-haspopup="dialog"
                                        aria-controls="store-mobile-filters"
                                        className="min-h-11 rounded-full border border-white/15 px-2.5 text-sm font-semibold transition-colors hover:bg-white/10 sm:px-4"
                                    >
                                        Size
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={(event) => openMobileDrawer(event.currentTarget)}
                                    aria-haspopup="dialog"
                                    aria-controls="store-mobile-filters"
                                    className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/15 px-2.5 text-sm font-semibold transition-colors hover:bg-white/10 sm:px-4"
                                >
                                    <SlidersHorizontal size={16} aria-hidden="true" />
                                    Filters{mobileAppliedCount ? ` (${mobileAppliedCount})` : ""}
                                </button>
                            </div>
                        </div>
                    </div>

                    <FiltersDesktop
                        brandOptions={brandOptions}
                        conditionOptions={conditionOptions}
                        sizeOptions={sizeOptions}
                        brands={brands}
                        setBrands={setBrands}
                        conditions={conditions}
                        setConditions={setConditions}
                        sizes={sizes}
                        setSizes={setSizes}
                        minPrice={minPrice}
                        maxPrice={maxPrice}
                        setMinPrice={setMinPrice}
                        setMaxPrice={setMaxPrice}
                        sort={sort}
                        setSort={setSort}
                    />

                    {/* Applied filters chips */}
                    {hasAnyFilters && (
                        <div aria-label="Applied filters" className="mb-5 flex flex-wrap items-center gap-2 sm:gap-3">
                            {brands.map((b) => (
                                <Chip
                                    key={`brand-${String(b)}`}
                                    text={String(b)}
                                    onRemove={() => setBrands(brands.filter((x) => x !== b))}
                                />
                            ))}

                            {conditions.map((c) => (
                                <Chip
                                    key={`cond-${String(c)}`}
                                    text={String(c)}
                                    onRemove={() =>
                                        setConditions(conditions.filter((x) => x !== c))
                                    }
                                />
                            ))}

                            {sizes.map((s) => (
                                <Chip
                                    key={`size-${String(s)}`}
                                    text={`Size ${s}`}
                                    onRemove={() => setSizes(sizes.filter((x) => x !== s))}
                                />
                            ))}

                            {(minPrice.trim() || maxPrice.trim()) && (
                                <Chip
                                    text={`$${minPrice.trim() || "0"} – $${maxPrice.trim() || "∞"}`}
                                    onRemove={() => {
                                        setMinPrice("");
                                        setMaxPrice("");
                                    }}
                                />
                            )}

                            <button
                                type="button"
                                onClick={clearAll}
                                className="min-h-9 px-2 text-sm font-medium text-zinc-300 underline underline-offset-4 hover:text-white"
                            >
                                Clear all
                            </button>
                        </div>
                    )}

                    {searchTerm && (
                        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.035] p-3">
                            <div className="flex flex-wrap gap-2">
                                {typeOptions.map((opt) => {
                                    const active = typeFilter === opt.value;
                                    return (
                                        <button
                                            key={opt.value}
                                            type="button"
                                            aria-pressed={active}
                                            onClick={() => setTypeFilter(opt.value)}
                                            className={[
                                                "min-h-9 rounded-full border px-3 text-sm font-medium transition-colors",
                                                active
                                                    ? "border-transparent bg-[var(--store-accent)] text-black"
                                                    : "border-white/15 text-zinc-200 hover:bg-white/10",
                                            ].join(" ")}
                                        >
                                            {opt.label}
                                        </button>
                                    );
                                })}
                            </div>
                            <button type="button" onClick={clearSearchParam} className="min-h-9 px-2 text-sm font-medium text-zinc-300 underline underline-offset-4 hover:text-white">
                                Clear search
                            </button>
                        </div>
                    )}

                    {filteredAndSorted.length === 0 ? (
                        <div className="rounded-2xl border border-white/10 bg-white/[0.035] px-5 py-10 text-center">
                            <h2 className="text-lg font-semibold">{searchTerm || hasAnyFilters ? "No items found" : `No ${inventoryView.toLowerCase()} items`}</h2>
                            {(searchTerm || hasAnyFilters) && (
                                <p className="mt-2 text-sm text-zinc-400">
                                    {searchTerm ? "Try another search or adjust your filters." : "Adjust your filters to see more items."}
                                </p>
                            )}
                        </div>
                    ) : (
                        <ul className="store-grid grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
                            {filteredAndSorted.map((p) => {
                                const firstImage = p.images?.[0];
                                const imgUrl = firstImage
                                    ? urlFor(firstImage)
                                        .width(800)
                                        .fit("max")
                                        .quality(75)
                                        .auto("format")
                                        .url()
                                    : null;

                                return <ProductCard key={p._id} product={p} imageUrl={imgUrl} />;
                            })}
                        </ul>
                    )}
                </section>
            </div>

            <FiltersMobileDrawer
                dialogRef={mobileFiltersRef}
                closeMobileDrawerDiscard={closeMobileDrawerDiscard}
                mobileApply={mobileApply}
                clearMobileDraft={clearMobileDraft}
                brandOptions={brandOptions}
                conditionOptions={conditionOptions}
                sizeOptions={sizeOptions}
                mBrands={mBrands}
                setMBrands={setMBrands}
                mConditions={mConditions}
                setMConditions={setMConditions}
                mSizes={mSizes}
                setMSizes={setMSizes}
                mMinPrice={mMinPrice}
                setMMinPrice={setMMinPrice}
                mMaxPrice={mMaxPrice}
                setMMaxPrice={setMMaxPrice}
                mSort={mSort}
                setMSort={setMSort}
                secBrand={secBrand}
                setSecBrand={setSecBrand}
                secCond={secCond}
                setSecCond={setSecCond}
                secSize={secSize}
                setSecSize={setSecSize}
                secPrice={secPrice}
                setSecPrice={setSecPrice}
                secSort={secSort}
                setSecSort={setSecSort}
            />
        </div>
    );
}
