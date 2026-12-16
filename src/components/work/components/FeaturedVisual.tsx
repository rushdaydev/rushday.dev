"use client";

import { useState } from "react";
import Image from "next/image";
import { Play, X } from "lucide-react";
import { assetUrl } from "@/lib/assets";
import type { FeaturedProject } from "@/lib/content.type";

export function FeaturedVisual({ project }: { project: FeaturedProject }) {
  const [isPlaying, setIsPlaying] = useState(false);

  const posterSrc = assetUrl(
    "projects/explainer-engine-showreel.avif",
    "/media/explainer-engine-poster.avif",
  );
  const videoSrc = assetUrl(
    "projects/explainer-engine-showreel.mp4",
    "/media/fiverr-showreel-16x9.mp4",
  );

  return (
    <div
      className="feature-visual group relative min-w-0 aspect-[16/10] overflow-hidden bg-black text-white isolate max-[821px]:aspect-[16/9] max-[561px]:aspect-[16/10]"
      role="region"
      aria-label={project.visual.description}
      data-gsap="feature-visual"
    >
      {isPlaying ? (
        <div className="relative h-full w-full bg-black">
          <video
            controls
            autoPlay
            playsInline
            poster={posterSrc}
            className="h-full w-full object-contain"
          >
            <source src={videoSrc} type="video/mp4" />
            Your browser does not support HTML5 video playback.
          </video>
          <button
            type="button"
            onClick={() => setIsPlaying(false)}
            aria-label="Close showreel player"
            className="absolute top-3 right-3 z-10 inline-flex min-h-11 min-w-11 cursor-pointer items-center gap-1.5 border border-white/25 bg-ink/85 px-3 font-mono text-[10px] tracking-[0.1em] text-white uppercase backdrop-blur-sm transition-colors hover:border-accent hover:text-accent"
          >
            <X size={14} aria-hidden="true" />
            <span>Close</span>
          </button>
        </div>
      ) : (
        <>
          <Image
            src={posterSrc}
            alt={project.visual.description}
            fill
            sizes="(max-width: 821px) 100vw, 58vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/45"
          />
          <div className="relative z-10 flex h-full flex-col justify-between p-[clamp(16px,2.4vw,28px)]">
            <div
              className="visual-head flex items-center justify-between gap-3"
              data-gsap="visual-labels"
            >
              <span className="border border-white/20 bg-ink/75 px-2.5 py-1 font-mono text-[8px] tracking-[0.13em] text-white/85 uppercase backdrop-blur-sm">
                Project visual / 01
              </span>
              <span className="border border-white/20 bg-ink/75 px-2.5 py-1 font-mono text-[8px] tracking-[0.13em] text-white/85 uppercase backdrop-blur-sm">
                {project.visual.transition}
              </span>
            </div>

            <div className="flex items-center justify-center">
              <button
                type="button"
                onClick={() => setIsPlaying(true)}
                className="inline-flex min-h-12 cursor-pointer items-center gap-2.5 bg-accent px-5 font-mono text-[11px] font-semibold tracking-[0.1em] text-ink uppercase shadow-lg transition-colors hover:bg-accent-hover"
              >
                <Play size={14} fill="currentColor" aria-hidden="true" />
                <span>Play Showreel</span>
              </button>
            </div>

            <div
              className="visual-foot flex items-center justify-between gap-3 border-t border-white/20 pt-3"
              data-gsap="visual-labels"
            >
              <span className="font-mono text-[8px] tracking-[0.13em] text-white/80 uppercase">
                {project.visual.category}
              </span>
              <span className="font-mono text-[8px] tracking-[0.13em] text-accent uppercase">
                {project.duration} · {project.specs}
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
