"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Play, X } from "lucide-react";
import type { FeaturedProject } from "@/lib/content.type";

export function FeaturedVisual({ project }: { project: FeaturedProject }) {
  const [isPlaying, setIsPlaying] = useState(false);

  const posterSrc = project.image;
  const videoSrc = project.media;
  const hasVideo = Boolean(videoSrc);

  return (
    <div
      className="feature-visual group relative min-w-0 aspect-[1200/630] overflow-hidden bg-black text-white isolate"
      role="region"
      aria-label={project.visual.description}
      data-gsap="feature-visual"
    >
      {hasVideo && isPlaying && videoSrc ? (
        <div className="relative h-full w-full bg-black">
          <video
            controls
            autoPlay
            playsInline
            poster={posterSrc ?? undefined}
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
          {posterSrc ? (
            <Image
              src={posterSrc}
              alt={project.visual.description}
              fill
              sizes="(max-width: 821px) 100vw, 58vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : null}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
          />
          <div className="relative z-10 flex h-full flex-col justify-between p-[clamp(16px,2.4vw,28px)]">
            <div
              className="visual-head flex items-center justify-between gap-3"
              data-gsap="visual-labels"
            >
              <span className="border border-white/20 bg-ink/75 px-2.5 py-1 font-mono text-[8px] tracking-[0.13em] text-white/85 uppercase backdrop-blur-sm">
                Project visual / {project.number}
              </span>
              <span className="border border-white/20 bg-ink/75 px-2.5 py-1 font-mono text-[8px] tracking-[0.13em] text-white/85 uppercase backdrop-blur-sm">
                {project.visual.transition}
              </span>
            </div>

            <div className="flex items-center justify-center">
              {hasVideo ? (
                <button
                  type="button"
                  onClick={() => setIsPlaying(true)}
                  className="inline-flex min-h-12 cursor-pointer items-center gap-2.5 bg-accent px-5 font-mono text-[11px] font-semibold tracking-[0.1em] text-ink uppercase shadow-lg transition-colors hover:bg-accent-hover"
                >
                  <Play size={14} fill="currentColor" aria-hidden="true" />
                  <span>Play Showreel</span>
                </button>
              ) : null}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
