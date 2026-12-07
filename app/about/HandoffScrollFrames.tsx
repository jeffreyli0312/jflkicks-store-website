"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import HandoffVideo from "./HandoffVideo";
import { desktopFrames, desktopWidth, handoffStill, mobileFrames, motionAllowed } from "./handoffMedia";

function subscribeToLayout(listener: () => void) {
  const queries = [window.matchMedia(desktopWidth), window.matchMedia(motionAllowed)];
  queries.forEach((query) => query.addEventListener("change", listener));
  return () => queries.forEach((query) => query.removeEventListener("change", listener));
}

function getFrames() {
  if (!window.matchMedia(motionAllowed).matches) return null;
  return window.matchMedia(desktopWidth).matches ? desktopFrames : mobileFrames;
}

export default function HandoffScrollFrames({ chapterId, marker }: { chapterId: string; marker: number }) {
  const frames = useSyncExternalStore(subscribeToLayout, getFrames, () => null);

  return (
    <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${handoffStill})` }}>
      {frames && <FrameCanvas key={frames.width} frames={frames} chapterId={chapterId} marker={marker} />}
    </div>
  );
}

function FrameCanvas({ frames, chapterId, marker }: {
  frames: typeof desktopFrames;
  chapterId: string;
  marker: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (failed) return;

    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    const section = document.getElementById(chapterId);
    const stage = canvas?.closest<HTMLElement>(".about-process-stage");
    if (!context || !section || !stage) {
      const fallback = window.requestAnimationFrame(() => setFailed(true));
      return () => window.cancelAnimationFrame(fallback);
    }

    const { width, height, columns, framesPerSheet, frameCount, sheets } = frames;
    const decoded = new Map<number, HTMLImageElement>();
    let disposed = false;
    let frame = 0;
    let lastDrawn = -1;
    let start = 0;
    let distance = 1;

    function draw() {
      frame = 0;
      const progress = Math.max(0, Math.min(1, (window.scrollY - start) / distance));
      const wanted = Math.round(progress * (frameCount - 1));
      let closest = -1;
      let gap = Infinity;

      // Keep displaying the closest downloaded frame if the visitor scrolls ahead.
      for (const index of decoded.keys()) {
        const first = index * framesPerSheet;
        const last = Math.min(first + framesPerSheet, frameCount) - 1;
        const candidate = Math.max(first, Math.min(last, wanted));
        const difference = Math.abs(candidate - wanted);
        if (difference >= gap) continue;
        closest = candidate;
        gap = difference;
      }

      if (closest < 0 || closest === lastDrawn) return;
      const sheet = decoded.get(Math.floor(closest / framesPerSheet));
      if (!sheet || !context) return;

      const tile = closest % framesPerSheet;
      context.drawImage(sheet, (tile % columns) * width, Math.floor(tile / columns) * height,
        width, height, 0, 0, width, height);
      lastDrawn = closest;
    }

    function scheduleDraw() {
      if (!frame) frame = window.requestAnimationFrame(draw);
    }

    function measure() {
      if (!section || !stage) return;
      const bounds = section.getBoundingClientRect();
      const viewport = window.innerHeight;
      const stickyTop = Number.parseFloat(window.getComputedStyle(stage).top) || 0;
      const hold = Math.min(viewport * 0.08, 72);
      start = window.scrollY + bounds.top - viewport * marker;
      const end = window.scrollY + bounds.bottom - stickyTop - stage.offsetHeight - hold;
      distance = Math.max(viewport * 0.42, end - start);
      scheduleDraw();
    }

    const images = sheets.map((src, index) => {
      const image = new Image();
      image.fetchPriority = index === 0 ? "high" : "low";
      image.src = src;
      void image.decode().then(() => {
        if (disposed) return;
        decoded.set(index, image);
        scheduleDraw();
      }).catch(() => {
        if (!disposed) setFailed(true);
      });
      return image;
    });

    const observer = new ResizeObserver(measure);
    observer.observe(section);
    observer.observe(stage);
    observer.observe(document.body);
    window.addEventListener("scroll", scheduleDraw, { passive: true });
    window.addEventListener("resize", measure);
    measure();

    return () => {
      disposed = true;
      observer.disconnect();
      window.removeEventListener("scroll", scheduleDraw);
      window.removeEventListener("resize", measure);
      window.cancelAnimationFrame(frame);
      images.forEach((image) => image.removeAttribute("src"));
    };
  }, [chapterId, failed, frames, marker]);

  if (failed) return <HandoffVideo />;

  return (
    <canvas
      ref={canvasRef}
      width={frames.width}
      height={frames.height}
      role="img"
      aria-label="JFLKicks local sneaker handoff"
      className="absolute inset-0 h-full w-full object-cover"
    />
  );
}
