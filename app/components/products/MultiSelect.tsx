// app/products/components/MultiSelect.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

export default function MultiSelect({
    label,
    options,
    value,
    onChange,
}: {
    label: string;
    options: (string | number)[];
    value: (string | number)[];
    onChange: (next: (string | number)[]) => void;
}) {
    const [open, setOpen] = useState(false);
    const [draft, setDraft] = useState<(string | number)[]>(value);
    const wrapRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        function onDocMouseDown(e: MouseEvent) {
            if (!wrapRef.current) return;
            if (!wrapRef.current.contains(e.target as Node)) setOpen(false);
        }
        document.addEventListener("mousedown", onDocMouseDown);
        return () => document.removeEventListener("mousedown", onDocMouseDown);
    }, []);

    function toggleOption(opt: string | number) {
        setDraft((prev) =>
            prev.includes(opt) ? prev.filter((v) => v !== opt) : [...prev, opt]
        );
    }

    function clearDraft() {
        setDraft([]);
    }

    function apply() {
        onChange(draft);
        setOpen(false);
    }

    return (
        <div ref={wrapRef} className="relative">
            <button
                type="button"
                aria-expanded={open}
                onClick={() => {
                    if (!open) setDraft(value);
                    setOpen(!open);
                }}
                className="studio-filter-button flex min-h-11 items-center gap-1.5 px-3 text-sm"
            >
                <span className={value.length ? "font-semibold" : ""}>{label}{value.length ? ` (${value.length})` : ""}</span>
                {open ? (
                    <ChevronUp className="h-4 w-4 opacity-70" />
                ) : (
                    <ChevronDown className="h-4 w-4 opacity-70" />
                )}
            </button>

            {open && (
                <div className="absolute z-30 mt-3 w-64 rounded-xl border border-[var(--studio-line)] bg-zinc-950 shadow-lg">
                    <div className="flex items-center justify-between px-3 py-2 border-b border-[var(--studio-line)]">
                        <div className="text-xs tracking-wide text-zinc-400">{label}</div>
                        <button
                            type="button"
                            onClick={clearDraft}
                            className="text-xs text-zinc-300 hover:underline"
                        >
                            Clear
                        </button>
                    </div>

                    <div className="max-h-60 overflow-auto p-2">
                        {options.map((opt) => {
                            const checked = draft.includes(opt);
                            return (
                                <label
                                    key={String(opt)}
                                    className="flex items-center gap-2 px-2 py-2 rounded-md hover:bg-zinc-900 cursor-pointer"
                                >
                                    <input
                                        type="checkbox"
                                        checked={checked}
                                        onChange={() => toggleOption(opt)}
                                        className="h-4 w-4"
                                    />
                                    <span className="text-sm text-zinc-50">
                                        {String(opt)}
                                    </span>
                                </label>
                            );
                        })}
                    </div>

                    <div className="p-2 border-t border-[var(--studio-line)]">
                        <button
                            type="button"
                            onClick={apply}
                            className="w-full rounded-md bg-zinc-50 text-black py-2 text-sm"
                        >
                            Apply
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
