"use client";

import { useEffect } from "react";
import { getCloudinaryPosterUrl, isVideoMediaUrl } from "../../lib/media";
import { useInViewActive } from "../../lib/useInViewActive";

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
  const {
    ref: videoRef,
    isActive: isVideoInView,
    isTouch,
    prefersReducedMotion,
    dataAttr,
  } = useInViewActive<HTMLVideoElement>({
    enabled: isVideo,
    threshold: 0.25,
    rootMargin: "-8% 0px -8% 0px",
    allowReducedMotion: false,
  });
  const mediaStyle = fit ? { objectFit: fit } : undefined;
  const shouldPlay = !prefersReducedMotion && (!isTouch || isVideoInView);

  useEffect(() => {
    const el = videoRef.current;
    if (!isVideo || !el) return;
    if (shouldPlay) {
      void el.play().catch(() => {
        // Ignore autoplay rejections when the browser blocks playback.
      });
    } else {
      el.pause();
    }
  }, [isVideo, shouldPlay, videoRef]);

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
      autoPlay={!prefersReducedMotion && !isTouch}
      loop
      muted
      playsInline
      preload="metadata"
      className={className}
      style={mediaStyle}
      data-inview-active={dataAttr}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
    />
  );
}
