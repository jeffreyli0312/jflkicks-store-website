"use client";

import { useState } from "react";
import { handoffStill, handoffVideo } from "./handoffMedia";

export default function HandoffVideo() {
  const [failed, setFailed] = useState(false);

  return (
    <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${handoffStill})` }}>
      {failed ? (
        <a href={handoffVideo} className="editorial-button absolute bottom-3 left-3">Open video</a>
      ) : (
        <video
          src={handoffVideo}
          poster={handoffStill}
          aria-label="JFLKicks local sneaker handoff"
          className="absolute inset-0 h-full w-full object-cover"
          preload="none"
          muted
          playsInline
          controls
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
