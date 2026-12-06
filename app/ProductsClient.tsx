// app/products/ProductsClient.tsx
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@sanity/client";
import imageUrlBuilder from "@sanity/image-url";
import { ArrowDown, SlidersHorizontal } from "lucide-react";
import Image from "next/image";
import collectionPhoto from "@/images/About_us_Collection.jpeg";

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
const shoeStatusDefault: (string | number)[] = [];
const categoryStatusDefault: (string | number)[] = ["Available"];

function urlFor(source: any) {
    return builder.image(source);
}

export default function ProductsClient({ products }: { products: Product[] }) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const searchTerm = (searchParams.get("q") ?? "").trim();
    const isShoeCatalog = pathname === "/";
    const showHero = isShoeCatalog && !searchTerm;
    const catalogTitle = pathname === "/clothing" ? "Clothing" : pathname === "/accessories" ? "Accessories" : "Sneakers";
    const defaultStatuses = isShoeCatalog ? shoeStatusDefault : categoryStatusDefault;
    const statusOptions = useMemo(() => ["Available", "Sold"], []);
    const [statuses, setStatuses] = useState(defaultStatuses);
    const hasStatusFilter = isShoeCatalog
        ? statuses.length === 1
        : !(statuses.length === 1 && statuses[0] === "Available");

    function applyStatuses(next: (string | number)[]) {
        setStatuses(next.length ? next : defaultStatuses);
    }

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
        () => uniqSorted(scopedProducts.map((p) => String(p.size))),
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


            // An empty status selection includes both available and sold items.
            if (statuses.length) {
                const isSold = !!p.sold;
                const isAvailable = !isSold;

                const wantAvailable = statuses.includes("Available");
                const wantSold = statuses.includes("Sold");

                if (!wantAvailable && isAvailable) return false;
                if (!wantSold && isSold) return false;
            }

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
            if (isShoeCatalog && sort === "Newest" && !!a.sold !== !!b.sold) {
                return Number(!!a.sold) - Number(!!b.sold);
            }

            if (sort === "PriceLow") return (a.price ?? Infinity) - (b.price ?? Infinity);
            if (sort === "PriceHigh") return (b.price ?? -Infinity) - (a.price ?? -Infinity);

            const at = a._createdAt ? new Date(a._createdAt).getTime() : 0;
            const bt = b._createdAt ? new Date(b._createdAt).getTime() : 0;

            if (sort === "Oldest") return at - bt;
            return bt - at;
        });

        return list;

    }, [scopedProducts, brands, conditions, sizes, statuses, minPrice, maxPrice, sort, searchTerm, typeFilter, isShoeCatalog]);

    const hasAnyFilters =
        hasStatusFilter ||
        brands.length ||
        conditions.length ||
        sizes.length ||
        minPrice.trim() ||
        maxPrice.trim();


    function clearAll() {
        setStatuses(defaultStatuses);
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

    const [mStatuses, setMStatuses] = useState(defaultStatuses);
    const [secStatus, setSecStatus] = useState(false);

    function openMobileDrawer(trigger: HTMLButtonElement) {
        setMBrands(brands);
        setMConditions(conditions);
        setMSizes(sizes);
        setMMinPrice(minPrice);
        setMMaxPrice(maxPrice);
        setMSort(sort);
        setMStatuses(statuses);
        setSecStatus(false);
        setSecBrand(false);
        setSecCond(false);
        setSecSize(false);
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
        applyStatuses(mStatuses);
        closeMobileDrawerDiscard();
    }

    function clearMobileDraft() {
        setMBrands([]);
        setMConditions([]);
        setMSizes([]);
        setMMinPrice("");
        setMMaxPrice("");
        setMSort("Newest");
        setMStatuses(defaultStatuses);
    }

    const mobileAppliedCount = useMemo(() => {
        let count = 0;
        if (hasStatusFilter) count += 1;

        count += brands.length;
        count += conditions.length;
        count += sizes.length;
        if (minPrice.trim() || maxPrice.trim()) count += 1;
        return count;
    }, [brands, conditions, sizes, hasStatusFilter, minPrice, maxPrice]);

    return (
        <div className="store-catalog bg-[#0b0b0b] text-zinc-50">
            <div className="mx-auto w-full max-w-7xl px-4 pb-16 pt-5 sm:px-6 sm:pb-24 sm:pt-8 lg:px-8">
                {showHero && (
                    <section aria-labelledby="sneaker-hero-title" className="store-enter relative isolate overflow-hidden rounded-2xl border border-white/10 bg-[#151712] sm:rounded-3xl">
                        <div className="absolute inset-0 -z-10 md:left-[35%]">
                            <Image
                                src={collectionPhoto}
                                alt=""
                                fill
                                preload
                                sizes="(min-width: 1280px) 790px, (min-width: 768px) 65vw, 100vw"
                                className="object-cover object-[65%_44%]"
                            />
                            <div className="absolute inset-0 bg-gradient-to-r from-[#151712] via-[#151712]/85 to-[#151712]/25 md:via-[#151712]/50 md:to-transparent" />
                        </div>
                        <div className="max-w-xl px-5 py-9 sm:px-10 sm:py-12 lg:px-12 lg:py-14">
                            <h1 id="sneaker-hero-title" className="text-[clamp(2.5rem,6vw,5.5rem)] font-black leading-[0.95] tracking-[-0.065em]">
                                Find your <span className="block">next pair.</span>
                            </h1>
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
                                className="group mt-6 inline-flex min-h-11 items-center gap-2.5 rounded-full bg-[var(--store-accent)] px-4 py-2.5 text-sm font-bold text-[#151712] transition-[background-color,scale] duration-200 hover:bg-white motion-safe:active:scale-[0.96] sm:mt-8 sm:px-5"
                            >
                                Browse sneakers
                                <ArrowDown
                                    size={17}
                                    aria-hidden="true"
                                    className="motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:translate-y-0.5 motion-safe:group-focus-visible:translate-y-0.5 motion-safe:group-active:translate-y-1"
                                />
                            </a>
                        </div>
                    </section>
                )}

                <section id="catalog" tabIndex={-1} className={showHero ? "mt-8 scroll-mt-5 sm:mt-12" : "scroll-mt-5"} aria-labelledby="catalog-title">
                    <div className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-3 sm:mb-5">
                        <div className="min-w-0">
                            {showHero ? (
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
                        <button
                            type="button"
                            onClick={(event) => openMobileDrawer(event.currentTarget)}
                            aria-haspopup="dialog"
                            aria-controls="store-mobile-filters"
                            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-white/15 px-4 text-sm font-semibold transition-colors hover:bg-white/10 md:hidden"
                        >
                            <SlidersHorizontal size={17} aria-hidden="true" />
                            Filters{mobileAppliedCount ? ` (${mobileAppliedCount})` : ""}
                        </button>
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
                        statusOptions={statusOptions}
                        statuses={statuses}
                        setStatuses={applyStatuses}
                        hasStatusFilter={hasStatusFilter}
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
                                    text={String(s)}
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

                            {hasStatusFilter &&
                                statuses.map((s) => (
                                    <Chip
                                        key={`status-${String(s)}`}
                                        text={`Status: ${String(s)}`}
                                        onRemove={() => {
                                            applyStatuses(statuses.filter((x) => x !== s));
                                        }}
                                    />
                                ))}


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
                            <h2 className="text-lg font-semibold">No items found</h2>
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
                statusOptions={statusOptions}
                mStatuses={mStatuses}
                setMStatuses={(next) => setMStatuses(next.length ? next : defaultStatuses)}
                secStatus={secStatus}
                setSecStatus={setSecStatus}
            />
        </div>
    );
}
