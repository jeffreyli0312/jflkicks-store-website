"use client";

import { useMemo } from "react";
import useActiveSection from "../lib/useActiveSection";

type PolicyLink = { id: string; label: string };

export default function PolicyNavigation({ links }: { links: PolicyLink[] }) {
  const sectionIds = useMemo(() => links.map(({ id }) => id), [links]);
  const activeSection = useActiveSection(sectionIds, 0.28);

  return (
    <nav aria-label="On this page" className="policy-navigation lg:sticky lg:top-8">
      <p aria-hidden="true" className="editorial-kicker hidden lg:block">On this page</p>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 border-b border-white/10 pb-3 lg:mt-3 lg:block lg:border-b-0 lg:pb-0">
        {links.map(({ id, label }) => (
          <li key={id}>
            <a href={`#${id}`} aria-current={id === activeSection ? "location" : undefined}>
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
