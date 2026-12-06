"use client";

import Image from "next/image";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { SearchCheck, Camera, PackageCheck } from "lucide-react";
import sourcingPhoto from "@/images/shopping.jpg";
import detailPhoto from "@/images/gamma.jpg";
import useActiveSection from "../lib/useActiveSection";

const chapters = [
  {
    id: "source-and-verify",
    title: "Source & verify",
    description: "We look for pairs we’d wear ourselves, then check authenticity and condition before they go up for sale.",
    icon: SearchCheck,
    image: sourcingPhoto,
    framing: "object-[center_62%]",
  },
  {
    id: "photograph-and-list",
    title: "Photograph & list",
    description: "We photograph the actual pair and list its size and condition. If you want a closer look, ask for another photo before buying.",
    icon: Camera,
    image: detailPhoto,
    framing: "origin-[100%_84%] scale-[1.1] object-[center_65%]",
  },
  {
    id: "pack-and-hand-off",
    title: "Pack & hand off",
    description: "We pack orders securely for tracked shipping or confirm a time and place with you for a local meetup.",
    icon: PackageCheck,
    video: {
      original: "/singular-display-original.mp4",
      compatible: "/singular-display-hlg.mp4",
    },
  },
];

const chapterIds = chapters.map(({ id }) => id);

type Chapter = (typeof chapters)[number];

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToMotion(listener: () => void) {
  const preference = window.matchMedia(reducedMotionQuery);
  preference.addEventListener("change", listener);
  return () => preference.removeEventListener("change", listener);
}

function ScrollVideo({ sources, chapterId, active, pinned }: {
  sources: { original: string; compatible: string };
  chapterId: string;
  active: boolean;
  pinned: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const reducedMotion = useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => false,
  );

  useEffect(() => {
    const video = videoRef.current;
    const section = document.getElementById(chapterId);
    if (!video || !section || !active || reducedMotion) return;

    let frame = 0;
    const syncToScroll = () => {
      frame = 0;
      if (video.seeking || !Number.isFinite(video.duration) || !video.duration || !video.offsetWidth) return;

      const bounds = section.getBoundingClientRect();
      const start = window.innerHeight * (pinned ? 0.52 : 0.76);
      const distance = Math.min(bounds.height, window.innerHeight * 0.75);
      const progress = Math.max(0, Math.min(1, (start - bounds.top) / distance));
      const time = progress * (video.duration - 1 / 60);

      if (Math.abs(video.currentTime - time) >= 1 / 120) video.currentTime = time;
    };

    const scheduleSync = () => {
      if (!frame) frame = window.requestAnimationFrame(syncToScroll);
    };

    video.pause();
    scheduleSync();
    // Seek to the latest scroll position when a previous frame finishes decoding.
    video.addEventListener("loadedmetadata", scheduleSync);
    video.addEventListener("seeked", scheduleSync);
    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", scheduleSync);
    return () => {
      window.cancelAnimationFrame(frame);
      video.removeEventListener("loadedmetadata", scheduleSync);
      video.removeEventListener("seeked", scheduleSync);
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", scheduleSync);
    };
  }, [active, chapterId, pinned, reducedMotion]);

  return (
    <video
      ref={videoRef}
      aria-label="JFLKicks local sneaker handoff"
      className="absolute inset-0 h-full w-full object-cover object-center"
      preload={active ? "auto" : "metadata"}
      muted
      playsInline
      controls={reducedMotion && active}
    >
      <source src={sources.original} type={'video/mp4; codecs="hvc1.1.6.L123.B0"'} />
      <source src={sources.compatible} type="video/mp4" />
    </video>
  );
}

function ChapterMedia({ chapter, active, sizes, pinned = false }: { chapter: Chapter; active: boolean; sizes: string; pinned?: boolean }) {
  if (chapter.image) {
    return <Image src={chapter.image} alt="" fill quality={88} sizes={sizes} className={`object-cover ${chapter.framing}`} />;
  }

  return <ScrollVideo sources={chapter.video} chapterId={chapter.id} active={active} pinned={pinned} />;
}

export default function ProcessStory() {
  const activeChapter = useActiveSection(chapterIds, 0.52);

  return (
    <div className="about-process mt-8 sm:mt-12">
      <div className="about-process-stage" data-chapter={activeChapter}>
        {chapters.map((chapter) => (
          <div key={chapter.id} className="about-process-frame" data-active={activeChapter === chapter.id} inert={activeChapter !== chapter.id}>
            <ChapterMedia chapter={chapter} active={activeChapter === chapter.id} sizes="512px" pinned />
          </div>
        ))}
      </div>
      <div className="min-w-0">
        {chapters.map((chapter) => {
          const { id, title, description, icon: Icon } = chapter;
          return (
            <section key={id} id={id} className="about-chapter" data-active={activeChapter === id} aria-labelledby={`${id}-title`}>
              <div className="about-chapter-photo relative aspect-[4/5] max-w-md overflow-hidden rounded-2xl bg-zinc-900">
                <ChapterMedia chapter={chapter} active sizes="(min-width: 500px) 448px, 92vw" />
              </div>
              <div className="mt-6 lg:mt-0">
                <span className="about-chapter-icon inline-grid size-11 place-items-center rounded-full border border-white/15 text-[var(--store-accent)]">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <h3 id={`${id}-title`} className="mt-4 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{title}</h3>
                <p className="mt-3 max-w-md text-base leading-relaxed text-zinc-300 sm:text-lg">{description}</p>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
