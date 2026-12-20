import Link from "next/link";

export default function ProductPurchase({ sold }: { sold?: boolean }) {
    if (sold) {
        return (
            <div className="inline-flex w-full items-center justify-center rounded-xl border-2 border-black/40 bg-transparent px-6 py-4 text-base font-semibold text-black/50 sm:text-lg dark:border-white/40 dark:text-white/50">
                Sold
            </div>
        );
    }

    return (
        <div className="space-y-3">
            <Link
                href="https://instagram.com/jflkicks"
                className="inline-flex w-full items-center justify-center rounded-xl border-2 border-black bg-transparent px-6 py-4 text-base font-semibold text-black transition-colors hover:bg-black hover:text-white active:scale-[0.98] sm:text-lg dark:border-white dark:text-white dark:hover:bg-white dark:hover:text-black"
            >
                Message us on Instagram
            </Link>
            <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">GTA pickup · Tracked shipping</p>
        </div>
    );
}
