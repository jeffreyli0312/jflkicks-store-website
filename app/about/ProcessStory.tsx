"use client";

import Image from "next/image";
import { useSyncExternalStore } from "react";
import { SearchCheck, Camera, PackageCheck } from "lucide-react";
import sourcingPhoto from "@/images/shopping.jpg";
import detailPhoto from "@/images/gamma.jpg";
import useActiveSection from "../lib/useActiveSection";
import ScrollVideo from "./ScrollVideo";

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
      mobile: "/singular-display-mobile.mp4",
    },
  },
];

const chapterIds = chapters.map(({ id }) => id);

type Chapter = (typeof chapters)[number];

const pinnedLayoutQuery = "(min-width: 64rem) and (prefers-reduced-motion: no-preference)";

function subscribeToLayout(listener: () => void) {
  const layout = window.matchMedia(pinnedLayoutQuery);
  layout.addEventListener("change", listener);
  return () => layout.removeEventListener("change", listener);
}

function ChapterMedia({ chapter, active, sizes, pinned = false, pinnedLayout }: {
  chapter: Chapter;
  active: boolean;
  sizes: string;
  pinned?: boolean;
  pinnedLayout: boolean;
}) {
  if (chapter.image) {
    return <Image src={chapter.image} alt="" fill quality={88} sizes={sizes} className={`object-cover ${chapter.framing}`} />;
  }

  return pinned === pinnedLayout
    ? <ScrollVideo sources={chapter.video} chapterId={chapter.id} active={active} pinned={pinned} />
    : null;
}

function ChapterCopy({ chapter, headingId }: { chapter: Chapter; headingId?: string }) {
  const { title, description, icon: Icon } = chapter;

  return (
    <div className="about-chapter-copy">
      <span className="about-chapter-icon inline-grid size-11 place-items-center rounded-full border border-white/15 text-[var(--store-accent)]">
        <Icon size={20} aria-hidden="true" />
      </span>
      <h3 id={headingId} className="mt-4 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{title}</h3>
      <p className="mt-3 max-w-md text-base leading-relaxed text-zinc-300 sm:text-lg">{description}</p>
    </div>
  );
}

export default function ProcessStory() {
  const activeChapter = useActiveSection(chapterIds, 0.52);
  const pinnedLayout = useSyncExternalStore(subscribeToLayout, () => window.matchMedia(pinnedLayoutQuery).matches, () => false);

  return (
    <div className="about-process mt-8 sm:mt-12">
      <div className="about-process-stage" data-chapter={activeChapter}>
        <div className="about-process-media">
          {chapters.map((chapter) => (
            <div key={chapter.id} className="about-process-frame" data-active={activeChapter === chapter.id} inert={activeChapter !== chapter.id}>
              <ChapterMedia chapter={chapter} active={activeChapter === chapter.id} sizes="512px" pinned pinnedLayout={pinnedLayout} />
            </div>
          ))}
        </div>
        <div className="about-process-captions" aria-hidden="true">
          {chapters.map((chapter) => (
            <div key={chapter.id} className="about-process-caption" data-active={activeChapter === chapter.id}>
              <ChapterCopy chapter={chapter} />
            </div>
          ))}
        </div>
      </div>
      <div className="about-process-chapters min-w-0">
        {chapters.map((chapter) => {
          const { id } = chapter;
          return (
            <section key={id} id={id} className={`about-chapter${chapter.video ? " about-video-chapter" : ""}`} data-active={activeChapter === id} aria-labelledby={`${id}-title`}>
              <div className="about-chapter-content">
                <div className="about-chapter-photo relative aspect-[4/5] max-w-md overflow-hidden rounded-2xl bg-zinc-900">
                  <ChapterMedia chapter={chapter} active sizes="(min-width: 500px) 448px, 92vw" pinnedLayout={pinnedLayout} />
                </div>
                <div className="mt-6">
                  <ChapterCopy chapter={chapter} headingId={`${id}-title`} />
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
