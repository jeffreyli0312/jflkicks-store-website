"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { createClient } from "@sanity/client";
import imageUrlBuilder from "@sanity/image-url";

const sanity = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET!,
  apiVersion: "2024-01-01",
  useCdn: true,
});

const builder = imageUrlBuilder(sanity);

type Props = {
  images: Parameters<typeof builder.image>[0][];
  title: string;
};

export default function ProductCarousel({ images, title }: Props) {
  const urls = useMemo(() => images.map((source) =>
    builder.image(source).width(1200).height(1200).fit("crop").quality(90).auto("format").url()
  ), [images]);
  const [gallery, setGallery] = useState({
    index: 0,
    requested: 0,
    settled: {} as Partial<Record<number, "loaded" | "failed">>,
  });
  const { index, requested, settled } = gallery;
  const total = urls.length;

  if (!total) return null;

  function navigate(getTarget: (requested: number) => number) {
    setGallery((current) => {
      const target = getTarget(current.requested);
      return {
        ...current,
        index: current.settled[target] ? target : current.index,
        requested: target,
      };
    });
  }

  function settlePhoto(photo: number, result: "loaded" | "failed") {
    setGallery((current) => ({
      ...current,
      index: current.requested === photo ? photo : current.index,
      settled: { ...current.settled, [photo]: result },
    }));
  }

  const previous = (photo: number) => (photo - 1 + total) % total;
  const next = (photo: number) => (photo + 1) % total;

  return (
    <div className="w-full">
      <div aria-busy={requested !== index} className="relative w-full aspect-square overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-900">
        {urls.map((url, photo) => {
          const visible = photo === index;
          // Keep decoded slides mounted and load neighboring photos after the first one.
          const isNeighbor = settled[0] && (photo === previous(index) || photo === next(index));
          if (!visible && photo !== requested && !settled[photo] && !isNeighbor) return null;

          if (settled[photo] === "failed") {
            return visible && (
              <div key={photo} className="absolute inset-0 grid place-items-center p-6 text-center text-sm text-zinc-600 dark:text-zinc-300">
                This photo could not be loaded.
              </div>
            );
          }
          return (
            <Image
              key={photo}
              src={url}
              alt={visible ? `${title} - image ${photo + 1}` : ""}
              aria-hidden={!visible}
              fill
              sizes="(min-width: 1280px) 600px, (min-width: 1024px) 50vw, 100vw"
              className={visible ? "object-cover" : "invisible object-cover"}
              loading="eager"
              fetchPriority={visible || photo === requested ? "high" : "low"}
              onLoad={() => settlePhoto(photo, "loaded")}
              onError={() => settlePhoto(photo, "failed")}
            />
          );
        })}
        {requested !== index && (
          <span role="status" className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/75 px-3 py-1 text-xs text-white">
            Loading photo…
          </span>
        )}

        {total > 1 && (
          <>
            <button
              onClick={() => navigate(previous)}
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/60 px-3 py-2 text-white hover:bg-black/75"
              aria-label="Previous image"
              type="button"
            >
              ‹
            </button>

            <button
              onClick={() => navigate(next)}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/60 px-3 py-2 text-white hover:bg-black/75"
              aria-label="Next image"
              type="button"
            >
              ›
            </button>
          </>
        )}
      </div>

      {total > 1 && (
        <div className="mt-3 flex items-center justify-between">
          <div aria-live="polite" className="text-sm text-zinc-600 dark:text-zinc-300">
            {index + 1} / {total}
          </div>

          <div className="flex gap-2">
            {urls.map((_, i) => (
              <button
                key={i}
                onClick={() => navigate(() => i)}
                className={`h-2.5 w-2.5 rounded-full ${
                  i === index
                    ? "bg-zinc-900 dark:bg-zinc-50"
                    : "bg-zinc-300 dark:bg-zinc-700"
                }`}
                aria-label={`Go to image ${i + 1}`}
                aria-current={i === index ? "true" : undefined}
                type="button"
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
