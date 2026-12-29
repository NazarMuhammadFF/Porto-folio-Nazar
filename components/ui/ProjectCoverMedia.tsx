"use client";

import { useEffect, useRef, useState } from "react";
import { getCloudinaryPosterUrl, isVideoMediaUrl } from "../../lib/media";

type ProjectCoverMediaProps = {
  src: string;
  alt: string;
  className?: string;
  fit?: "cover" | "contain";
  posterOffsetSeconds?: number | null;
};

export function ProjectCoverMedia({
  src,
  alt,
  className = "project-cover-img",
  fit,
  posterOffsetSeconds,
}: ProjectCoverMediaProps) {
  const isVideo = isVideoMediaUrl(src);
  const poster = isVideo ? getCloudinaryPosterUrl(src, posterOffsetSeconds) : null;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const mediaStyle = fit ? { objectFit: fit } : undefined;

  useEffect(() => {
    if (!isVideo || typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setPrefersReducedMotion(mq.matches);
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [isVideo]);

  useEffect(() => {
    const el = videoRef.current;
    if (!isVideo || !el) return;
    if (prefersReducedMotion) {
      el.pause();
    } else {
      void el.play().catch(() => {
        // Ignore autoplay rejections when the browser blocks playback.
      });
    }
  }, [isVideo, prefersReducedMotion]);

  if (!isVideo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} className={className} style={mediaStyle} />;
  }

  if (prefersReducedMotion && poster) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={poster} alt={alt} className={className} style={mediaStyle} />;
  }

  return (
    <video
      ref={videoRef}
      src={src}
      poster={poster ?? undefined}
      autoPlay={!prefersReducedMotion}
      loop
      muted
      playsInline
      preload="metadata"
      className={className}
      style={mediaStyle}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
    />
  );
}
