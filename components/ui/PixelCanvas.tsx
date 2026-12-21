"use client";

import { useEffect, useRef } from "react";

type PixelCanvasProps = {
  active: boolean;
  colors?: string[];
  gap?: number;
  speed?: number;
  className?: string;
};

const DEFAULT_COLORS = ["#f8fafc", "#e2e8f0", "#cbd5e1", "#93c5fd"];

class Pixel {
  private width: number;
  private height: number;
  private ctx: CanvasRenderingContext2D;
  private x: number;
  private y: number;
  private color: string;
  private speed: number;
  private size = 0;
  private sizeStep: number;
  private minSize = 0.5;
  private maxSizeInteger = 2;
  private maxSize: number;
  private delay: number;
  private counter = 0;
  private counterStep: number;
  public isIdle = false;
  private isReverse = false;
  private isShimmer = false;

  constructor(
    canvas: HTMLCanvasElement,
    context: CanvasRenderingContext2D,
    x: number,
    y: number,
    color: string,
    speed: number,
    delay: number,
  ) {
    this.width = canvas.width;
    this.height = canvas.height;
    this.ctx = context;
    this.x = x;
    this.y = y;
    this.color = color;
    this.speed = this.getRandomValue(0.1, 0.9) * speed;
    this.sizeStep = Math.random() * 0.4;
    this.maxSize = this.getRandomValue(this.minSize, this.maxSizeInteger);
    this.delay = delay;
    this.counterStep = Math.random() * 4 + (this.width + this.height) * 0.01;
  }

  private getRandomValue(min: number, max: number) {
    return Math.random() * (max - min) + min;
  }

  private draw() {
    const centerOffset = this.maxSizeInteger * 0.5 - this.size * 0.5;
    this.ctx.fillStyle = this.color;
    this.ctx.fillRect(
      this.x + centerOffset,
      this.y + centerOffset,
      this.size,
      this.size,
    );
  }

  appear() {
    this.isIdle = false;

    if (this.counter <= this.delay) {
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

    this.draw();
  }

  disappear() {
    this.isShimmer = false;
    this.counter = 0;

    if (this.size <= 0) {
      this.isIdle = true;
      return;
    } else {
      this.size -= 0.12;
    }

    this.draw();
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

export function PixelCanvas({
  active,
  colors = DEFAULT_COLORS,
  gap = 6,
  speed = 35,
  className = "",
}: PixelCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pixelsRef = useRef<Pixel[]>([]);
  const rafRef = useRef<number | null>(null);
  const timePrevRef = useRef<number>(0);
  const reducedMotionRef = useRef(false);
  const colorsRef = useRef(colors);
  const activeRef = useRef(active);

  useEffect(() => {
    colorsRef.current = colors;
  }, [colors]);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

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
      : Math.max(0, Math.min(100, speed)) * 0.001;

    const getDistanceToCenter = (x: number, y: number) => {
      const dx = x - canvas.width / 2;
      const dy = y - canvas.height / 2;
      return Math.sqrt(dx * dx + dy * dy);
    };

    const createPixels = () => {
      pixelsRef.current = [];
      const palette = colorsRef.current;
      for (let x = 0; x < canvas.width; x += clampedGap) {
        for (let y = 0; y < canvas.height; y += clampedGap) {
          const color = palette[Math.floor(Math.random() * palette.length)];
          const delay = reducedMotionRef.current ? 0 : getDistanceToCenter(x, y);
          pixelsRef.current.push(
            new Pixel(canvas, ctx, x, y, color, clampedSpeed, delay),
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
      canvas.width = width;
      canvas.height = height;
      createPixels();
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
  }, [gap, speed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reducedMotionRef.current) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const mode: "appear" | "disappear" = active ? "appear" : "disappear";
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

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      let allIdle = true;
      for (const pixel of pixelsRef.current) {
        pixel[mode]();
        if (!pixel.isIdle) allIdle = false;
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
  }, [active, colors]);

  return (
    <canvas
      ref={canvasRef}
      className={`pixel-canvas ${className}`}
      aria-hidden="true"
    />
  );
}
