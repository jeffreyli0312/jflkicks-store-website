"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import MobileScrollFrames from "./MobileScrollFrames";

const motionQuery = "(prefers-reduced-motion: reduce)";
const still = "/singular-display-still.jpg";

function subscribeToMotion(listener: () => void) {
  const preference = window.matchMedia(motionQuery);
  preference.addEventListener("change", listener);
  return () => preference.removeEventListener("change", listener);
}

export default function ScrollVideo({ sources, chapterId, active, pinned }: {
  sources: { original: string; compatible: string; mobile: string };
  chapterId: string;
  active: boolean;
  pinned: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [loadVideo, setLoadVideo] = useState(false);
  const [hasFrame, setHasFrame] = useState(false);
  const [offerPlayback, setOfferPlayback] = useState(false);
  const [manual, setManual] = useState(false);
  const [failed, setFailed] = useState(false);
  const reducedMotion = useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia(motionQuery).matches,
    () => false,
  );
  const useFrames = !pinned && !reducedMotion;
  const shouldLoad = !useFrames && (loadVideo || (pinned && active));

  useEffect(() => {
    const section = document.getElementById(chapterId);
    if (!section) return;

    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      setLoadVideo(true);
      observer.disconnect();
    }, { rootMargin: `${Math.round(window.innerHeight * 0.6)}px 0px` });

    observer.observe(section);
    return () => observer.disconnect();
  }, [chapterId]);

  useEffect(() => {
    if (!shouldLoad || !active || hasFrame || reducedMotion) return;
    const timeout = window.setTimeout(() => setOfferPlayback(true), 2500);
    return () => window.clearTimeout(timeout);
  }, [active, hasFrame, reducedMotion, shouldLoad]);

  useEffect(() => {
    const video = videoRef.current;
    const section = document.getElementById(chapterId);
    const track = video?.closest<HTMLElement>(pinned ? ".about-process-stage" : ".about-chapter-content");
    if (!video || !section || !track || !active || reducedMotion || manual || failed) return;

    let frame = 0;
    let seekTimeout = 0;
    let stickyTop = Number.parseFloat(window.getComputedStyle(track).top) || 0;
    const syncToScroll = () => {
      frame = 0;
      if (video.seeking || !Number.isFinite(video.duration) || !video.duration || !video.offsetWidth) return;

      const start = window.innerHeight * (pinned ? 0.52 : 0.76);
      const bounds = section.getBoundingClientRect();
      // Let the last frames play as the sticky media moves out with the page.
      const releaseTravel = Math.min(window.innerHeight * 0.14, 120);
      const end = stickyTop + track.offsetHeight - bounds.height - releaseTravel;
      const distance = Math.max(window.innerHeight * (pinned ? 0.52 : 0.75), start - end);
      const progress = Math.max(0, Math.min(1, (start - bounds.top) / distance));
      const frameRate = pinned ? 60 : 30;
      const time = progress * (video.duration - 1 / frameRate);

      if (Math.abs(video.currentTime - time) < 1 / (frameRate * 2)) return;

      video.currentTime = time;
      seekTimeout = window.setTimeout(() => {
        if (video.seeking) setOfferPlayback(true);
      }, 2500);
    };

    const scheduleSync = () => {
      if (!frame) frame = window.requestAnimationFrame(syncToScroll);
    };

    const resize = () => {
      stickyTop = Number.parseFloat(window.getComputedStyle(track).top) || 0;
      scheduleSync();
    };

    const finishSeek = () => {
      window.clearTimeout(seekTimeout);
      if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
        setHasFrame(true);
        setOfferPlayback(false);
      }
      scheduleSync();
    };

    video.pause();
    scheduleSync();
    video.addEventListener("loadedmetadata", scheduleSync);
    video.addEventListener("seeked", finishSeek);
    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", resize);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(seekTimeout);
      video.removeEventListener("loadedmetadata", scheduleSync);
      video.removeEventListener("seeked", finishSeek);
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", resize);
    };
  }, [active, chapterId, failed, manual, pinned, reducedMotion, shouldLoad]);

  function playManually() {
    const video = videoRef.current;
    if (!video) return;
    setManual(true);
    if (video.seeking) video.currentTime = 0;
    void video.play().catch(() => setFailed(true));
  }

  return (
    <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${still})` }}>
      {useFrames && <MobileScrollFrames chapterId={chapterId} enabled={loadVideo} source={sources.mobile} />}
      {shouldLoad && !failed && (
        <video
          ref={videoRef}
          aria-label="JFLKicks local sneaker handoff"
          className={`absolute inset-0 h-full w-full object-cover ${hasFrame || manual || reducedMotion ? "" : "opacity-0"}`}
          poster={still}
          preload="auto"
          muted
          playsInline
          controls={active && (reducedMotion || manual)}
          onLoadedData={() => {
            setHasFrame(true);
            setOfferPlayback(false);
          }}
          onError={(event) => {
            if (event.target === event.currentTarget) setFailed(true);
          }}
        >
          {pinned && <source src={sources.original} type={'video/mp4; codecs="hvc1.1.6.L123.B0"'} />}
          {pinned && <source src={sources.compatible} type="video/mp4" />}
          <source src={sources.mobile} type="video/mp4" onError={() => setFailed(true)} />
        </video>
      )}
      {active && failed && <a href={sources.mobile} className="editorial-button absolute bottom-3 left-3">Open video</a>}
      {active && !failed && offerPlayback && !manual && !reducedMotion && (
        <button type="button" onClick={playManually} className="editorial-button absolute bottom-3 left-3">Play video</button>
      )}
    </div>
  );
}
