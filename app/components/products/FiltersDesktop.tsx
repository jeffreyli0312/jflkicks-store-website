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
    setPriceRange,
    sort,
    setSort,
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
    setPriceRange: (min: string, max: string) => void;
    sort: "Newest" | "Oldest" | "PriceLow" | "PriceHigh";
    setSort: (v: "Newest" | "Oldest" | "PriceLow" | "PriceHigh") => void;
}) {
    return (
        <div className="hidden flex-1 items-center gap-3 lg:flex xl:gap-4">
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
            <PriceDropdown
                minPrice={minPrice}
                maxPrice={maxPrice}
                setPriceRange={setPriceRange}
            />

            <select
                aria-label="Sort products"
                value={sort}
                onChange={(e) => setSort(e.target.value as typeof sort)}
                className="studio-filter-button ml-auto min-h-11 bg-[var(--studio-surface)] px-3 py-2 text-sm"
            >
                <option value="Newest">Sort: Newest to Oldest</option>
                <option value="Oldest">Sort: Oldest to Newest</option>
                <option value="PriceLow">Sort: Price Low to High</option>
                <option value="PriceHigh">Sort: Price High to Low</option>
            </select>
        </div>
    );
}
