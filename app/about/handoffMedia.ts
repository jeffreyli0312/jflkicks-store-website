export const handoffStill = "/singular-display-still.jpg";
export const handoffVideo = "/singular-display-mobile.mp4";
export const desktopWidth = "(min-width: 64rem)";
export const motionAllowed = "(prefers-reduced-motion: no-preference)";

// The WebP sheets and poster use the HLG clip's SDR playback colors.
export const desktopFrames = {
  width: 480,
  height: 640,
  columns: 4,
  framesPerSheet: 8,
  frameCount: 99,
  sheets: Array.from({ length: 13 }, (_, index) =>
    `/singular-scroll-${String(index).padStart(2, "0")}.webp`,
  ),
};

export const mobileFrames = {
  width: 324,
  height: 432,
  columns: 8,
  framesPerSheet: 16,
  frameCount: 62,
  sheets: Array.from({ length: 4 }, (_, index) => `/singular-scroll-phone-${index}.webp`),
};
