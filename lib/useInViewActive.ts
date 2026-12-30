"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";

const TOUCH_MEDIA_QUERY = "(hover: none), (pointer: coarse)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function createMediaSubscriber(query: string) {
  return function subscribe(callback: () => void) {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return () => {};
    }
    const mq = window.matchMedia(query);
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", callback);
      return () => mq.removeEventListener("change", callback);
    }
    mq.addListener(callback);
    return () => mq.removeListener(callback);
  };
}

function createMediaSnapshot(query: string) {
  return function getSnapshot() {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return false;
    }
    return window.matchMedia(query).matches;
  };
}

const getServerFalse = () => false;

const subscribeTouchMedia = createMediaSubscriber(TOUCH_MEDIA_QUERY);
const getTouchMediaSnapshot = createMediaSnapshot(TOUCH_MEDIA_QUERY);

const subscribeReducedMotion = createMediaSubscriber(REDUCED_MOTION_QUERY);
const getReducedMotionSnapshot = createMediaSnapshot(REDUCED_MOTION_QUERY);

export type UseInViewActiveOptions = {
  /** IntersectionObserver threshold(s). Defaults to 0.35. */
  threshold?: number | readonly number[];
  /** Active viewport band for IntersectionObserver. Defaults to "-12% 0px -12% 0px". */
  rootMargin?: string;
  /** Toggle observation externally (e.g. false for non-video media). Defaults to true. */
  enabled?: boolean;
  /**
   * When true (default), elements still expose `isActive` under `prefers-reduced-motion`
   * so hover-revealed info/highlights stay visible without motion (CSS removes transforms).
   * Set to false for auto-playing media like `<video>` to suppress playback under reduced motion.
   */
  allowReducedMotion?: boolean;
};

export type UseInViewActiveResult<T extends Element> = {
  ref: RefObject<T | null>;
  isActive: boolean;
  isTouch: boolean;
  prefersReducedMotion: boolean;
  dataAttr: "true" | "false" | undefined;
};

/**
 * Automatically activates hover-style states when elements enter the active
 * viewport zone on touch/mobile devices (`(hover: none), (pointer: coarse)`).
 *
 * - SSR-safe: media snapshots always return `false` on the server (0 hydration mismatch).
 * - Desktop-safe: on fine-hover pointers (`hover: hover` & `pointer: fine`), no observer
 *   is created, `isActive` is always `false`, and `dataAttr` is `undefined`.
 */
export function useInViewActive<T extends Element = HTMLElement>({
  threshold = 0.35,
  rootMargin = "-12% 0px -12% 0px",
  enabled = true,
  allowReducedMotion = true,
}: UseInViewActiveOptions = {}): UseInViewActiveResult<T> {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);

  const isTouch = useSyncExternalStore(
    subscribeTouchMedia,
    getTouchMediaSnapshot,
    getServerFalse,
  );
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getServerFalse,
  );

  const shouldObserve =
    isTouch && enabled && (allowReducedMotion || !prefersReducedMotion);
  const thresholdKey = Array.isArray(threshold)
    ? threshold.join(",")
    : String(threshold);

  useEffect(() => {
    const target = ref.current;
    if (!shouldObserve || !target || typeof IntersectionObserver === "undefined") {
      return;
    }

    const parsedThreshold = thresholdKey.includes(",")
      ? thresholdKey.split(",").map((part) => Number(part))
      : Number(thresholdKey);

    const observer = new IntersectionObserver(
      (entries) => {
        const isIntersecting = entries.some((entry) => entry.isIntersecting);
        setInView(isIntersecting);
      },
      { threshold: parsedThreshold, rootMargin },
    );

    observer.observe(target);
    return () => {
      observer.disconnect();
    };
  }, [shouldObserve, thresholdKey, rootMargin]);

  const isActive = shouldObserve && inView;
  const dataAttr = isTouch ? (isActive ? "true" : "false") : undefined;

  return {
    ref,
    isActive,
    isTouch,
    prefersReducedMotion,
    dataAttr,
  };
}
