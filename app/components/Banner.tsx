"use client";

import { ArrowUpRight, Menu, Search, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useRef } from "react";

const categories = [
  { label: "Sneakers", href: "/" },
  { label: "Clothing", href: "/clothing" },
  { label: "Accessories", href: "/accessories" },
];

const menuItems = [
  ...categories,
  { label: "About Us", href: "/about" },
  { label: "Policies", href: "/policies" },
];

const iconButton = "inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-white/12 text-white transition-colors hover:border-white/30 hover:bg-white/10";

export default function Banner() {
  const pathname = usePathname();
  const router = useRouter();
  const params = useSearchParams();
  const searchDialog = useRef<HTMLDialogElement>(null);
  const menuDialog = useRef<HTMLDialogElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/" || pathname.startsWith("/product/")
      : pathname === href || pathname.startsWith(`${href}/`);

  function openSearch(trigger: HTMLButtonElement) {
    if (!searchInput.current) return;
    searchInput.current.value = params.get("q") ?? "";
    trigger.focus({ preventScroll: true });
    searchDialog.current?.showModal();
  }

  function applySearch(query: string) {
    const next = new URLSearchParams(pathname === "/" ? params.toString() : "");
    next.delete("category");
    if (query) next.set("q", query);
    else next.delete("q");

    const suffix = next.toString();
    router.push(suffix ? `/?${suffix}` : "/");
    searchDialog.current?.close();
  }

  return (
    <header className="border-b border-white/10 bg-[#0b0b0b] text-zinc-50">
      <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto] items-center gap-x-4 px-4 sm:px-6 md:grid-cols-[1fr_auto_1fr] lg:px-8">
        <Link href="/" className="relative my-2 block h-12 w-[7.5rem] overflow-hidden rounded-sm md:h-14 md:w-[8.75rem]">
          <Image
            src="/icon.png"
            alt="JFLKicks home"
            width={140}
            height={134}
            unoptimized
            className="absolute top-1/2 w-full -translate-y-1/2 mix-blend-screen"
          />
        </Link>

        <nav aria-label="Shop categories" className="col-span-2 row-start-2 flex justify-between gap-3 border-t border-white/10 sm:justify-center sm:gap-8 md:col-span-1 md:col-start-2 md:row-start-1 md:gap-7 md:border-0">
          {categories.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? "page" : undefined}
              className={`border-b-2 px-1 py-3.5 text-sm font-semibold transition-colors md:py-6 ${isActive(href)
                ? "border-[var(--store-accent)] text-white"
                : "border-transparent text-zinc-400 hover:text-white"}`}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="col-start-2 row-start-1 flex justify-end gap-2 md:col-start-3">
          <button type="button" className={iconButton} aria-label="Search products" aria-haspopup="dialog" onClick={(event) => openSearch(event.currentTarget)}>
            <Search size={19} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={iconButton}
            aria-label="Open menu"
            aria-haspopup="dialog"
            onClick={(event) => {
              event.currentTarget.focus({ preventScroll: true });
              menuDialog.current?.showModal();
            }}
          >
            <Menu size={20} aria-hidden="true" />
          </button>
        </div>
      </div>

      <dialog
        ref={searchDialog}
        aria-labelledby="store-search-title"
        className="store-drawer"
        onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
      >
        <div className="p-5 sm:p-7">
          <div className="mb-6 flex items-center justify-between gap-4">
            <h2 id="store-search-title" className="text-2xl font-bold tracking-tight">Search</h2>
            <button type="button" className={iconButton} aria-label="Close search" onClick={() => searchDialog.current?.close()}>
              <X size={19} aria-hidden="true" />
            </button>
          </div>
          <form
            role="search"
            className="space-y-3"
            onSubmit={(event) => {
              event.preventDefault();
              applySearch(searchInput.current?.value.trim() ?? "");
            }}
          >
            <input
              autoFocus
              ref={searchInput}
              type="search"
              aria-label="Search by name, brand, or size"
              placeholder="Search by name, brand, or size"
              className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-base placeholder:text-zinc-400"
            />
            <button type="submit" className="w-full rounded-xl bg-[var(--store-accent)] px-4 py-3 text-sm font-bold text-black transition-colors hover:bg-white">Search</button>
            {!!params.get("q") && (
              <button type="button" className="w-full rounded-xl border border-white/15 px-4 py-3 text-sm font-semibold transition-colors hover:bg-white/10" onClick={() => applySearch("")}>Clear search</button>
            )}
          </form>
        </div>
      </dialog>

      <dialog
        ref={menuDialog}
        aria-labelledby="store-menu-title"
        className="store-drawer"
        onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
      >
        <div className="p-5 sm:p-7">
          <div className="mb-6 flex items-center justify-between gap-4">
            <h2 id="store-menu-title" className="text-2xl font-bold tracking-tight">Menu</h2>
            <button type="button" className={iconButton} aria-label="Close menu" onClick={() => menuDialog.current?.close()}>
              <X size={19} aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Site menu">
            <ul className="divide-y divide-white/10 border-y border-white/10">
              {menuItems.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={isActive(href) ? "page" : undefined}
                    onClick={() => menuDialog.current?.close()}
                    className="flex items-center justify-between gap-4 px-2 py-4 text-base font-semibold transition-colors hover:bg-white/5 aria-[current=page]:text-[var(--store-accent)]"
                  >
                    {label}
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </dialog>
    </header>
  );
}
