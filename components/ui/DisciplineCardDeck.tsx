"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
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
  tx: number;
  ty: number;
  th: number;
  rafId: number | null;
};

function createInitialTiltState(): CardTiltState {
  return {
    x: REST_X,
    y: REST_Y,
    h: 0,
    tx: REST_X,
    ty: REST_Y,
    th: 0,
    rafId: null,
  };
}

function applyCardHoloVars(el: HTMLElement | null, state: CardTiltState) {
  if (!el) return;
  el.style.setProperty("--x", state.x.toFixed(4));
  el.style.setProperty("--y", state.y.toFixed(4));
  el.style.setProperty("--hover", state.h.toFixed(4));
}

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
const ORBIT_MEDIA_QUERY = "(min-width: 768px)";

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
const subscribeOrbitMedia = createMediaSubscriber(ORBIT_MEDIA_QUERY);

function getDesktopMediaSnapshot() {
  return window.matchMedia(DESKTOP_MEDIA_QUERY).matches;
}

function getOrbitMediaSnapshot() {
  return window.matchMedia(ORBIT_MEDIA_QUERY).matches;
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
  cardIndex,
  tools,
  toolsLabel,
  isOpen,
  reducedMotion,
  onExited,
}: DisciplineOrbitRingProps) {
  const orbitRef = useRef<HTMLDivElement>(null);
  const pillRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const pausedRef = useRef(false);
  const phaseRef = useRef(-Math.PI / 4);
  const speedRef = useRef(ORBIT_ANGULAR_SPEED);
  const progressRef = useRef(reducedMotion ? 1 : 0);
  const isOpenRef = useRef(isOpen);
  const onExitedRef = useRef(onExited);
  const hoveredIdxRef = useRef<number | null>(null);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    onExitedRef.current = onExited;
  }, [onExited]);

  useEffect(() => {
    const count = tools.length;
    const slotEl = orbitRef.current?.parentElement ?? null;
    if (!count || !slotEl) return;

    const tilt = ORBIT_TILTS[cardIndex % ORBIT_TILTS.length];
    const cosTilt = Math.cos(tilt);
    const sinTilt = Math.sin(tilt);
    const countBoost = count >= 7 ? 1.08 : count >= 5 ? 1.03 : 0.98;

    let rafId = 0;
    let lastTime = performance.now();
    let exitFired = false;

    const layoutFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const slotRect = slotEl.getBoundingClientRect();
      const slotW = slotRect.width || 280;
      const slotH = slotRect.height || 392;
      const vw = window.innerWidth || 1280;

      // Measure actual max pill half-width so edge badges never clip the viewport.
      let maxHalfW = 46;
      for (let i = 0; i < count; i++) {
        const el = pillRefs.current[i];
        if (el) {
          const hw = el.offsetWidth / 2;
          if (hw > maxHalfW) maxHalfW = hw;
        }
      }
      maxHalfW = Math.min(maxHalfW, 74);

      const safePad = 14;
      const cardCenterX = slotRect.left + slotW / 2;
      const minCenterX = safePad + maxHalfW;
      const maxCenterX = Math.max(minCenterX, vw - safePad - maxHalfW);

      let rx = Math.min(Math.max(slotW * 0.72 * countBoost, 168), 232);
      let ry = Math.min(Math.max(slotH * 0.25 * countBoost, 88), 118);

      // Gently shrink radius if viewport is tight (e.g. tablet 768px-900px)
      const maxAllowedExtent = Math.max(132, (maxCenterX - minCenterX) / 2);
      const currentExtent = Math.hypot(rx * cosTilt, ry * sinTilt);
      if (currentExtent > maxAllowedExtent) {
        const ratio = maxAllowedExtent / currentExtent;
        rx *= ratio;
        ry = Math.max(78, ry * ratio);
      }

      const finalExtent = Math.hypot(rx * cosTilt, ry * sinTilt);
      let cxShift = 0;
      if (cardCenterX - finalExtent < minCenterX) {
        cxShift = minCenterX - (cardCenterX - finalExtent);
      } else if (cardCenterX + finalExtent > maxCenterX) {
        cxShift = maxCenterX - (cardCenterX + finalExtent);
      }

      const cyBase = vw >= 1024 ? slotH * 0.37 - 24 : slotH * 0.39;

      if (reducedMotion) {
        const staticBaseAngle = -Math.PI / 2 + Math.PI / count;
        for (let i = 0; i < count; i++) {
          const el = pillRefs.current[i];
          if (!el) continue;
          const angle = staticBaseAngle + (i / count) * Math.PI * 2;
          const ex = Math.cos(angle) * rx;
          const ey = Math.sin(angle) * (ry * 1.12);
          const x = cxShift + ex * cosTilt - ey * sinTilt;
          const y = cyBase + ex * sinTilt + ey * cosTilt;
          const isHovered = hoveredIdxRef.current === i;
          el.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), 0) scale(${isHovered ? 1.07 : 0.98})`;
          el.style.opacity = isOpenRef.current ? "1" : "0";
          el.style.zIndex = isHovered ? "20" : "14";
          el.style.pointerEvents = isOpenRef.current ? "auto" : "none";
        }
        if (!isOpenRef.current && !exitFired) {
          exitFired = true;
          onExitedRef.current();
        }
        return;
      }

      // Smooth enter / exit pop progress
      const step = isOpenRef.current ? dt / (ORBIT_ENTER_MS / 1000) : -dt / (ORBIT_EXIT_MS / 1000);
      progressRef.current = Math.min(1, Math.max(0, progressRef.current + step));
      const easedProgress = easeOutCubic(progressRef.current);

      // Smooth pause on hover
      const targetSpeed = pausedRef.current || !isOpenRef.current ? 0 : ORBIT_ANGULAR_SPEED;
      speedRef.current += (targetSpeed - speedRef.current) * Math.min(1, dt * 8);
      phaseRef.current += speedRef.current * dt;

      for (let i = 0; i < count; i++) {
        const el = pillRefs.current[i];
        if (!el) continue;

        const angle = phaseRef.current + (i / count) * Math.PI * 2;
        const ex = Math.cos(angle) * rx * easedProgress;
        const ey = Math.sin(angle) * ry * easedProgress;
        const rawX = cxShift * easedProgress + ex * cosTilt - ey * sinTilt;
        const rawY = cyBase + (ex * sinTilt + ey * cosTilt);

        // Clamp each badge individually against viewport edges so nothing ever clips
        const pillHalfW = Math.min((el.offsetWidth || 92) / 2, 74);
        const minRelX = safePad + pillHalfW - cardCenterX;
        const maxRelX = vw - safePad - pillHalfW - cardCenterX;
        const x = Math.min(maxRelX, Math.max(minRelX, rawX));

        const depth = Math.sin(angle); // -1 (far back) .. +1 (closest front)
        const norm = (depth + 1) / 2; // 0 .. 1
        const isHovered = hoveredIdxRef.current === i;

        const baseScale = isHovered ? 1.12 : 0.78 + norm * 0.28;
        const scale = (0.28 + 0.72 * easedProgress) * baseScale;
        const baseOpacity = isHovered ? 1 : 0.58 + norm * 0.42;
        const opacity = baseOpacity * easedProgress;
        const zIndex = isHovered
          ? 24
          : depth >= 0
            ? 12 + Math.round(norm * 6)
            : 2 + Math.round(norm * 2);

        el.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${rawY.toFixed(1)}px), 0) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(zIndex);
        el.style.pointerEvents =
          isOpenRef.current && (depth >= -0.22 || isHovered) ? "auto" : "none";
        el.dataset.depth = depth >= 0 ? "front" : "back";
      }

      if (!isOpenRef.current && progressRef.current <= 0.001) {
        if (!exitFired) {
          exitFired = true;
          onExitedRef.current();
        }
        return;
      }

      rafId = window.requestAnimationFrame(layoutFrame);
    };

    rafId = window.requestAnimationFrame(layoutFrame);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [cardIndex, cardKey, isOpen, reducedMotion, tools]);

  const handleMouseEnterPill = useCallback((idx: number) => {
    pausedRef.current = true;
    hoveredIdxRef.current = idx;
  }, []);

  const handleMouseLeavePill = useCallback(() => {
    hoveredIdxRef.current = null;
    pausedRef.current = false;
  }, []);

  return (
    <div
      ref={orbitRef}
      id={id}
      className={`tarot-orbit tarot-orbit--${cardKey}${reducedMotion ? " is-static" : ""}`}
      role="list"
      aria-label={`${cardKey} ${toolsLabel}`}
      onPointerDown={(event) => event.stopPropagation()}
      onClick={(event) => event.stopPropagation()}
      onMouseEnter={() => {
        pausedRef.current = true;
      }}
      onMouseLeave={() => {
        hoveredIdxRef.current = null;
        pausedRef.current = false;
      }}
    >
      {tools.map((item, idx) => (
        <span
          key={item}
          ref={(node) => {
            pillRefs.current[idx] = node;
          }}
          role="listitem"
          className="tarot-orbit__pill"
          style={getToolAccentVars(item)}
          onMouseEnter={() => handleMouseEnterPill(idx)}
          onMouseLeave={handleMouseLeavePill}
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
  const isOrbitViewport = useSyncExternalStore(
    subscribeOrbitMedia,
    getOrbitMediaSnapshot,
    getServerFalse,
  );
  const [mobileIndex, setMobileIndex] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const tiltStatesRef = useRef<CardTiltState[]>([]);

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
        const el = cardRefs.current[index];
        if (!el) {
          state.rafId = null;
          return;
        }

        state.x += (state.tx - state.x) * LERP_FACTOR;
        state.y += (state.ty - state.y) * LERP_FACTOR;
        state.h += (state.th - state.h) * LERP_FACTOR;

        const settled =
          Math.abs(state.tx - state.x) <= SETTLE_EPSILON &&
          Math.abs(state.ty - state.y) <= SETTLE_EPSILON &&
          Math.abs(state.th - state.h) <= SETTLE_EPSILON;

        if (settled) {
          state.x = state.tx;
          state.y = state.ty;
          state.h = state.th;
          applyCardHoloVars(el, state);
          if (state.th === 0) {
            el.dataset.tilting = "false";
          }
          state.rafId = null;
          return;
        }

        applyCardHoloVars(el, state);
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
      const el = cardRefs.current[index];
      if (el) {
        el.dataset.tilting = "false";
      }
      if (reducedMotion) {
        if (state.rafId !== null) {
          window.cancelAnimationFrame(state.rafId);
          state.rafId = null;
        }
        state.x = REST_X;
        state.y = REST_Y;
        state.h = 0;
        applyCardHoloVars(el, state);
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
        if (!isDesktopFan && deckRef.current) {
          const slot = slotRefs.current[index];
          if (slot && window.innerWidth < 640) {
            slot.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
            setMobileIndex(index);
          }
        }
        return index;
      });
    },
    [isDesktopFan],
  );

  // Close orbit on Escape or click outside active slot / orbit bar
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
      const mobileTray = wrapRef.current?.querySelector(".discipline-orbit-tray");
      if (mobileTray && mobileTray.contains(target)) return;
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

  const handlePointerMove = useCallback(
    (index: number, event: React.PointerEvent<HTMLElement>) => {
      if (reducedMotion || event.pointerType !== "mouse" || !isFineHoverPointer()) return;
      const el = cardRefs.current[index];
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const nx = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
      const ny = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));

      const state = getTiltState(index);
      state.tx = nx;
      state.ty = ny;
      state.th = 1;
      el.dataset.tilting = "true";
      startTiltLoop(index);
    },
    [getTiltState, reducedMotion, startTiltLoop],
  );

  const handlePointerLeave = useCallback(
    (index: number) => {
      resetCardTilt(index);
      setActiveIndex((prev) => (prev === index ? null : prev));
    },
    [resetCardTilt],
  );

  const handleDeckScroll = useCallback(() => {
    const el = deckRef.current;
    if (!el || isDesktopFan) return;
    const slots = el.querySelectorAll<HTMLElement>(".discipline-deck__slot");
    if (!slots.length) return;
    const centerX = el.scrollLeft + el.clientWidth / 2;
    let closest = 0;
    let minDist = Number.POSITIVE_INFINITY;
    slots.forEach((slot, idx) => {
      const slotCenter = slot.offsetLeft + slot.offsetWidth / 2;
      const dist = Math.abs(slotCenter - centerX);
      if (dist < minDist) {
        minDist = dist;
        closest = idx;
      }
    });
    setMobileIndex(closest);
  }, [isDesktopFan]);

  const scrollToCard = useCallback((idx: number) => {
    const el = deckRef.current;
    if (!el) return;
    const slot = el.querySelectorAll<HTMLElement>(".discipline-deck__slot")[idx];
    if (slot) {
      slot.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      setMobileIndex(idx);
    }
  }, []);

  const visualFocusIndex = orbitIndex !== null ? orbitIndex : activeIndex;
  const activeOrbitCard = orbitIndex !== null ? cards[orbitIndex] ?? null : null;

  return (
    <div
      ref={wrapRef}
      className={`discipline-deck-wrap${orbitIndex !== null ? " has-orbit" : ""}`}
      data-ready={isHydrated ? "true" : "false"}
      data-fan-active={isDesktopFan ? "true" : "false"}
    >
      <div
        ref={deckRef}
        className={`discipline-deck${orbitIndex !== null ? " has-orbit" : ""}`}
        role="region"
        aria-label={t.skills.title}
        onScroll={handleDeckScroll}
      >
        {cards.map(({ skill, index, meta, tools, pose, frontFoilMask, backFoilMask }) => {
          const isOrbiting = orbitIndex === index;
          const isOrbitMounted = isHydrated && isOrbitViewport && mountedOrbitIndex === index;
          const isFocused = visualFocusIndex === index;
          const isFlipped = Boolean(flippedKeys[meta.key]);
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
              : undefined;

          return (
            <div
              key={`${meta.key}-${cardNumber}-${skill.title}`}
              ref={(node) => {
                slotRefs.current[index] = node;
              }}
              className={`discipline-deck__slot${isFocused ? " is-active" : ""}${isFlipped ? " is-flipped" : ""}${isOrbiting ? " is-orbiting" : ""}`}
              data-card-index={index}
              style={{
                zIndex: isOrbiting ? 40 : isFocused ? 30 : isFlipped ? 20 + index : 10 + index,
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
                  cardIndex={index}
                  tools={tools}
                  toolsLabel={t.skills.toolsLabel}
                  isOpen={isOrbiting}
                  reducedMotion={reducedMotion}
                  onExited={() => handleOrbitExited(index)}
                />
              )}

              <motion.article
                key={isDesktopFan ? "fan" : "flat"}
                ref={(node) => {
                  cardRefs.current[index] = node;
                }}
                className={`tarot-card tarot-card--${meta.key}${isFocused ? " is-active" : ""}${isFlipped ? " is-flipped" : ""}${isOrbiting ? " is-orbiting" : ""}`}
                data-tilting="false"
                role="button"
                tabIndex={0}
                aria-pressed={isFlipped}
                aria-label={flipActionLabel}
                style={
                  {
                    "--tarot-accent-dark": meta.accentDark,
                    "--tarot-accent-light": meta.accentLight,
                    "--tarot-ribbon-ink-dark": meta.ribbonInkDark,
                    "--tarot-ribbon-ink-light": meta.ribbonInkLight,
                    transformOrigin: "bottom center",
                  } as React.CSSProperties
                }
                initial={
                  isHydrated && isDesktopFan
                    ? reducedMotion
                      ? { rotate: 0, x: 0, y: 0, scale: 1 }
                      : { rotate: pose.rotate, x: 0, y: pose.y, scale: 1 }
                    : false
                }
                animate={animateTarget}
                transition={
                  reducedMotion
                    ? { duration: 0.14, ease: "easeOut" }
                    : DECK_SPRING
                }
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse" && isFineHoverPointer()) {
                    setActiveIndex(index);
                  }
                }}
                onPointerMove={(event) => handlePointerMove(index, event)}
                onPointerLeave={() => handlePointerLeave(index)}
                onPointerCancel={() => handlePointerLeave(index)}
                onFocus={() => setActiveIndex(index)}
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                    resetCardTilt(index);
                    setActiveIndex((prev) => (prev === index ? null : prev));
                  }
                }}
                onClick={(event) => {
                  if ((event.target as HTMLElement).closest("a, button")) return;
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
                <div className="tarot-card__tilt">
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
                              tabIndex={isFlipped ? -1 : 0}
                              aria-hidden={isFlipped}
                              aria-expanded={isOrbiting}
                              aria-controls={isOrbitViewport ? orbitPanelId : `${orbitPanelId}-tray`}
                              onClick={(event) => {
                                event.stopPropagation();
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

      {/* Subtle snap-deck indicator dots shown on mobile only */}
      <div className="discipline-deck__dots" aria-hidden="true">
        {cards.map(({ meta, index }) => (
          <button
            key={meta.key}
            type="button"
            tabIndex={-1}
            className={`discipline-deck__dot${mobileIndex === index ? " is-active" : ""}`}
            onClick={() => scrollToCard(index)}
          />
        ))}
      </div>

      {/* Mobile & compact tablet (< 768px): clean animated pill tray with zero overflow */}
      <AnimatePresence mode="wait">
        {isHydrated && !isOrbitViewport && activeOrbitCard && (
          <motion.div
            key={`tray-${activeOrbitCard.meta.key}`}
            id={`discipline-orbit-${activeOrbitCard.meta.key}-tray`}
            className="discipline-orbit-tray"
            role="region"
            aria-label={`${activeOrbitCard.skill.title} ${t.skills.toolsLabel}`}
            style={
              {
                "--tarot-accent-dark": activeOrbitCard.meta.accentDark,
                "--tarot-accent-light": activeOrbitCard.meta.accentLight,
              } as React.CSSProperties
            }
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            transition={{ duration: reducedMotion ? 0.1 : 0.24, ease: "easeOut" }}
          >
            <div className="discipline-orbit-tray__head">
              <div className="discipline-orbit-tray__title">
                <span className="discipline-orbit-tray__dot" aria-hidden="true" />
                <strong>{activeOrbitCard.skill.title}</strong>
                <span className="discipline-orbit-tray__count">
                  {activeOrbitCard.tools.length} {t.skills.toolsLabel}
                </span>
              </div>
              <button
                type="button"
                className="discipline-orbit-tray__close"
                onClick={closeOrbit}
                aria-label={t.skills.close}
              >
                {t.skills.close}
                <X size={12} aria-hidden="true" />
              </button>
            </div>
            <div className="discipline-orbit-tray__pills" role="list">
              {activeOrbitCard.tools.map((item, idx) => (
                <motion.span
                  key={item}
                  role="listitem"
                  className="tarot-orbit__pill tarot-orbit__pill--tray"
                  style={getToolAccentVars(item)}
                  initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.86, y: 6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{
                    duration: reducedMotion ? 0.08 : 0.22,
                    delay: reducedMotion ? 0 : idx * 0.03,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <ToolIcon name={item} size={13} className="tarot-orbit__icon" />
                  <span className="tarot-orbit__label">{item}</span>
                </motion.span>
              ))}
            </div>
            <div className="discipline-orbit-tray__foot">
              <a href="#projects" className="discipline-orbit-tray__link">
                {t.skills.viewProjects}
                <ArrowRight size={12} aria-hidden="true" />
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
