"use client";

import { useEffect, useState } from "react";

export default function useActiveSection(sectionIds: readonly string[], viewportPoint: number) {
  const [active, setActive] = useState(sectionIds[0]);

  useEffect(() => {
    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter((section) => section !== null);
    let frame = 0;

    function update() {
      frame = 0;
      const marker = window.innerHeight * viewportPoint;
      const current = sections.findLast((section) => section.getBoundingClientRect().top <= marker);
      setActive(current?.id ?? sectionIds[0]);
    }

    function scheduleUpdate() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }

    scheduleUpdate();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [sectionIds, viewportPoint]);

  return active;
}
