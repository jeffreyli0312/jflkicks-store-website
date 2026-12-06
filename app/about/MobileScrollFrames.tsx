"use client";

import { useEffect, useRef, useState } from "react";

// The mobile export packs 62 frames into one 8 × 8 WebP.
const frameWidth = 324;
const frameHeight = 432;
const columns = 8;
const lastFrame = 61;
const still = "/singular-display-still.jpg";

export default function MobileScrollFrames({ enabled, source }: {
  enabled: boolean;
  source: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!enabled || failed || !canvas || !context) return;

    const atlas = new Image();
    let ready = false;
    let disposed = false;
    let frame = 0;
    let lastDrawn = -1;
    let start = 0;
    let distance = 1;

    const draw = () => {
      frame = 0;
      const progress = Math.max(0, Math.min(1, (window.scrollY - start) / distance));
      const wanted = Math.round(progress * lastFrame);
      if (wanted === lastDrawn) return;

      context.drawImage(
        atlas,
        (wanted % columns) * frameWidth,
        Math.floor(wanted / columns) * frameHeight,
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
      if (ready && !frame) frame = window.requestAnimationFrame(draw);
    }

    const measure = () => {
      const bounds = canvas.getBoundingClientRect();
      const height = window.innerHeight;
      start = window.scrollY + bounds.top - height * 0.86;
      distance = bounds.height + height * 0.74;
      scheduleDraw();
    };

    const observer = new ResizeObserver(measure);
    observer.observe(canvas);
    observer.observe(document.body);
    window.addEventListener("scroll", scheduleDraw, { passive: true });
    window.addEventListener("resize", measure);
    measure();
    atlas.decoding = "async";
    atlas.src = "/singular-scroll-mobile.webp";
    void atlas.decode().then(() => {
      if (disposed) return;
      ready = true;
      scheduleDraw();
    }).catch(() => {
      if (!disposed) setFailed(true);
    });

    return () => {
      disposed = true;
      observer.disconnect();
      window.removeEventListener("scroll", scheduleDraw);
      window.removeEventListener("resize", measure);
      window.cancelAnimationFrame(frame);
      atlas.removeAttribute("src");
    };
  }, [enabled, failed]);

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
