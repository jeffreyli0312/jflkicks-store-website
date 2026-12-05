// app/products/components/FiltersMobileDrawer.tsx
"use client";

import { X } from "lucide-react";
import type { Dispatch, Ref, SetStateAction } from "react";
import MobileSection from "./MobileSection";

type SortKey = "Newest" | "Oldest" | "PriceLow" | "PriceHigh";

type Props = {
    dialogRef: Ref<HTMLDialogElement>;
    closeMobileDrawerDiscard: () => void;
    mobileApply: () => void;
    clearMobileDraft: () => void;

    brandOptions: (string | number)[];
    conditionOptions: (string | number)[];
    sizeOptions: (string | number)[];

    // ✅ NEW
    statusOptions: (string | number)[];
    mStatuses: (string | number)[];
    setMStatuses: (v: (string | number)[]) => void;
    secStatus: boolean;
    setSecStatus: Dispatch<SetStateAction<boolean>>;

    mBrands: (string | number)[];
    setMBrands: (v: (string | number)[]) => void;

    mConditions: (string | number)[];
    setMConditions: (v: (string | number)[]) => void;

    mSizes: (string | number)[];
    setMSizes: (v: (string | number)[]) => void;

    mMinPrice: string;
    setMMinPrice: (v: string) => void;

    mMaxPrice: string;
    setMMaxPrice: (v: string) => void;

    mSort: SortKey;
    setMSort: (v: SortKey) => void;

    secBrand: boolean;
    setSecBrand: Dispatch<SetStateAction<boolean>>;

    secCond: boolean;
    setSecCond: Dispatch<SetStateAction<boolean>>;

    secSize: boolean;
    setSecSize: Dispatch<SetStateAction<boolean>>;

    secPrice: boolean;
    setSecPrice: Dispatch<SetStateAction<boolean>>;

    secSort: boolean;
    setSecSort: Dispatch<SetStateAction<boolean>>;
};

export default function FiltersMobileDrawer({
    dialogRef,
    closeMobileDrawerDiscard,
    mobileApply,
    clearMobileDraft,
    brandOptions,
    conditionOptions,
    sizeOptions,

    // ✅ NEW
    statusOptions,
    mStatuses,
    setMStatuses,
    secStatus,
    setSecStatus,

    mBrands,
    setMBrands,
    mConditions,
    setMConditions,
    mSizes,
    setMSizes,
    mMinPrice,
    setMMinPrice,
    mMaxPrice,
    setMMaxPrice,
    mSort,
    setMSort,
    secBrand,
    setSecBrand,
    secCond,
    setSecCond,
    secSize,
    setSecSize,
    secPrice,
    setSecPrice,
    secSort,
    setSecSort,
}: Props) {
    function toggleDraft(
        list: (string | number)[],
        setList: (v: (string | number)[]) => void,
        opt: string | number
    ) {
        setList(list.includes(opt) ? list.filter((x) => x !== opt) : [...list, opt]);
    }

    return (
        <dialog
            ref={dialogRef}
            id="store-mobile-filters"
            aria-labelledby="store-mobile-filter-title"
            className="store-drawer store-filter-sheet"
            onClick={(event) => { if (event.target === event.currentTarget) closeMobileDrawerDiscard(); }}
        >
            <div className="flex h-full flex-col">
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-4 border-b border-zinc-200 dark:border-zinc-800">
                    <h2 id="store-mobile-filter-title" className="text-lg font-bold text-zinc-50">
                        Filters
                    </h2>

                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={clearMobileDraft}
                            className="text-sm underline text-zinc-700 dark:text-zinc-200 transition-colors duration-150 hover:text-black dark:hover:text-white"
                        >
                            Clear
                        </button>

                        <button
                            type="button"
                            autoFocus
                            onClick={closeMobileDrawerDiscard}
                            className="grid size-11 place-items-center rounded-full border border-white/15 text-zinc-200 transition-colors hover:bg-white/10"
                            aria-label="Close filters"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>
                </div>

                {/* Scroll area */}
                <div className="flex-1 min-h-0 overflow-y-auto px-4">
                    <MobileSection
                        title="Brand"
                        open={secBrand}
                        onToggle={() => setSecBrand((s: boolean) => !s)}
                    >
                        <div className="max-h-64 overflow-y-auto pr-1">
                            {brandOptions.map((opt) => {
                                const checked = mBrands.includes(opt);
                                return (
                                    <label
                                        key={String(opt)}
                                        className="flex items-center gap-3 py-2 rounded-md transition-colors duration-150 hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={checked}
                                            onChange={() => toggleDraft(mBrands, setMBrands, opt)}
                                            className="h-4 w-4"
                                        />
                                        <span className="text-sm text-black dark:text-zinc-50">
                                            {String(opt)}
                                        </span>
                                    </label>
                                );
                            })}
                        </div>
                    </MobileSection>

                    <MobileSection
                        title="Condition"
                        open={secCond}
                        onToggle={() => setSecCond((s: boolean) => !s)}
                    >
                        <div className="max-h-64 overflow-y-auto pr-1">
                            {conditionOptions.map((opt) => {
                                const checked = mConditions.includes(opt);
                                return (
                                    <label
                                        key={String(opt)}
                                        className="flex items-center gap-3 py-2 rounded-md transition-colors duration-150 hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={checked}
                                            onChange={() =>
                                                toggleDraft(mConditions, setMConditions, opt)
                                            }
                                            className="h-4 w-4"
                                        />
                                        <span className="text-sm text-black dark:text-zinc-50">
                                            {String(opt)}
                                        </span>
                                    </label>
                                );
                            })}
                        </div>
                    </MobileSection>

                    <MobileSection
                        title="Size"
                        open={secSize}
                        onToggle={() => setSecSize((s: boolean) => !s)}
                    >
                        <div className="max-h-64 overflow-y-auto pr-1">
                            {sizeOptions.map((opt) => {
                                const checked = mSizes.includes(opt);
                                return (
                                    <label
                                        key={String(opt)}
                                        className="flex items-center gap-3 py-2 rounded-md transition-colors duration-150 hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={checked}
                                            onChange={() => toggleDraft(mSizes, setMSizes, opt)}
                                            className="h-4 w-4"
                                        />
                                        <span className="text-sm text-black dark:text-zinc-50">
                                            {String(opt)}
                                        </span>
                                    </label>
                                );
                            })}
                        </div>
                    </MobileSection>

                    {/* ✅ NEW: Status */}
                    <MobileSection
                        title="Status"
                        open={secStatus}
                        onToggle={() => setSecStatus((s: boolean) => !s)}
                    >
                        <div className="max-h-64 overflow-y-auto pr-1">
                            {statusOptions.map((opt) => {
                                const checked = mStatuses.includes(opt);
                                return (
                                    <label
                                        key={String(opt)}
                                        className="flex items-center gap-3 py-2 rounded-md transition-colors duration-150 hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={checked}
                                            onChange={() => toggleDraft(mStatuses, setMStatuses, opt)}
                                            className="h-4 w-4"
                                        />
                                        <span className="text-sm text-black dark:text-zinc-50">
                                            {String(opt)}
                                        </span>
                                    </label>
                                );
                            })}
                        </div>
                    </MobileSection>

                    <MobileSection
                        title="Price"
                        open={secPrice}
                        onToggle={() => setSecPrice((s: boolean) => !s)}
                    >
                        <div className="flex items-center gap-2">
                            <input
                                inputMode="numeric"
                                placeholder="Min"
                                value={mMinPrice}
                                onChange={(e) => setMMinPrice(e.target.value)}
                                className="w-full rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-3 py-2 text-sm text-black dark:text-zinc-50 outline-none placeholder:text-zinc-400 transition-colors duration-150 focus:border-black dark:focus:border-white"
                            />
                            <span className="text-zinc-400">–</span>
                            <input
                                inputMode="numeric"
                                placeholder="Max"
                                value={mMaxPrice}
                                onChange={(e) => setMMaxPrice(e.target.value)}
                                className="w-full rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-3 py-2 text-sm text-black dark:text-zinc-50 outline-none placeholder:text-zinc-400 transition-colors duration-150 focus:border-black dark:focus:border-white"
                            />
                        </div>
                    </MobileSection>

                    <MobileSection
                        title="Sort"
                        open={secSort}
                        onToggle={() => setSecSort((s: boolean) => !s)}
                    >
                        <div className="flex flex-col gap-2">
                            {[
                                { key: "Newest", label: "Newest" },
                                { key: "Oldest", label: "Oldest" },
                                { key: "PriceLow", label: "Price Low → High" },
                                { key: "PriceHigh", label: "Price High → Low" },
                            ].map((o) => (
                                <label
                                    key={o.key}
                                    className="flex items-center gap-3 py-2 rounded-md transition-colors duration-150 hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
                                >
                                    <input
                                        type="radio"
                                        name="mobileSort"
                                        checked={mSort === o.key}
                                        onChange={() => setMSort(o.key as SortKey)}
                                        className="h-4 w-4"
                                    />
                                    <span className="text-sm text-black dark:text-zinc-50">
                                        {o.label}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </MobileSection>

                    <div className="h-4" />
                </div>

                {/* Footer */}
                <div className="flex gap-3 border-t border-white/10 px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                    <button
                        type="button"
                        onClick={closeMobileDrawerDiscard}
                        className="w-1/2 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 py-3 text-sm text-black dark:text-zinc-50 transition-all duration-150 hover:bg-zinc-100 dark:hover:bg-zinc-900"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={mobileApply}
                        className="w-1/2 rounded-md bg-[var(--store-accent)] py-3 text-sm font-bold text-black transition-colors hover:bg-white"
                    >
                        Apply
                    </button>
                </div>
            </div>
        </dialog>
    );
}
