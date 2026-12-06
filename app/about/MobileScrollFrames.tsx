"use client";

import { useEffect, useRef, useState } from "react";

// The mobile export contains 99 frames, packed into 4 × 2 WebP sheets.
const frameWidth = 480;
const frameHeight = 640;
const columns = 4;
const framesPerSheet = 8;
const lastFrame = 98;
const still = "/singular-display-still.jpg";

type Sheet = { image: HTMLImageElement; ready: boolean };

export default function MobileScrollFrames({ chapterId, enabled, source }: {
  chapterId: string;
  enabled: boolean;
  source: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    const section = document.getElementById(chapterId);
    const track = canvas?.closest<HTMLElement>(".about-chapter-content");
    if (!enabled || failed || !context || !section || !track) return;

    const sheets = new Map<number, Sheet>();
    let frame = 0;
    let lastDrawn = -1;
    let currentSheet = -1;
    let start = 0;
    let distance = 1;

    function loadSheet(index: number) {
      if (index < 0 || index > Math.floor(lastFrame / framesPerSheet) || sheets.has(index)) return;

      const image = new Image();
      const sheet = { image, ready: false };
      sheets.set(index, sheet);
      image.decoding = "async";
      image.src = `/singular-scroll-${String(index).padStart(2, "0")}.webp`;
      void image.decode().then(() => {
        if (sheets.get(index) !== sheet) return;
        sheet.ready = true;
        scheduleDraw();
      }).catch(() => {
        if (sheets.get(index) === sheet) setFailed(true);
      });
    }

    const draw = () => {
      frame = 0;
      const progress = Math.max(0, Math.min(1, (window.scrollY - start) / distance));
      const wanted = Math.round(progress * lastFrame);
      if (wanted === lastDrawn) return;

      const index = Math.floor(wanted / framesPerSheet);
      if (index !== currentSheet) {
        currentSheet = index;
        // Keep just the current and neighboring sheets decoded.
        for (const [key, sheet] of sheets) {
          if (Math.abs(index - key) <= 1) continue;
          sheets.delete(key);
          sheet.image.removeAttribute("src");
        }
        loadSheet(index);
        loadSheet(index + 1);
        loadSheet(index - 1);
      }

      const sheet = sheets.get(index);
      if (!sheet?.ready) return;

      const tile = wanted % framesPerSheet;
      context.drawImage(
        sheet.image,
        (tile % columns) * frameWidth,
        Math.floor(tile / columns) * frameHeight,
        frameWidth,
        frameHeight,
        0,
        0,
        frameWidth,
        frameHeight,
      );
      lastDrawn = wanted;
    };

    function scheduleDraw() {
      if (!frame) frame = window.requestAnimationFrame(draw);
    }

    const measure = () => {
      const bounds = section.getBoundingClientRect();
      const height = window.innerHeight;
      const stickyTop = Number.parseFloat(window.getComputedStyle(track).top) || 0;
      const releaseTravel = Math.min(height * 0.14, 120);
      start = window.scrollY + bounds.top - height * 0.76;
      const end = window.scrollY + bounds.bottom - stickyTop - track.offsetHeight + releaseTravel;
      distance = Math.max(height * 0.75, end - start);
      scheduleDraw();
    };

    const observer = new ResizeObserver(measure);
    observer.observe(section);
    observer.observe(track);
    observer.observe(document.body);
    window.addEventListener("scroll", scheduleDraw, { passive: true });
    window.addEventListener("resize", measure);
    measure();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", scheduleDraw);
      window.removeEventListener("resize", measure);
      window.cancelAnimationFrame(frame);
      const pending = [...sheets.values()];
      sheets.clear();
      pending.forEach(({ image }) => image.removeAttribute("src"));
    };
  }, [chapterId, enabled, failed]);

  if (failed) {
    return (
      <video
        src={source}
        poster={still}
        aria-label="JFLKicks local sneaker handoff"
        className="absolute inset-0 h-full w-full object-cover"
        preload="none"
        muted
        playsInline
        controls
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      width={frameWidth}
      height={frameHeight}
      role="img"
      aria-label="JFLKicks local sneaker handoff"
      className="absolute inset-0 h-full w-full object-cover"
    />
  );
}
