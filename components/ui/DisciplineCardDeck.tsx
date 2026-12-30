"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, X } from "lucide-react";
import { toolGroups as defaultToolGroups } from "../../data/portfolio";
import type { ToolGroup } from "../../lib/portfolio-repository";
import type { Skill } from "../../types/portfolio";
import {
  distributeToolGroupsToCards,
  getDisciplineCardConfig,
  type DisciplineCardKey,
} from "../../data/disciplineDeck";
import { usePreferences } from "../providers/PreferencesProvider";
import { getToolAccentVars, ToolIcon } from "./ToolIcon";
import {
  TarotCardBackPattern,
  TarotCardCrest,
  TarotFrameEmblem,
  TarotSuitIcon,
  getTarotBackFoilMaskUrl,
  getTarotFrontFoilMaskUrl,
} from "./TarotFrameEmblem";

type FanPose = {
  rotate: number;
  y: number;
};

const FAN_POSES: FanPose[] = [
  { rotate: -7.5, y: 18 },
  { rotate: -2.5, y: 2 },
  { rotate: 2.5, y: 2 },
  { rotate: 7.5, y: 18 },
];

const ORBIT_TILTS = [-0.19, 0.17, -0.17, 0.19];
const ORBIT_ANGULAR_SPEED = 0.36; // rad/s (~17.5s full revolution)
const ORBIT_ENTER_MS = 400;
const ORBIT_EXIT_MS = 220;

const DECK_SPRING = {
  type: "spring" as const,
  stiffness: 260,
  damping: 24,
  mass: 0.9,
};

const REST_X = 0.5;
const REST_Y = 0.45;
const LERP_FACTOR = 0.09;
const SETTLE_EPSILON = 0.001;

type CardTiltState = {
  x: number;
  y: number;
  h: number;
  sx: number;
  tx: number;
  ty: number;
  th: number;
  tsx: number;
  rafId: number | null;
};

type TouchGestureState = {
  pointerId: number;
  index: number;
  startX: number;
  startY: number;
  startTime: number;
  moved: boolean;
  isSwipe: boolean;
};

function createInitialTiltState(): CardTiltState {
  return {
    x: REST_X,
    y: REST_Y,
    h: 0,
    sx: 0,
    tx: REST_X,
    ty: REST_Y,
    th: 0,
    tsx: 0,
    rafId: null,
  };
}

function applyCardHoloVars(el: HTMLElement | null, state: CardTiltState) {
  if (!el) return;
  el.style.setProperty("--x", state.x.toFixed(4));
  el.style.setProperty("--y", state.y.toFixed(4));
  el.style.setProperty("--hover", state.h.toFixed(4));
  el.style.setProperty("--swipe-x", state.sx.toFixed(2));
}

type OrbitLayoutMetrics = {
  slotW: number;
  slotH: number;
  vw: number;
  isCompact: boolean;
  safePad: number;
  usableHalfVw: number;
  cardCenterX: number;
  minCenterX: number;
  maxCenterX: number;
  rx: number;
  ry: number;
  cxShift: number;
  cyBase: number;
};

function isFineHoverPointer(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches
  );
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function getFanPose(index: number, total: number): FanPose {
  if (total === 4) {
    return FAN_POSES[index];
  }
  const midpoint = (total - 1) / 2;
  const offset = index - midpoint;
  return {
    rotate: offset * 5,
    y: Math.abs(offset) * Math.abs(offset) * 7,
  };
}

function getNeighborShift(index: number, activeIndex: number): number {
  if (index === activeIndex) return 0;
  const distance = Math.abs(index - activeIndex);
  const direction = index < activeIndex ? -1 : 1;
  const magnitude = distance === 1 ? 16 : distance === 2 ? 18 : 20;
  return direction * magnitude;
}

const DESKTOP_MEDIA_QUERY = "(min-width: 1024px)";
const MOBILE_MEDIA_QUERY = "(max-width: 639px)";

function createMediaSubscriber(query: string) {
  return function subscribe(callback: () => void) {
    const mq = window.matchMedia(query);
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", callback);
      return () => mq.removeEventListener("change", callback);
    }
    mq.addListener(callback);
    return () => mq.removeListener(callback);
  };
}

const subscribeDesktopMedia = createMediaSubscriber(DESKTOP_MEDIA_QUERY);
const subscribeMobileMedia = createMediaSubscriber(MOBILE_MEDIA_QUERY);

function getDesktopMediaSnapshot() {
  return window.matchMedia(DESKTOP_MEDIA_QUERY).matches;
}

function getMobileMediaSnapshot() {
  return window.matchMedia(MOBILE_MEDIA_QUERY).matches;
}

function getMobileFanPose(
  index: number,
  mobileIndex: number,
  isOrbiting: boolean,
  reducedMotion: boolean,
) {
  const offset = index - mobileIndex;
  const abs = Math.abs(offset);
  const sign = offset < 0 ? -1 : 1;

  if (reducedMotion) {
    return offset === 0
      ? { rotate: 0, x: 0, y: isOrbiting ? -6 : 0, scale: 1, opacity: 1 }
      : { rotate: 0, x: 0, y: 0, scale: 1, opacity: 0 };
  }

  if (offset === 0) {
    return {
      rotate: 0,
      x: 0,
      y: isOrbiting ? -14 : 0,
      scale: isOrbiting ? 1.02 : 1,
      opacity: 1,
    };
  }

  if (abs === 1) {
    return {
      rotate: offset * 6.5,
      x: offset * 62,
      y: 18,
      scale: 0.86,
      opacity: isOrbiting ? 0.36 : 0.78,
    };
  }

  if (abs === 2) {
    return {
      rotate: offset * 10,
      x: offset * 52,
      y: 30,
      scale: 0.78,
      opacity: isOrbiting ? 0.16 : 0.42,
    };
  }

  return {
    rotate: sign * 12,
    x: sign * 56,
    y: 38,
    scale: 0.72,
    opacity: 0,
  };
}

function getServerFalse() {
  return false;
}

function subscribeHydration() {
  return () => {};
}

type DisciplineOrbitRingProps = {
  id: string;
  cardKey: DisciplineCardKey;
  cardTitle: string;
  cardIndex: number;
  tools: string[];
  toolsLabel: string;
  isOpen: boolean;
  reducedMotion: boolean;
  onExited: () => void;
};

function DisciplineOrbitRing({
  id,
  cardKey,
  cardTitle,
  cardIndex,
  tools,
  toolsLabel,
  isOpen,
  reducedMotion,
  onExited,
}: DisciplineOrbitRingProps) {
  const orbitRef = useRef<HTMLDivElement>(null);
  const pillRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const pillHalfWidthsRef = useRef<number[]>([]);
  const metricsRef = useRef<OrbitLayoutMetrics | null>(null);
  const pausedRef = useRef(false);
  const phaseRef = useRef(-Math.PI / 4);
  const speedRef = useRef(ORBIT_ANGULAR_SPEED);
  const progressRef = useRef(reducedMotion ? 1 : 0);
  const isOpenRef = useRef(isOpen);
  const onExitedRef = useRef(onExited);
  const hoveredIdxRef = useRef<number | null>(null);
  const pinnedIdxRef = useRef<number | null>(null);
  const isInViewRef = useRef(true);
  const isPageVisibleRef = useRef(true);
  const syncLoopRef = useRef<((forceRender?: boolean) => void) | null>(null);
  const [pinnedIdx, setPinnedIdx] = useState<number | null>(null);
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);

  // L2: reset pinned visual focus immediately when orbit closes so rapid reopen (< 220ms) starts clean.
  if (prevIsOpen !== isOpen) {
    setPrevIsOpen(isOpen);
    if (!isOpen) {
      setPinnedIdx(null);
    }
  }

  useEffect(() => {
    isOpenRef.current = isOpen;
    if (!isOpen) {
      pinnedIdxRef.current = null;
      hoveredIdxRef.current = null;
      pausedRef.current = false;
    }
  }, [isOpen]);

  useEffect(() => {
    onExitedRef.current = onExited;
  }, [onExited]);

  useEffect(() => {
    const count = tools.length;
    const orbitEl = orbitRef.current;
    const slotEl = orbitEl?.parentElement ?? null;
    if (!count || !orbitEl || !slotEl) return;

    const tilt = ORBIT_TILTS[cardIndex % ORBIT_TILTS.length];
    const cosTilt = Math.cos(tilt);
    const sinTilt = Math.sin(tilt);
    const countBoost = count >= 7 ? 1.08 : count >= 5 ? 1.03 : 0.98;

    let rafId = 0;
    let lastTime = performance.now();
    let needsTimeReset = true;
    let exitFired = false;
    let disposed = false;
    isPageVisibleRef.current =
      typeof document === "undefined" ? true : document.visibilityState !== "hidden";

    const measure = () => {
      const slotRect = slotEl.getBoundingClientRect();
      const slotW = slotRect.width || 280;
      const slotH = slotRect.height || 392;
      const vw = window.innerWidth || 1280;
      const isCompact = vw < 640;
      const safePad = isCompact ? 12 : 14;
      const usableHalfVw = Math.max(0, (vw - safePad * 2) / 2);

      // Cache pill half-widths outside rAF so layoutFrame performs zero layout reads.
      let maxHalfW = isCompact ? 38 : 46;
      const halfWidths = pillHalfWidthsRef.current;
      halfWidths.length = count;
      for (let i = 0; i < count; i++) {
        const el = pillRefs.current[i];
        const hw = el && el.offsetWidth ? el.offsetWidth / 2 : isCompact ? 42 : 52;
        halfWidths[i] = hw;
        if (hw > maxHalfW) maxHalfW = hw;
      }
      maxHalfW = Math.min(maxHalfW, isCompact ? 78 : 96, usableHalfVw);

      const cardCenterX = slotRect.left + slotW / 2;
      const minCenterX = safePad + maxHalfW;
      const maxCenterX = Math.max(minCenterX, vw - safePad - maxHalfW);

      let rx = isCompact
        ? Math.min(Math.max(slotW * 0.62 * countBoost, 118), 162)
        : Math.min(Math.max(slotW * 0.72 * countBoost, 168), 232);
      let ry = isCompact
        ? Math.min(Math.max(slotH * 0.25 * countBoost, 86), 110)
        : Math.min(Math.max(slotH * 0.25 * countBoost, 88), 118);

      // Gently shrink radius if viewport is tight (e.g. mobile 360px-430px or tablet 640px-900px)
      const maxAllowedExtent = Math.max(isCompact ? 94 : 132, (maxCenterX - minCenterX) / 2);
      const currentExtent = Math.hypot(rx * cosTilt, ry * sinTilt);
      if (currentExtent > maxAllowedExtent) {
        const ratio = maxAllowedExtent / currentExtent;
        rx *= ratio;
        ry = Math.max(isCompact ? 80 : 78, ry * ratio);
      }

      const finalExtent = Math.hypot(rx * cosTilt, ry * sinTilt);
      let cxShift = 0;
      if (cardCenterX - finalExtent < minCenterX) {
        cxShift = minCenterX - (cardCenterX - finalExtent);
      } else if (cardCenterX + finalExtent > maxCenterX) {
        cxShift = maxCenterX - (cardCenterX + finalExtent);
      }

      const cyBase = isCompact
        ? slotH * 0.34
        : vw >= 1024
          ? slotH * 0.37 - 24
          : slotH * 0.39;

      metricsRef.current = {
        slotW,
        slotH,
        vw,
        isCompact,
        safePad,
        usableHalfVw,
        cardCenterX,
        minCenterX,
        maxCenterX,
        rx,
        ry,
        cxShift,
        cyBase,
      };
    };

    const clampPillRelX = (idx: number, rawX: number, m: OrbitLayoutMetrics) => {
      const measuredHalfW = pillHalfWidthsRef.current[idx] || (m.isCompact ? 42 : 52);
      const pillHalfW = Math.min(measuredHalfW, m.usableHalfVw);
      const minRelX = m.safePad + pillHalfW - m.cardCenterX;
      const maxRelX = m.vw - m.safePad - pillHalfW - m.cardCenterX;
      if (minRelX > maxRelX) {
        return (minRelX + maxRelX) / 2;
      }
      return Math.min(maxRelX, Math.max(minRelX, rawX));
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      needsTimeReset = true;
    };

    const renderFrame = (dt: number) => {
      const m = metricsRef.current;
      if (!m) return;

      const isHoldPaused =
        isOpenRef.current && (pausedRef.current || pinnedIdxRef.current !== null);
      orbitEl.classList.toggle("is-paused", isHoldPaused);

      if (reducedMotion) {
        const staticBaseAngle = -Math.PI / 2 + Math.PI / count;
        for (let i = 0; i < count; i++) {
          const el = pillRefs.current[i];
          if (!el) continue;
          const angle = staticBaseAngle + (i / count) * Math.PI * 2;
          const ex = Math.cos(angle) * m.rx;
          const ey = Math.sin(angle) * (m.ry * (m.isCompact ? 1.04 : 1.12));
          const rawX = m.cxShift + ex * cosTilt - ey * sinTilt;
          const x = clampPillRelX(i, rawX, m);
          const y = m.cyBase + ex * sinTilt + ey * cosTilt;
          const isHighlighted = hoveredIdxRef.current === i || pinnedIdxRef.current === i;
          el.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), 0) scale(${isHighlighted ? 1.07 : m.isCompact ? 0.94 : 0.98})`;
          el.style.opacity = isOpenRef.current ? "1" : "0";
          el.style.zIndex = isHighlighted ? "20" : "14";
          el.style.pointerEvents = isOpenRef.current ? "auto" : "none";
        }
        if (!isOpenRef.current && !exitFired) {
          exitFired = true;
          onExitedRef.current();
        }
        return;
      }

      // Smooth enter / exit pop progress
      const step = isOpenRef.current
        ? dt / (ORBIT_ENTER_MS / 1000)
        : -dt / (ORBIT_EXIT_MS / 1000);
      progressRef.current = Math.min(1, Math.max(0, progressRef.current + step));
      const easedProgress = easeOutCubic(progressRef.current);

      // Stop angular advance cleanly while hovered/pinned or closing
      const isPaused = isHoldPaused || !isOpenRef.current;
      if (isHoldPaused && progressRef.current >= 0.999) {
        speedRef.current = 0;
      } else {
        const targetSpeed = isPaused ? 0 : ORBIT_ANGULAR_SPEED;
        speedRef.current += (targetSpeed - speedRef.current) * Math.min(1, dt * 8);
        phaseRef.current += speedRef.current * dt;
      }

      for (let i = 0; i < count; i++) {
        const el = pillRefs.current[i];
        if (!el) continue;

        const angle = phaseRef.current + (i / count) * Math.PI * 2;
        const ex = Math.cos(angle) * m.rx * easedProgress;
        const ey = Math.sin(angle) * m.ry * easedProgress;
        const rawX = m.cxShift * easedProgress + ex * cosTilt - ey * sinTilt;
        const rawY = m.cyBase + (ex * sinTilt + ey * cosTilt);

        // Clamp each badge individually against viewport edges using cached half-widths
        const x = clampPillRelX(i, rawX, m);

        const depth = Math.sin(angle); // -1 (far back) .. +1 (closest front)
        const norm = (depth + 1) / 2; // 0 .. 1
        const isHighlighted = hoveredIdxRef.current === i || pinnedIdxRef.current === i;

        const baseScale = isHighlighted
          ? m.isCompact
            ? 1.08
            : 1.12
          : (m.isCompact ? 0.74 : 0.78) + norm * (m.isCompact ? 0.24 : 0.28);
        const scale = (0.28 + 0.72 * easedProgress) * baseScale;
        const baseOpacity = isHighlighted ? 1 : 0.58 + norm * 0.42;
        const opacity = baseOpacity * easedProgress;
        const zIndex = isHighlighted
          ? 24
          : depth >= 0
            ? 12 + Math.round(norm * 6)
            : 2 + Math.round(norm * 2);

        el.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${rawY.toFixed(1)}px), 0) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(zIndex);
        el.style.pointerEvents =
          isOpenRef.current && (depth >= -0.22 || isHighlighted) ? "auto" : "none";
        const nextDepth = depth >= 0 ? "front" : "back";
        if (el.dataset.depth !== nextDepth) {
          el.dataset.depth = nextDepth;
        }
      }

      if (!isOpenRef.current && progressRef.current <= 0.001) {
        if (!exitFired) {
          exitFired = true;
          onExitedRef.current();
        }
      }
    };

    const shouldKeepRunning = () => {
      if (disposed || exitFired || reducedMotion) return false;
      if (!isInViewRef.current || !isPageVisibleRef.current) return false;
      if (!isOpenRef.current) return progressRef.current > 0.001;
      const isHoldPaused = pausedRef.current || pinnedIdxRef.current !== null;
      if (isHoldPaused && progressRef.current >= 0.999) return false;
      return true;
    };

    const layoutFrame = (now: number) => {
      rafId = 0;
      if (disposed || exitFired) return;

      if (!isInViewRef.current || !isPageVisibleRef.current) {
        needsTimeReset = true;
        if (!isOpenRef.current && !exitFired) {
          progressRef.current = 0;
          exitFired = true;
          onExitedRef.current();
        }
        return;
      }

      let dt = 0;
      if (needsTimeReset) {
        needsTimeReset = false;
      } else {
        dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      }
      lastTime = now;

      renderFrame(dt);

      if (shouldKeepRunning()) {
        rafId = window.requestAnimationFrame(layoutFrame);
      } else {
        needsTimeReset = true;
      }
    };

    const syncLoop = (forceRender = false) => {
      if (disposed || exitFired) return;

      if (!isOpenRef.current && (!isInViewRef.current || !isPageVisibleRef.current)) {
        stopLoop();
        progressRef.current = 0;
        exitFired = true;
        onExitedRef.current();
        return;
      }

      if (forceRender) {
        renderFrame(0);
      }

      if (shouldKeepRunning()) {
        if (!rafId) {
          needsTimeReset = true;
          lastTime = performance.now();
          rafId = window.requestAnimationFrame(layoutFrame);
        }
      } else {
        stopLoop();
      }
    };

    syncLoopRef.current = syncLoop;
    measure();

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => {
        if (disposed) return;
        measure();
        if (!rafId) {
          renderFrame(0);
        }
      });
      ro.observe(slotEl);
      for (let i = 0; i < count; i++) {
        const el = pillRefs.current[i];
        if (el) ro.observe(el);
      }
    }

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          if (disposed) return;
          const entry = entries[0];
          isInViewRef.current = Boolean(entry?.isIntersecting);
          syncLoop(false);
        },
        { rootMargin: "100px" },
      );
      io.observe(slotEl);
    }

    const handleResize = () => {
      if (disposed) return;
      measure();
      if (!rafId) {
        renderFrame(0);
      }
    };

    const handleVisibilityChange = () => {
      if (disposed) return;
      isPageVisibleRef.current = document.visibilityState !== "hidden";
      syncLoop(false);
    };

    window.addEventListener("resize", handleResize);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (disposed) return;
        measure();
        if (!rafId) {
          renderFrame(0);
        }
      });
    }

    // Initial paint + start loop only when allowed
    syncLoop(true);

    return () => {
      disposed = true;
      stopLoop();
      ro?.disconnect();
      io?.disconnect();
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      syncLoopRef.current = null;
    };
  }, [cardIndex, cardKey, isOpen, reducedMotion, tools]);

  const handlePointerEnterPill = useCallback(
    (idx: number, event: React.PointerEvent<HTMLSpanElement>) => {
      if (event.pointerType !== "mouse" || !isFineHoverPointer()) return;
      pausedRef.current = true;
      hoveredIdxRef.current = idx;
      syncLoopRef.current?.(true);
    },
    [],
  );

  const handlePointerLeavePill = useCallback(
    (event: React.PointerEvent<HTMLSpanElement>) => {
      if (event.pointerType !== "mouse") return;
      hoveredIdxRef.current = null;
      pausedRef.current = false;
      syncLoopRef.current?.(true);
    },
    [],
  );

  const handlePillClick = useCallback((idx: number, event: React.MouseEvent<HTMLSpanElement>) => {
    event.stopPropagation();
    const next = pinnedIdxRef.current === idx ? null : idx;
    pinnedIdxRef.current = next;
    setPinnedIdx(next);
    syncLoopRef.current?.(true);
  }, []);

  return (
    <div
      ref={orbitRef}
      id={id}
      className={`tarot-orbit tarot-orbit--${cardKey}${reducedMotion ? " is-static" : ""}`}
      role="list"
      aria-label={`${cardTitle} ${toolsLabel}`}
      onPointerDown={(event) => event.stopPropagation()}
      onClick={(event) => event.stopPropagation()}
      onPointerEnter={(event) => {
        if (event.pointerType !== "mouse" || !isFineHoverPointer()) return;
        pausedRef.current = true;
        syncLoopRef.current?.(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "mouse") return;
        hoveredIdxRef.current = null;
        pausedRef.current = false;
        syncLoopRef.current?.(true);
      }}
    >
      {tools.map((item, idx) => (
        <span
          key={item}
          ref={(node) => {
            pillRefs.current[idx] = node;
          }}
          role="listitem"
          className={`tarot-orbit__pill${pinnedIdx === idx ? " is-focused" : ""}`}
          style={getToolAccentVars(item)}
          onPointerEnter={(event) => handlePointerEnterPill(idx, event)}
          onPointerLeave={handlePointerLeavePill}
          onClick={(event) => handlePillClick(idx, event)}
        >
          <ToolIcon name={item} size={13} className="tarot-orbit__icon" />
          <span className="tarot-orbit__label">{item}</span>
        </span>
      ))}
    </div>
  );
}

export function DisciplineCardDeck({
  skills,
  toolGroups = defaultToolGroups,
}: {
  skills: Skill[];
  toolGroups?: ToolGroup[];
}) {
  const { locale, t } = usePreferences();
  const reducedMotion = Boolean(useReducedMotion());
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [orbitIndex, setOrbitIndex] = useState<number | null>(null);
  const [mountedOrbitIndex, setMountedOrbitIndex] = useState<number | null>(null);
  const [flippedKeys, setFlippedKeys] = useState<Record<string, boolean>>({});
  const isHydrated = useSyncExternalStore(
    subscribeHydration,
    () => true,
    getServerFalse,
  );
  const isDesktopFan = useSyncExternalStore(
    subscribeDesktopMedia,
    getDesktopMediaSnapshot,
    getServerFalse,
  );
  const isMobileDeck = useSyncExternalStore(
    subscribeMobileMedia,
    getMobileMediaSnapshot,
    getServerFalse,
  );
  const [mobileIndex, setMobileIndex] = useState(0);
  const [prevIsMobileDeck, setPrevIsMobileDeck] = useState(isMobileDeck);
  const wrapRef = useRef<HTMLDivElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const tiltRefs = useRef<(HTMLDivElement | null)[]>([]);
  const tiltStatesRef = useRef<CardTiltState[]>([]);
  const gestureRef = useRef<TouchGestureState | null>(null);
  const suppressClickAtRef = useRef(0);
  const pointerDownMetaRef = useRef<{
    index: number;
    wasOffCenter: boolean;
    timestamp: number;
  } | null>(null);

  // M3: keep active orbiting card centered when resizing from desktop/tablet into mobile deck.
  if (prevIsMobileDeck !== isMobileDeck) {
    setPrevIsMobileDeck(isMobileDeck);
    if (isMobileDeck && orbitIndex !== null) {
      setMobileIndex(orbitIndex);
    }
  }

  const toolsByCard = useMemo(
    () => distributeToolGroupsToCards(toolGroups),
    [toolGroups],
  );

  const getTiltState = useCallback((index: number): CardTiltState => {
    let state = tiltStatesRef.current[index];
    if (!state) {
      state = createInitialTiltState();
      tiltStatesRef.current[index] = state;
    }
    return state;
  }, []);

  const startTiltLoop = useCallback(
    (index: number) => {
      const state = getTiltState(index);
      if (state.rafId !== null) return;

      const tick = () => {
        const cardEl = cardRefs.current[index];
        const tiltEl = tiltRefs.current[index];
        if (!cardEl || !tiltEl) {
          state.rafId = null;
          return;
        }

        state.x += (state.tx - state.x) * LERP_FACTOR;
        state.y += (state.ty - state.y) * LERP_FACTOR;
        state.h += (state.th - state.h) * LERP_FACTOR;
        state.sx += (state.tsx - state.sx) * (LERP_FACTOR * 1.4);

        const settled =
          Math.abs(state.tx - state.x) <= SETTLE_EPSILON &&
          Math.abs(state.ty - state.y) <= SETTLE_EPSILON &&
          Math.abs(state.th - state.h) <= SETTLE_EPSILON &&
          Math.abs(state.tsx - state.sx) <= 0.1;

        if (settled) {
          state.x = state.tx;
          state.y = state.ty;
          state.h = state.th;
          state.sx = state.tsx;
          applyCardHoloVars(tiltEl, state);
          if (state.th === 0 && cardEl.dataset.tilting !== "false") {
            cardEl.dataset.tilting = "false";
          }
          state.rafId = null;
          return;
        }

        applyCardHoloVars(tiltEl, state);
        state.rafId = window.requestAnimationFrame(tick);
      };

      state.rafId = window.requestAnimationFrame(tick);
    },
    [getTiltState],
  );

  const resetCardTilt = useCallback(
    (index: number) => {
      const state = getTiltState(index);
      state.tx = REST_X;
      state.ty = REST_Y;
      state.th = 0;
      state.tsx = 0;
      const cardEl = cardRefs.current[index];
      const tiltEl = tiltRefs.current[index];
      if (reducedMotion) {
        if (state.rafId !== null) {
          window.cancelAnimationFrame(state.rafId);
          state.rafId = null;
        }
        state.x = REST_X;
        state.y = REST_Y;
        state.h = 0;
        state.sx = 0;
        applyCardHoloVars(tiltEl, state);
        if (cardEl && cardEl.dataset.tilting !== "false") {
          cardEl.dataset.tilting = "false";
        }
        return;
      }
      startTiltLoop(index);
    },
    [getTiltState, reducedMotion, startTiltLoop],
  );

  useEffect(() => {
    const states = tiltStatesRef.current;
    return () => {
      for (const state of states) {
        if (state?.rafId !== null && state?.rafId !== undefined) {
          window.cancelAnimationFrame(state.rafId);
          state.rafId = null;
        }
      }
    };
  }, []);

  const closeOrbit = useCallback(() => {
    setOrbitIndex(null);
  }, []);

  const handleOrbitExited = useCallback((idx: number) => {
    setMountedOrbitIndex((prev) => (prev === idx ? null : prev));
  }, []);

  const toggleOrbit = useCallback(
    (index: number) => {
      setOrbitIndex((prev) => {
        if (prev === index) {
          return null;
        }
        setMountedOrbitIndex(index);
        if (isMobileDeck) {
          setMobileIndex(index);
        }
        return index;
      });
    },
    [isMobileDeck],
  );

  // Close orbit on Escape or click outside active slot
  useEffect(() => {
    if (orbitIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeOrbit();
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      const activeSlot = slotRefs.current[orbitIndex];
      if (activeSlot && activeSlot.contains(target)) return;
      closeOrbit();
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [closeOrbit, orbitIndex]);

  const cards = useMemo(
    () =>
      skills.map((skill, index) => {
        const meta = getDisciplineCardConfig(skill, index);
        return {
          skill,
          index,
          meta,
          tools: toolsByCard[meta.key] ?? [],
          pose: getFanPose(index, skills.length),
          frontFoilMask: getTarotFrontFoilMaskUrl(meta.key),
          backFoilMask: getTarotBackFoilMaskUrl(meta.key),
        };
      }),
    [skills, toolsByCard],
  );

  const toggleFlip = useCallback((cardKey: string) => {
    setFlippedKeys((prev) => ({
      ...prev,
      [cardKey]: !prev[cardKey],
    }));
  }, []);

  const updateTiltFromPoint = useCallback(
    (index: number, clientX: number, clientY: number, swipeX?: number) => {
      const el = cardRefs.current[index];
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const nx = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      const ny = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));

      const state = getTiltState(index);
      state.tx = nx;
      state.ty = ny;
      state.th = 1;
      if (swipeX !== undefined) {
        state.tsx = swipeX;
      }
      if (el.dataset.tilting !== "true") {
        el.dataset.tilting = "true";
      }
      startTiltLoop(index);
    },
    [getTiltState, startTiltLoop],
  );

  const handleCardPointerDown = useCallback(
    (index: number, event: React.PointerEvent<HTMLElement>) => {
      if ((event.target as HTMLElement).closest("a, button, .tarot-orbit")) {
        pointerDownMetaRef.current = null;
        return;
      }

      // M1: snapshot off-center state before browser fires focus -> click so first tap only centers.
      pointerDownMetaRef.current = {
        index,
        wasOffCenter: isMobileDeck && index !== mobileIndex,
        timestamp: performance.now(),
      };

      if (event.pointerType === "mouse") return;

      gestureRef.current = {
        pointerId: event.pointerId,
        index,
        startX: event.clientX,
        startY: event.clientY,
        startTime: performance.now(),
        moved: false,
        isSwipe: false,
      };

      if (reducedMotion) return;
      if (!isMobileDeck || index === mobileIndex) {
        updateTiltFromPoint(index, event.clientX, event.clientY);
        setActiveIndex(index);
      }
    },
    [isMobileDeck, mobileIndex, reducedMotion, updateTiltFromPoint],
  );

  const handlePointerMove = useCallback(
    (index: number, event: React.PointerEvent<HTMLElement>) => {
      if (event.pointerType === "mouse") {
        if (reducedMotion || !isFineHoverPointer()) return;
        updateTiltFromPoint(index, event.clientX, event.clientY);
        return;
      }

      const g = gestureRef.current;
      if (!g || g.pointerId !== event.pointerId || g.index !== index) return;

      const dx = event.clientX - g.startX;
      const dy = event.clientY - g.startY;
      if (Math.hypot(dx, dy) > 10) {
        g.moved = true;
      }

      let swipeX: number | undefined;
      if (isMobileDeck && index === mobileIndex) {
        if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.15) {
          g.isSwipe = true;
        }
        if (g.isSwipe) {
          swipeX = Math.max(-52, Math.min(52, dx * 0.35));
        }
      }

      if (reducedMotion) return;
      if (!isMobileDeck || index === mobileIndex) {
        updateTiltFromPoint(index, event.clientX, event.clientY, swipeX);
      }
    },
    [isMobileDeck, mobileIndex, reducedMotion, updateTiltFromPoint],
  );

  const handleCardPointerUp = useCallback(
    (index: number, event: React.PointerEvent<HTMLElement>) => {
      if (event.pointerType === "mouse") return;
      const g = gestureRef.current;
      if (!g || g.pointerId !== event.pointerId || g.index !== index) return;

      const dx = event.clientX - g.startX;
      const dy = event.clientY - g.startY;
      const dt = Math.max(1, performance.now() - g.startTime);
      const isHorizontal = Math.abs(dx) > Math.abs(dy) * 1.15;
      const velocity = Math.abs(dx) / dt;

      if (
        isMobileDeck &&
        index === mobileIndex &&
        isHorizontal &&
        (Math.abs(dx) > 48 || (Math.abs(dx) > 26 && velocity > 0.35))
      ) {
        const nextIdx =
          dx < 0
            ? Math.min(cards.length - 1, mobileIndex + 1)
            : Math.max(0, mobileIndex - 1);
        if (nextIdx !== mobileIndex) {
          setMobileIndex(nextIdx);
          closeOrbit();
        }
        suppressClickAtRef.current = performance.now();
      } else if (g.moved && Math.hypot(dx, dy) > 16) {
        suppressClickAtRef.current = performance.now();
      }

      gestureRef.current = null;
      resetCardTilt(index);
      setActiveIndex((prev) => (prev === index ? null : prev));
    },
    [cards.length, closeOrbit, isMobileDeck, mobileIndex, resetCardTilt],
  );

  const handlePointerLeave = useCallback(
    (index: number, event?: React.PointerEvent<HTMLElement>) => {
      if (event && event.pointerType !== "mouse") {
        const g = gestureRef.current;
        if (g && g.pointerId === event.pointerId && g.index === index) {
          gestureRef.current = null;
        }
      }
      resetCardTilt(index);
      setActiveIndex((prev) => (prev === index ? null : prev));
    },
    [resetCardTilt],
  );

  const selectMobileCard = useCallback(
    (idx: number) => {
      if (idx !== mobileIndex) {
        closeOrbit();
      }
      setMobileIndex(idx);
    },
    [closeOrbit, mobileIndex],
  );

  const visualFocusIndex =
    orbitIndex !== null ? orbitIndex : isMobileDeck ? mobileIndex : activeIndex;

  return (
    <div
      ref={wrapRef}
      className={`discipline-deck-wrap${orbitIndex !== null ? " has-orbit" : ""}`}
      data-ready={isHydrated ? "true" : "false"}
      data-fan-active={isDesktopFan ? "true" : "false"}
      data-mobile-deck={isMobileDeck ? "true" : "false"}
    >
      <div
        ref={deckRef}
        className={`discipline-deck${orbitIndex !== null ? " has-orbit" : ""}`}
        role="region"
        aria-label={t.skills.title}
      >
        {cards.map(({ skill, index, meta, tools, pose, frontFoilMask, backFoilMask }) => {
          const isOrbiting = orbitIndex === index;
          const isOrbitMounted = isHydrated && mountedOrbitIndex === index;
          const isFocused = visualFocusIndex === index;
          const isFlipped = Boolean(flippedKeys[meta.key]);
          const isHiddenInactiveMobile = isMobileDeck && reducedMotion && index !== mobileIndex;
          const isPeekingMobile = isMobileDeck && index !== mobileIndex;
          const isExploreHidden = isFlipped || isHiddenInactiveMobile;
          const archetypeLabel = meta.archetype[locale] ?? meta.archetype.en;
          const tagline = meta.tagline[locale] ?? meta.tagline.en;
          const cardNumber = skill.number || meta.number;
          const orbitPanelId = `discipline-orbit-${meta.key}`;
          const flipActionLabel =
            locale === "id"
              ? `${skill.title} — ${archetypeLabel}. ${isFlipped ? "Klik untuk melihat sisi depan kartu." : "Klik untuk membalik kartu."}`
              : `${skill.title} — ${archetypeLabel}. ${isFlipped ? "Click to show card front." : "Click to flip card."}`;

          const animateTarget =
            isHydrated && isDesktopFan
              ? reducedMotion
                ? { rotate: 0, x: 0, y: isFocused ? -6 : 0, scale: 1 }
                : visualFocusIndex === null
                  ? { rotate: pose.rotate, x: 0, y: pose.y, scale: 1 }
                  : isFocused
                    ? { rotate: 0, x: 0, y: -26, scale: 1.04 }
                    : {
                        rotate: pose.rotate,
                        x: getNeighborShift(index, visualFocusIndex),
                        y: pose.y + 4,
                        scale: 0.99,
                      }
              : isHydrated && isMobileDeck
                ? getMobileFanPose(index, mobileIndex, isOrbiting, reducedMotion)
                : undefined;

          const slotZIndex = isOrbiting
            ? 40
            : isMobileDeck
              ? index === mobileIndex
                ? 30
                : 20 - Math.min(Math.abs(index - mobileIndex), 4)
              : isFocused
                ? 30
                : isFlipped
                  ? 20 + index
                  : 10 + index;

          return (
            <div
              key={`${meta.key}-${cardNumber}-${skill.title}`}
              ref={(node) => {
                slotRefs.current[index] = node;
              }}
              className={`discipline-deck__slot${isFocused ? " is-active" : ""}${isFlipped ? " is-flipped" : ""}${isOrbiting ? " is-orbiting" : ""}${isMobileDeck && index === mobileIndex ? " is-mobile-center" : ""}`}
              data-card-index={index}
              style={{
                zIndex: slotZIndex,
                opacity: isHiddenInactiveMobile ? 0 : undefined,
                pointerEvents: isHiddenInactiveMobile ? "none" : undefined,
                ...(
                  {
                    "--tarot-accent-dark": meta.accentDark,
                    "--tarot-accent-light": meta.accentLight,
                  } as React.CSSProperties
                ),
              }}
            >
              {isOrbitMounted && (
                <DisciplineOrbitRing
                  id={orbitPanelId}
                  cardKey={meta.key}
                  cardTitle={skill.title}
                  cardIndex={index}
                  tools={tools}
                  toolsLabel={t.skills.toolsLabel}
                  isOpen={isOrbiting}
                  reducedMotion={reducedMotion}
                  onExited={() => handleOrbitExited(index)}
                />
              )}

              <motion.article
                key={isDesktopFan ? "fan" : isMobileDeck ? "mobile" : "flat"}
                ref={(node) => {
                  cardRefs.current[index] = node;
                }}
                className={`tarot-card tarot-card--${meta.key}${isFocused ? " is-active" : ""}${isFlipped ? " is-flipped" : ""}${isOrbiting ? " is-orbiting" : ""}`}
                data-tilting="false"
                role="button"
                tabIndex={isHiddenInactiveMobile ? -1 : 0}
                aria-hidden={isHiddenInactiveMobile || undefined}
                aria-pressed={isFlipped}
                aria-label={flipActionLabel}
                style={
                  {
                    "--tarot-accent-dark": meta.accentDark,
                    "--tarot-accent-light": meta.accentLight,
                    "--tarot-ribbon-ink-dark": meta.ribbonInkDark,
                    "--tarot-ribbon-ink-light": meta.ribbonInkLight,
                    transformOrigin: "bottom center",
                    pointerEvents: isHiddenInactiveMobile ? "none" : undefined,
                  } as React.CSSProperties
                }
                initial={
                  isHydrated && isDesktopFan
                    ? reducedMotion
                      ? { rotate: 0, x: 0, y: 0, scale: 1 }
                      : { rotate: pose.rotate, x: 0, y: pose.y, scale: 1 }
                    : isHydrated && isMobileDeck
                      ? getMobileFanPose(index, mobileIndex, isOrbiting, reducedMotion)
                      : false
                }
                animate={animateTarget}
                transition={
                  reducedMotion
                    ? { duration: 0.14, ease: "easeOut" }
                    : DECK_SPRING
                }
                onPointerDown={(event) => handleCardPointerDown(index, event)}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse" && isFineHoverPointer()) {
                    setActiveIndex(index);
                  }
                }}
                onPointerMove={(event) => handlePointerMove(index, event)}
                onPointerUp={(event) => handleCardPointerUp(index, event)}
                onPointerLeave={(event) => handlePointerLeave(index, event)}
                onPointerCancel={(event) => handlePointerLeave(index, event)}
                onFocus={() => {
                  setActiveIndex(index);
                  const pd = pointerDownMetaRef.current;
                  const fromOffCenterPointer =
                    pd !== null &&
                    pd.index === index &&
                    pd.wasOffCenter &&
                    performance.now() - pd.timestamp < 600;
                  // Keep keyboard Tab centering while letting pointer click handle off-center tap without flipping.
                  if (isMobileDeck && index !== mobileIndex && !fromOffCenterPointer) {
                    closeOrbit();
                    setMobileIndex(index);
                  }
                }}
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                    resetCardTilt(index);
                    setActiveIndex((prev) => (prev === index ? null : prev));
                  }
                }}
                onClick={(event) => {
                  if ((event.target as HTMLElement).closest("a, button, .tarot-orbit")) {
                    pointerDownMetaRef.current = null;
                    return;
                  }
                  const pd = pointerDownMetaRef.current;
                  const wasOffCenterOnDown =
                    pd !== null &&
                    pd.index === index &&
                    pd.wasOffCenter &&
                    performance.now() - pd.timestamp < 600;
                  pointerDownMetaRef.current = null;

                  if (performance.now() - suppressClickAtRef.current < 320) {
                    suppressClickAtRef.current = 0;
                    return;
                  }
                  if ((isMobileDeck && index !== mobileIndex) || wasOffCenterOnDown) {
                    closeOrbit();
                    setMobileIndex(index);
                    return;
                  }
                  toggleFlip(meta.key);
                }}
                onKeyDown={(event) => {
                  if (event.target !== event.currentTarget) return;
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    toggleFlip(meta.key);
                  }
                }}
              >
                <div
                  ref={(node) => {
                    tiltRefs.current[index] = node;
                  }}
                  className="tarot-card__tilt"
                >
                  <div className="tarot-card__inner">
                    {/* FRONT FACE — Full-bleed Editorial Board-Game Tarot */}
                    <div
                      className="tarot-card__face tarot-card__face--front"
                      aria-hidden={isFlipped}
                    >
                      <div className="tarot-card__media">
                        {meta.artworkUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={meta.artworkUrl}
                            alt={`${skill.title} — ${archetypeLabel}`}
                            className="tarot-card__artwork"
                            loading="lazy"
                            draggable={false}
                          />
                        ) : (
                          <TarotFrameEmblem variant={meta.key} title={skill.title} />
                        )}
                      </div>

                      {/* Dark readability scrim across the lower ~34% */}
                      <div className="tarot-card__scrim" aria-hidden="true" />

                      {/* Engraved rainbow foil (masked to frame/corners/edge rosette) + crisp diagonal shine band */}
                      <div className="tarot-holo tarot-holo--front" aria-hidden="true">
                        <span className="tarot-holo__shine" />
                        <span
                          className="tarot-holo__foil"
                          style={{ "--lines": frontFoilMask } as React.CSSProperties}
                        />
                      </div>

                      {/* Double pinline inner border & corner accents */}
                      <div className="tarot-card__pinline" aria-hidden="true" />

                      {/* Top-left swallowtail ribbon (stops cleanly above Witch gamepad y:36%) + diamond suit */}
                      <div className="tarot-card__ribbon-stack" aria-hidden="true">
                        <div className="tarot-card__ribbon">
                          <span className="tarot-card__ribbon-num">{cardNumber}</span>
                        </div>
                        <div className="tarot-card__suit-diamond">
                          <TarotSuitIcon suit={meta.suit} />
                        </div>
                      </div>

                      {/* Lower layered plaque confined to the quiet bottom ~28% zone */}
                      <div className="tarot-card__plaque">
                        <TarotCardCrest className="tarot-card__crest" />

                        <div className="tarot-card__banner-row">
                          <span className="tarot-card__banner-pip" aria-hidden="true" />
                          <div className="tarot-card__banner">
                            <span className="tarot-card__archetype">{archetypeLabel}</span>
                          </div>
                          <span className="tarot-card__banner-pip" aria-hidden="true" />
                        </div>

                        <div className="tarot-card__subtitle-bar">
                          <h3 className="tarot-card__title">{skill.title}</h3>
                        </div>

                        <div className="tarot-card__flavor-box">
                          <p className="tarot-card__tagline">{tagline}</p>
                          <div className="tarot-card__explore-row">
                            <button
                              type="button"
                              className={`tarot-card__explore${isOrbiting ? " is-open" : ""}`}
                              tabIndex={isExploreHidden ? -1 : 0}
                              aria-hidden={isExploreHidden}
                              aria-expanded={isOrbiting}
                              aria-controls={orbitPanelId}
                              style={isPeekingMobile ? { pointerEvents: "none" } : undefined}
                              onPointerDown={(event) => event.stopPropagation()}
                              onClick={(event) => {
                                event.stopPropagation();
                                if (isMobileDeck && index !== mobileIndex) {
                                  closeOrbit();
                                  setMobileIndex(index);
                                  return;
                                }
                                toggleOrbit(index);
                              }}
                            >
                              {isOrbiting ? (
                                <>
                                  {t.skills.close}
                                  <X size={12} aria-hidden="true" />
                                </>
                              ) : (
                                <>
                                  {t.skills.explore}
                                  <ArrowRight size={12} aria-hidden="true" />
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* BACK FACE — Strictly zero text, pure symmetrical ornamental SVG */}
                    <div
                      className="tarot-card__face tarot-card__face--back"
                      aria-hidden={!isFlipped}
                    >
                      <TarotCardBackPattern suit={meta.suit} variant={meta.key} />

                      {/* Engraved metallic rainbow foil sweeping through guilloché rosette & celestial linework */}
                      <div className="tarot-holo tarot-holo--back" aria-hidden="true">
                        <span
                          className="tarot-holo__foil"
                          style={{ "--lines": backFoilMask } as React.CSSProperties}
                        />
                        <span className="tarot-holo__shine" />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.article>
            </div>
          );
        })}
      </div>

      {/* Snap-deck indicator dots shown on mobile only */}
      <div className="discipline-deck__dots" role="tablist" aria-label={t.skills.title}>
        {cards.map(({ skill, meta, index }) => (
          <button
            key={meta.key}
            type="button"
            role="tab"
            aria-selected={mobileIndex === index}
            aria-label={skill.title}
            className={`discipline-deck__dot${mobileIndex === index ? " is-active" : ""}`}
            onClick={() => selectMobileCard(index)}
          />
        ))}
      </div>
    </div>
  );
}
