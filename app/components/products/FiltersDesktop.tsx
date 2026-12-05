// app/products/components/FiltersDesktop.tsx
"use client";

import MultiSelect from "./MultiSelect";
import PriceDropdown from "./PriceDropdown";

export default function FiltersDesktop({
    brandOptions,
    conditionOptions,
    sizeOptions,
    brands,
    setBrands,
    conditions,
    setConditions,
    sizes,
    setSizes,
    minPrice,
    maxPrice,
    setMinPrice,
    setMaxPrice,
    sort,
    setSort,
    statusOptions,
    statuses,
    setStatuses,
    hasStatusFilter,
}: {
    brandOptions: (string | number)[];
    conditionOptions: (string | number)[];
    sizeOptions: (string | number)[];
    brands: (string | number)[];
    setBrands: (v: (string | number)[]) => void;
    conditions: (string | number)[];
    setConditions: (v: (string | number)[]) => void;
    sizes: (string | number)[];
    setSizes: (v: (string | number)[]) => void;
    minPrice: string;
    maxPrice: string;
    setMinPrice: (v: string) => void;
    setMaxPrice: (v: string) => void;
    sort: "Newest" | "Oldest" | "PriceLow" | "PriceHigh";
    setSort: (v: "Newest" | "Oldest" | "PriceLow" | "PriceHigh") => void;
    statusOptions: (string | number)[];
    statuses: (string | number)[];
    setStatuses: (v: (string | number)[]) => void;
    hasStatusFilter: boolean;
}) {
    return (
        <div className="mb-5 hidden flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-white/10 bg-[#151515] px-4 py-2 md:flex lg:gap-x-8">
            <MultiSelect
                label="Brand"
                options={brandOptions}
                value={brands}
                onChange={setBrands}
            />
            <MultiSelect
                label="Condition"
                options={conditionOptions}
                value={conditions}
                onChange={setConditions}
            />
            <MultiSelect
                label="Size"
                options={sizeOptions}
                value={sizes}
                onChange={setSizes}
            />
            <MultiSelect
                label="Status"
                options={statusOptions}
                value={statuses}
                onChange={setStatuses}
                isDefaultApplied={!hasStatusFilter}
            />

            <PriceDropdown
                minPrice={minPrice}
                maxPrice={maxPrice}
                setMinPrice={setMinPrice}
                setMaxPrice={setMaxPrice}
            />

            <select
                aria-label="Sort products"
                value={sort}
                onChange={(e) => setSort(e.target.value as typeof sort)}
                className="ml-auto min-h-10 rounded-lg border border-white/15 bg-[#1b1b1b] px-3 py-2 text-sm text-zinc-50 [color-scheme:dark]"
            >
                <option value="Newest">Sort: Newest to Oldest</option>
                <option value="Oldest">Sort: Oldest to Newest</option>
                <option value="PriceLow">Sort: Price Low to High</option>
                <option value="PriceHigh">Sort: Price High to Low</option>
            </select>
        </div>
    );
}
