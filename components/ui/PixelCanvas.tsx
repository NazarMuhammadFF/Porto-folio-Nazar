"use client";

import { useEffect, useRef } from "react";

type PixelCanvasProps = {
  active: boolean;
  colors?: string[];
  gap?: number;
  maxSize?: number;
  speed?: number;
  revealSrc?: string | null;
  className?: string;
};

const DEFAULT_COLORS = ["#f8fafc", "#e2e8f0", "#cbd5e1", "#93c5fd"];

class Pixel {
  private ctx: CanvasRenderingContext2D;
  private x: number;
  private y: number;
  private color: string;
  private speed: number;
  private size = 0;
  private sizeStep: number;
  private minSize: number;
  private maxSizeInteger: number;
  private maxSize: number;
  private revealDelay: number;
  private hideDelay: number;
  private counter = 0;
  private counterStep: number;
  private revealStep: number;
  private hideStep: number;
  private cellSize: number;
  public isIdle = true;
  private isReverse = false;
  private isShimmer = false;

  constructor(
    width: number,
    height: number,
    context: CanvasRenderingContext2D,
    x: number,
    y: number,
    color: string,
    speed: number,
    revealDelay: number,
    hideDelay: number,
    cellSize: number,
    maxSizeInteger: number,
  ) {
    this.ctx = context;
    this.x = x;
    this.y = y;
    this.color = color;
    this.cellSize = cellSize;
    this.speed = this.getRandomValue(0.15, 0.9) * speed;
    this.maxSizeInteger = Math.max(2, maxSizeInteger);
    this.minSize = Math.max(1.5, this.maxSizeInteger * 0.35);
    this.sizeStep = this.getRandomValue(0.18, 0.42) * (this.maxSizeInteger / 3);
    this.maxSize = this.getRandomValue(this.minSize, this.maxSizeInteger);
    this.revealDelay = revealDelay;
    this.hideDelay = hideDelay;
    const scaleFactor = Math.max(1, (width + height) * 0.01);
    this.counterStep = Math.random() * 2.2 + scaleFactor * 0.55;
    this.revealStep = this.getRandomValue(0.55, 0.95) * (cellSize / 11);
    this.hideStep = this.getRandomValue(0.65, 1.1) * (cellSize / 10);
  }

  private getRandomValue(min: number, max: number) {
    return Math.random() * (max - min) + min;
  }

  private drawSquare(dim: number, box: number, fillStyle?: string) {
    const clamped = Math.max(0, Math.min(box + 1.2, dim));
    if (clamped <= 0.05) return;
    const offset = (box - clamped) * 0.5;
    if (fillStyle) this.ctx.fillStyle = fillStyle;
    this.ctx.fillRect(this.x + offset, this.y + offset, clamped, clamped);
  }

  appearShimmer() {
    this.isIdle = false;
    if (this.counter <= this.revealDelay) {
      this.counter += this.counterStep;
      return;
    }
    if (this.size >= this.maxSize) {
      this.isShimmer = true;
    }
    if (this.isShimmer) {
      this.shimmer();
    } else {
      this.size += this.sizeStep;
    }
    this.drawSquare(this.size, this.cellSize, this.color);
  }

  disappearShimmer() {
    this.isShimmer = false;
    this.counter = 0;
    if (this.size <= 0) {
      this.isIdle = true;
      return;
    }
    this.size -= Math.max(0.25, this.maxSizeInteger * 0.06);
    this.drawSquare(this.size, this.cellSize, this.color);
  }

  appearReveal() {
    this.isIdle = false;
    if (this.counter <= this.revealDelay) {
      this.counter += this.counterStep;
      if (this.size > 0) this.drawSquare(this.size, this.cellSize);
      return;
    }
    if (this.size < this.cellSize + 1) {
      this.size = Math.min(this.cellSize + 1, this.size + this.revealStep);
    }
    // Slight bleed (+1) removes subpixel hairline seams between growing tiles.
    this.drawSquare(this.size, this.cellSize);
  }

  disappearReveal() {
    if (this.counter > this.hideDelay) {
      this.counter -= this.counterStep * 1.15;
      this.drawSquare(this.size, this.cellSize);
      return;
    }
    if (this.size <= 0) {
      this.isIdle = true;
      return;
    }
    this.size = Math.max(0, this.size - this.hideStep);
    this.drawSquare(this.size, this.cellSize);
  }

  getRatio(): number {
    return Math.max(0, Math.min(1, this.size / Math.max(1, this.cellSize)));
  }

  drawHighlight(color: string, alpha: number) {
    if (alpha <= 0.02) return;
    this.ctx.save();
    this.ctx.globalAlpha = alpha;
    this.ctx.fillStyle = color;
    this.drawSquare(this.size, this.cellSize);
    this.ctx.restore();
  }

  resetCounter() {
    this.counter = 0;
  }

  setFullReveal() {
    this.size = this.cellSize + 1;
    this.counter = this.revealDelay;
    this.isIdle = false;
    this.isReverse = false;
  }

  private shimmer() {
    if (this.size >= this.maxSize) {
      this.isReverse = true;
    } else if (this.size <= this.minSize) {
      this.isReverse = false;
    }
    if (this.isReverse) {
      this.size -= this.speed;
    } else {
      this.size += this.speed;
    }
  }
}

/** Draw image with object-fit: cover and object-position: top center. */
function drawImageCoverTop(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  width: number,
  height: number,
) {
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const boxRatio = width / Math.max(1, height);
  let dw = width;
  let dh = height;
  let dx = 0;
  let dy = 0;

  if (imgRatio > boxRatio) {
    dh = height;
    dw = height * imgRatio;
    dx = (width - dw) / 2;
    dy = 0;
  } else {
    dw = width;
    dh = width / imgRatio;
    dx = 0;
    dy = 0; // top-aligned so portrait faces stay well-framed
  }
  ctx.drawImage(img, dx, dy, dw, dh);
}

export function PixelCanvas({
  active,
  colors = DEFAULT_COLORS,
  gap = 12,
  maxSize = 6,
  speed = 24,
  revealSrc = null,
  className = "",
}: PixelCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pixelsRef = useRef<Pixel[]>([]);
  const rafRef = useRef<number | null>(null);
  const timePrevRef = useRef<number>(0);
  const reducedMotionRef = useRef(false);
  const colorsRef = useRef(colors);
  const sizeRef = useRef({ width: 0, height: 0 });
  const imgRef = useRef<HTMLImageElement | null>(null);
  const imgLoadedRef = useRef(false);
  const prevActiveRef = useRef(active);
  const settledRevealRef = useRef(false);

  useEffect(() => {
    colorsRef.current = colors;
  }, [colors]);

  // Preload reveal photo cleanly for pixel-masked canvas draw.
  useEffect(() => {
    imgLoadedRef.current = false;
    imgRef.current = null;
    if (!revealSrc) return;

    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      imgRef.current = img;
      imgLoadedRef.current = true;
    };
    img.src = revealSrc;
  }, [revealSrc]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    reducedMotionRef.current =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const clampedGap = Math.max(4, Math.min(50, Math.floor(gap)));
    const clampedSpeed = reducedMotionRef.current
      ? 0
      : Math.max(0, Math.min(100, speed)) * 0.0012;

    const createPixels = (width: number, height: number) => {
      pixelsRef.current = [];
      const palette = colorsRef.current;
      const maxDist = Math.hypot(width / 2, height / 2) || 1;
      for (let x = 0; x < width; x += clampedGap) {
        for (let y = 0; y < height; y += clampedGap) {
          const color = palette[Math.floor(Math.random() * palette.length)];
          // Organic pixel wave: mix radial bias, diagonal drift, and per-tile randomness so it never reads as a smooth circle.
          const nx = (x - width / 2) / (width / 2 || 1);
          const ny = (y - height / 2) / (height / 2 || 1);
          const distNorm = Math.hypot(x - width / 2, y - height / 2) / maxDist;
          const diagBias = (nx + ny) * 0.14;
          const wave = Math.max(0, distNorm * 0.52 + diagBias + Math.random() * 0.62);
          const revealDelay = reducedMotionRef.current ? 0 : wave * 280;
          const hideDelay = reducedMotionRef.current ? 0 : Math.random() * 140 + (1 - distNorm) * 90;
          pixelsRef.current.push(
            new Pixel(
              width,
              height,
              ctx,
              x,
              y,
              color,
              clampedSpeed,
              revealDelay,
              hideDelay,
              clampedGap,
              maxSize,
            ),
          );
        }
      }
    };

    let lastWidth = 0;
    let lastHeight = 0;
    let resizeRaf: number | null = null;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));
      if (width === lastWidth && height === lastHeight) return;
      lastWidth = width;
      lastHeight = height;
      sizeRef.current = { width, height };
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createPixels(width, height);
      if (settledRevealRef.current && imgRef.current && !reducedMotionRef.current) {
        for (const pixel of pixelsRef.current) {
          pixel.setFullReveal();
        }
        drawImageCoverTop(ctx, imgRef.current, width, height);
      }
    };

    resize();
    const ro = new ResizeObserver(() => {
      if (resizeRaf !== null) window.cancelAnimationFrame(resizeRaf);
      resizeRaf = window.requestAnimationFrame(() => {
        resizeRaf = null;
        resize();
      });
    });
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    return () => {
      ro.disconnect();
      if (resizeRaf !== null) {
        window.cancelAnimationFrame(resizeRaf);
        resizeRaf = null;
      }
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [gap, maxSize, speed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (reducedMotionRef.current) {
      const { width, height } = sizeRef.current;
      ctx.clearRect(0, 0, width, height);
      return;
    }

    const mode: "appear" | "disappear" = active ? "appear" : "disappear";
    if (!active) {
      settledRevealRef.current = false;
    }
    if (prevActiveRef.current !== active) {
      prevActiveRef.current = active;
      if (active) {
        for (const px of pixelsRef.current) px.resetCounter();
      }
    }

    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    const timeInterval = 1000 / 60;
    timePrevRef.current = performance.now();

    const animate = () => {
      rafRef.current = window.requestAnimationFrame(animate);

      const timeNow = performance.now();
      const timePassed = timeNow - timePrevRef.current;
      if (timePassed < timeInterval) return;
      timePrevRef.current = timeNow - (timePassed % timeInterval);

      const { width, height } = sizeRef.current;
      ctx.clearRect(0, 0, width, height);

      const useReveal = Boolean(revealSrc && imgLoadedRef.current && imgRef.current);

      if (useReveal && imgRef.current) {
        // Track whether every tile has completely filled in (appear) or collapsed (disappear).
        let allFilled = true;
        let allIdle = true;

        // Pass 1: draw growing/shrinking pixel squares as the mosaic mask.
        ctx.save();
        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = "#ffffff";
        for (const pixel of pixelsRef.current) {
          if (mode === "appear") {
            pixel.appearReveal();
            if (pixel.getRatio() < 1) allFilled = false;
          } else {
            allFilled = false;
            pixel.disappearReveal();
            if (!pixel.isIdle) allIdle = false;
          }
        }

        // Once settled in appear mode, draw one clean uninterrupted photo with zero grid lines!
        if (mode === "appear" && allFilled) {
          settledRevealRef.current = true;
          ctx.restore();
          ctx.clearRect(0, 0, width, height);
          ctx.globalCompositeOperation = "source-over";
          drawImageCoverTop(ctx, imgRef.current, width, height);
          if (rafRef.current !== null) {
            window.cancelAnimationFrame(rafRef.current);
            rafRef.current = null;
          }
          return;
        }

        // Pass 2: paint the portrait strictly inside those exact pixel squares.
        ctx.globalCompositeOperation = "source-in";
        drawImageCoverTop(ctx, imgRef.current, width, height);
        ctx.restore();

        // Pass 3: subtle pixel flash only on actively transitioning tiles.
        const palette = colorsRef.current;
        for (let i = 0; i < pixelsRef.current.length; i += 1) {
          const px = pixelsRef.current[i];
          const r = px.getRatio();
          if (r > 0.08 && r < 0.85) {
            px.drawHighlight(palette[i % palette.length], (1 - Math.abs(r - 0.5) * 2) * 0.22);
          }
        }

        if (allIdle && mode === "disappear" && rafRef.current !== null) {
          window.cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
        return;
      }

      // No photo mode: bold chunky shimmering pixels.
      let allIdle = true;
      for (const pixel of pixelsRef.current) {
        if (mode === "appear") {
          pixel.appearShimmer();
          allIdle = false;
        } else {
          pixel.disappearShimmer();
          if (!pixel.isIdle) allIdle = false;
        }
      }

      if (allIdle && mode === "disappear" && rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(animate);

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [active, colors, revealSrc]);

  return (
    <canvas
      ref={canvasRef}
      className={`pixel-canvas ${className}`}
      aria-hidden="true"
    />
  );
}
