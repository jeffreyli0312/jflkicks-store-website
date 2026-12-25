// app/products/ProductsClient.tsx
"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, Search, SlidersHorizontal } from "lucide-react";
import Image from "next/image";
import collectionPhoto from "@/images/About_us_Collection.jpeg";
import chainPhoto from "@/images/chain.jpg";
import { urlFor } from "@/sanity/lib/image";

import type { Product } from "../app/lib/products/types";
import { uniqSorted } from "../app/lib/products/filterUtils";

import Chip from "../app/components/products/Chip";
import ProductCard from "../app/components/products/ProductCard";
import FiltersDesktop from "../app/components/products/FiltersDesktop";
import FiltersMobileDrawer from "../app/components/products/FiltersMobileDrawer";

import { usePathname, useSearchParams } from "next/navigation";

const inventoryViews = ["Available", "Sold"] as const;
const sortOptions = ["Newest", "Oldest", "PriceLow", "PriceHigh"] as const;
const typeOptions = [
    { label: "All", value: "all" },
    { label: "Sneakers", value: "product" },
    { label: "Clothing", value: "clothing" },
    { label: "Accessories", value: "accessories" },
] as const;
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

function updateCatalogParams(changes: Record<string, string | (string | number)[]>, action: "replaceState" | "pushState" = "replaceState") {
    const url = new URL(window.location.href);
    const previous = url.href;
    for (const [key, value] of Object.entries(changes)) {
        url.searchParams.delete(key);
        if (typeof value === "string") {
            if (value) url.searchParams.set(key, value);
        } else {
            for (const option of value) url.searchParams.append(key, String(option));
        }
    }
    if (url.href !== previous) window.history[action](null, "", url);
}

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


export default function ProductsClient({ products }: { products: Product[] }) {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const paramsKey = searchParams.toString();
    const searchTerm = (searchParams.get("q") ?? "").trim();
    const hero = !searchTerm && (pathname === "/" || pathname === "/accessories") ? catalogHeroes[pathname] : null;
    const catalogTitle = pathname === "/clothing" ? "Clothing" : pathname === "/accessories" ? "Accessories" : "Sneakers";
    const inventoryView = searchParams.get("view") === "sold" ? "Sold" : "Available";

    const { brands, conditions, sizes, minPrice, maxPrice, sort, typeFilter } = useMemo(() => {
        const params = new URLSearchParams(paramsKey);
        return {
            brands: params.getAll("brand"),
            conditions: params.getAll("condition"),
            sizes: params.getAll("size"),
            minPrice: params.get("min") ?? "",
            maxPrice: params.get("max") ?? "",
            sort: sortOptions.find((option) => option === params.get("sort")) ?? "Newest",
            typeFilter: typeOptions.find((option) => option.value === params.get("category"))?.value ?? "all",
        };
    }, [paramsKey]);

    useLayoutEffect(() => {
        const position = window.history.state?.catalogPosition;
        if (!position || position.url !== window.location.href) return;
        const card = document.getElementById(position.id);
        window.scrollTo({
            top: card ? window.scrollY + card.getBoundingClientRect().top - position.offset : position.scrollY,
            behavior: "instant",
        });
    }, [pathname]);

    function search(query: string) {
        updateCatalogParams({ q: query.trim(), category: "" }, "pushState");
        window.scrollTo({ top: 0, behavior: "instant" });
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
        updateCatalogParams({ brand: [], condition: [], size: [], min: "", max: "", category: "" });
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
        updateCatalogParams({ brand: mBrands, condition: mConditions, size: mSizes, min: mMinPrice, max: mMaxPrice, sort: mSort === "Newest" ? "" : mSort });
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
        <div className="studio-page store-catalog">
            <div className="mx-auto w-full max-w-[90rem] px-4 pb-16 pt-5 sm:px-6 sm:pb-24 sm:pt-8 lg:px-10">
                {hero && (
                    <section aria-labelledby="catalog-hero-title" className="store-enter relative isolate overflow-hidden rounded-xl bg-[#151712] text-white sm:rounded-2xl">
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
                    <div className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-3 sm:mb-5">
                        <div className="flex min-w-0 flex-wrap items-baseline gap-x-3">
                            {hero ? (
                                <h2 id="catalog-title" className="text-3xl font-semibold tracking-[-0.055em] sm:text-5xl">{catalogTitle}</h2>
                            ) : (
                                <h1 id="catalog-title" className="break-words text-3xl font-semibold tracking-[-0.055em] sm:text-5xl">
                                    {searchTerm ? `Results for “${searchTerm}”` : catalogTitle}
                                </h1>
                            )}
                            <p role="status" className="text-sm tabular-nums text-[var(--studio-muted)]">
                                {filteredAndSorted.length} {filteredAndSorted.length === 1 ? "item" : "items"}
                            </p>
                        </div>
                        <div role="group" aria-label="Inventory" className="inline-flex rounded-full border border-[var(--studio-line)] p-0.5">
                            {inventoryViews.map((view) => (
                                <button
                                    key={view}
                                    type="button"
                                    aria-pressed={inventoryView === view}
                                    onClick={() => updateCatalogParams({ view: view === "Sold" ? "sold" : "" })}
                                    className="min-h-9 rounded-full px-3 text-sm font-semibold text-zinc-300 transition-colors hover:text-white aria-pressed:bg-[var(--store-accent)] aria-pressed:text-black sm:px-4"
                                >
                                    {view}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="studio-toolbar sticky top-0 z-20 -mx-4 mb-4 flex items-center gap-2 border-y border-[var(--studio-line)] px-4 py-2 sm:mx-0 sm:px-0 lg:gap-6">
                        <form
                            role="search"
                            aria-label="Catalog search"
                            className="flex min-w-0 flex-1 items-center rounded-full border border-[var(--studio-line)] bg-[var(--studio-surface)] focus-within:border-[var(--store-accent)] lg:max-w-xs"
                            onSubmit={(event) => {
                                event.preventDefault();
                                search(String(new FormData(event.currentTarget).get("q") ?? ""));
                            }}
                        >
                            <button type="submit" aria-label="Submit catalog search" className="grid size-11 shrink-0 place-items-center rounded-full">
                                <Search size={17} aria-hidden="true" />
                            </button>
                            <input
                                key={searchTerm}
                                name="q"
                                type="search"
                                defaultValue={searchTerm}
                                placeholder="Search"
                                aria-label="Search by name, brand, or size"
                                className="min-h-11 w-full min-w-0 rounded-r-full pr-3 text-base placeholder:text-[var(--studio-muted)] focus-visible:outline-none"
                            />
                        </form>
                        <div className="flex shrink-0 gap-2 lg:hidden">
                            {sizeOptions.length > 0 && (
                                <button
                                    type="button"
                                    onClick={(event) => openMobileDrawer(event.currentTarget, true)}
                                    aria-haspopup="dialog"
                                    aria-controls="store-mobile-filters"
                                    className="studio-filter-button min-h-11 px-3 text-sm font-semibold sm:px-4"
                                >
                                    Size{sizes.length ? ` (${sizes.length})` : ""}
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={(event) => openMobileDrawer(event.currentTarget)}
                                aria-haspopup="dialog"
                                aria-controls="store-mobile-filters"
                                className="studio-filter-button inline-flex min-h-11 items-center gap-1.5 px-3 text-sm font-semibold sm:px-4"
                            >
                                <SlidersHorizontal size={16} aria-hidden="true" />
                                Filters{mobileAppliedCount ? ` (${mobileAppliedCount})` : ""}
                            </button>
                        </div>
                        <FiltersDesktop
                            brandOptions={brandOptions}
                            conditionOptions={conditionOptions}
                            sizeOptions={sizeOptions}
                            brands={brands}
                            setBrands={(brand) => updateCatalogParams({ brand })}
                            conditions={conditions}
                            setConditions={(condition) => updateCatalogParams({ condition })}
                            sizes={sizes}
                            setSizes={(size) => updateCatalogParams({ size })}
                            minPrice={minPrice}
                            maxPrice={maxPrice}
                            setPriceRange={(min, max) => updateCatalogParams({ min, max })}
                            sort={sort}
                            setSort={(sort) => updateCatalogParams({ sort: sort === "Newest" ? "" : sort })}
                        />
                    </div>

                    {/* Applied filters chips */}
                    {hasAnyFilters && (
                        <div aria-label="Applied filters" className="mb-5 flex flex-wrap items-center gap-2 sm:gap-3">
                            {brands.map((b) => (
                                <Chip
                                    key={`brand-${String(b)}`}
                                    text={String(b)}
                                    onRemove={() => updateCatalogParams({ brand: brands.filter((x) => x !== b) })}
                                />
                            ))}

                            {conditions.map((c) => (
                                <Chip
                                    key={`cond-${String(c)}`}
                                    text={String(c)}
                                    onRemove={() =>
                                        updateCatalogParams({ condition: conditions.filter((x) => x !== c) })
                                    }
                                />
                            ))}

                            {sizes.map((s) => (
                                <Chip
                                    key={`size-${String(s)}`}
                                    text={`Size ${s}`}
                                    onRemove={() => updateCatalogParams({ size: sizes.filter((x) => x !== s) })}
                                />
                            ))}

                            {(minPrice.trim() || maxPrice.trim()) && (
                                <Chip
                                    text={`$${minPrice.trim() || "0"} – $${maxPrice.trim() || "∞"}`}
                                    onRemove={() => updateCatalogParams({ min: "", max: "" })}
                                />
                            )}

                            <button
                                type="button"
                                onClick={clearAll}
                                className="min-h-9 px-2 text-sm font-medium text-[var(--studio-muted)] underline underline-offset-4 hover:text-[var(--studio-ink)]"
                            >
                                Clear all
                            </button>
                        </div>
                    )}

                    {searchTerm && (
                        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--studio-line)] pb-3">
                            <div className="flex flex-wrap gap-2">
                                {typeOptions.map((opt) => {
                                    const active = typeFilter === opt.value;
                                    return (
                                        <button
                                            key={opt.value}
                                            type="button"
                                            aria-pressed={active}
                                            onClick={() => updateCatalogParams({ category: opt.value === "all" ? "" : opt.value })}
                                            className={[
                                                "min-h-9 rounded-full border px-3 text-sm font-medium transition-colors",
                                                active
                                                    ? "border-transparent bg-[var(--store-accent)] text-black"
                                                    : "studio-filter-button",
                                            ].join(" ")}
                                        >
                                            {opt.label}
                                        </button>
                                    );
                                })}
                            </div>
                            <button type="button" onClick={() => search("")} className="min-h-9 px-2 text-sm font-medium text-[var(--studio-muted)] underline underline-offset-4 hover:text-[var(--studio-ink)]">
                                Clear search
                            </button>
                        </div>
                    )}

                    {filteredAndSorted.length === 0 ? (
                        <div className="border-y border-[var(--studio-line)] px-5 py-14 text-center">
                            <h2 className="text-lg font-semibold">{searchTerm || hasAnyFilters ? "No items found" : `No ${inventoryView.toLowerCase()} items`}</h2>
                            {(searchTerm || hasAnyFilters) && (
                                <p className="mt-2 text-sm text-[var(--studio-muted)]">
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
                                        .height(800)
                                        .fit("crop")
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
