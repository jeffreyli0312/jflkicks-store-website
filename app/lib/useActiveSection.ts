"use client";

import { useEffect, useState } from "react";

export default function useActiveSection(sectionIds: readonly string[], viewportPoint: number) {
  const [active, setActive] = useState(sectionIds[0]);

  useEffect(() => {
    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter((section) => section !== null);
    let frame = 0;
    let previous: string | undefined;
    let positions: { id: string; top: number }[] = [];

    function update() {
      frame = 0;
      const marker = window.scrollY + window.innerHeight * viewportPoint;
      const current = positions.findLast((section) => section.top <= marker);
      const next = current?.id ?? sectionIds[0];
      if (next === previous) return;

      previous = next;
      setActive(next);
    }

    function scheduleUpdate() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }

    function measure() {
      positions = sections.map((section) => ({
        id: section.id,
        top: section.getBoundingClientRect().top + window.scrollY,
      }));
      scheduleUpdate();
    }

    const observer = new ResizeObserver(measure);
    sections.forEach((section) => observer.observe(section));
    observer.observe(document.body);
    measure();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", measure);
    };
  }, [sectionIds, viewportPoint]);

  return active;
}
