"use client";

import { useEffect, useRef } from "react";
import "./hero-n/hero-n.css";

type HeroNAnatomyProps = {
  active: boolean;
  hasPhoto: boolean;
};

const round2 = (n: number) => Math.round(n * 100) / 100;

// Diagonal centerline endpoints of the N stroke in 2D SVG coordinates.
const DIAG_X0 = 122;
const DIAG_Y0 = 86;
const DIAG_X1 = 238;
const DIAG_Y1 = 236;
const DIAG_DX = DIAG_X1 - DIAG_X0;
const DIAG_DY = DIAG_Y1 - DIAG_Y0;
const DIAG_LEN = round2(Math.hypot(DIAG_DX, DIAG_DY));
const DIAG_ANGLE = round2((Math.atan2(DIAG_DY, DIAG_DX) * 180) / Math.PI);
const DIAG_MX = (DIAG_X0 + DIAG_X1) / 2;
const DIAG_MY = (DIAG_Y0 + DIAG_Y1) / 2;

// Travel amplitude along the diagonal stroke (unit vector * pixels).
const TRAVEL_X = (DIAG_DX / DIAG_LEN) * 42;
const TRAVEL_Y = (DIAG_DY / DIAG_LEN) * 42;

const RULER_TICKS = Array.from({ length: 21 }, (_, i) => ({
  x: 68 + i * 7,
  major: i % 5 === 0,
}));

const DIAG_TICKS = Array.from({ length: 9 }, (_, i) => ({
  t: (i + 1) / 10,
  major: i === 4,
}));

const DIAL_CX = 306;
const DIAL_TICKS = Array.from({ length: 12 }, (_, i) => {
  const angle = (i / 12) * Math.PI * 2;
  const r0 = i % 3 === 0 ? 11 : 13;
  const r1 = 16;
  return {
    x1: round2(DIAL_CX + Math.cos(angle) * r0),
    y1: round2(162 + Math.sin(angle) * r0),
    x2: round2(DIAL_CX + Math.cos(angle) * r1),
    y2: round2(162 + Math.sin(angle) * r1),
    major: i % 3 === 0,
  };
});

const GRID_DOTS: Array<{ x: number; y: number; delay: number }> = [];
for (let row = 0; row < 4; row += 1) {
  for (let col = 0; col < 7; col += 1) {
    GRID_DOTS.push({
      x: 146 + col * 11,
      y: 204 + row * 11,
      delay: ((row * 3 + col) % 7) * 160,
    });
  }
}

export function HeroNAnatomy({ active, hasPhoto }: HeroNAnatomyProps) {
  const carriageRef = useRef<SVGGElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const activeRef = useRef(active);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    const el = carriageRef.current;
    const svg = svgRef.current;
    if (!el || !svg) return;

    const prefersReduced = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) {
      el.setAttribute("transform", "translate(0 0)");
      return;
    }

    let inView = true;
    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.05 },
    );
    observer.observe(svg);

    let raf = 0;
    const start = performance.now();
    let prev = start;
    let smoothWave = activeRef.current ? 0 : Math.sin(0);

    const tick = (now: number) => {
      raf = window.requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0, (now - prev) / 1000));
      prev = now;
      if (!inView) return;
      const elapsed = (now - start) / 1000;
      const targetWave = activeRef.current ? 0 : Math.sin(elapsed * 0.9);
      const lerp = 1 - Math.exp(-dt * 8);
      smoothWave += (targetWave - smoothWave) * lerp;
      const tx = TRAVEL_X * smoothWave;
      const ty = TRAVEL_Y * smoothWave;
      el.setAttribute("transform", `translate(${tx.toFixed(2)} ${ty.toFixed(2)})`);
    };

    raf = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      className={`hero-n-cover ${active ? "is-hovered" : ""} ${hasPhoto ? "has-photo" : ""}`}
      aria-hidden="true"
    >
      <svg
        ref={svgRef}
        className="hero-n-svg"
        viewBox="0 0 360 360"
        role="img"
        aria-label="Flat 2D technical N illustration"
      >
        {/* Outer precision bench plate */}
        <rect className="hn-plate" x="42" y="274" width="276" height="32" rx="6" />
        <rect className="hn-groove" x="48" y="279" width="264" height="22" rx="3.5" />

        {/* Corner screws on plate */}
        {[
          [55, 290],
          [305, 290],
        ].map(([cx, cy], i) => (
          <g key={i}>
            <circle className="hn-screw-ring" cx={cx} cy={cy} r="3.4" />
            <circle className="hn-dot-mid" cx={cx} cy={cy} r="1" />
          </g>
        ))}

        {/* Bottom calibration ruler strip */}
        <rect className="hn-recess" x="65" y="282" width="146" height="16" rx="2.5" />
        {RULER_TICKS.map((tick, i) => (
          <line
            key={i}
            className={tick.major ? "hn-tick-major" : "hn-tick-minor"}
            x1={tick.x}
            y1={tick.major ? 284 : 289}
            x2={tick.x}
            y2={297}
          />
        ))}

        {/* Front engraved nameplate */}
        <rect className="hn-recess" x="220" y="282" width="74" height="16" rx="2.5" />
        <line className="hn-rule-mid" x1="230" y1="287" x2="262" y2="287" />
        <line className="hn-rule-lo" x1="230" y1="291" x2="252" y2="291" />
        <line className="hn-rule-lo" x1="230" y1="294.5" x2="274" y2="294.5" />
        <circle className="hn-dot-mid" cx="225" cy="290" r="1.1" />
        <circle className="hn-dot-mid" cx="289" cy="290" r="1.1" />

        {/* Subtle rear dot matrix between pillars */}
        <g>
          {GRID_DOTS.map((d, i) => (
            <circle
              key={i}
              className="hn-grid-dot"
              cx={d.x}
              cy={d.y}
              r="1.1"
              style={{ animationDelay: `${d.delay}ms` }}
            />
          ))}
        </g>

        {/* Corner framing ticks (minimal instrument registration marks) */}
        <path className="hn-reg" d="M 34 48 L 34 36 L 46 36" />
        <path className="hn-reg" d="M 332 48 L 332 36 L 320 36" />
        <path className="hn-reg" d="M 34 312 L 34 324 L 46 324" />
        <path className="hn-reg" d="M 332 312 L 332 324 L 320 324" />

        {/* Rear low cross-tie & jumper cables */}
        <path className="hn-wire" d="M 102 252 L 102 232 L 160 232" />
        <circle className="hn-wire-end" cx="160" cy="232" r="2.6" />
        <path className="hn-wire" d="M 258 252 L 258 232 L 200 232" />
        <circle className="hn-wire-end" cx="200" cy="232" r="2.6" />
        <rect className="hn-tie" x="122" y="246" width="116" height="10" rx="2" />
        <rect className="hn-coupler" x="166" y="243" width="28" height="16" rx="3" />
        <circle className="hn-dot-mid" cx="173" cy="251" r="1.1" />
        <circle className="hn-dot-mid" cx="187" cy="251" r="1.1" />

        {/* Subtle rear guide line behind diagonal beam */}
        <line className="hn-guide-line" x1={DIAG_X0 + 4} y1={DIAG_Y0 - 6} x2={DIAG_X1 + 4} y2={DIAG_Y1 - 6} />

        {/* === LEFT PILLAR OF N === */}
        {/* Foot flange */}
        <rect className="hn-collar" x="72" y="256" width="60" height="18" rx="4" />
        <circle className="hn-dot-mid" cx="81" cy="265" r="1.3" />
        <circle className="hn-dot-mid" cx="123" cy="265" r="1.3" />
        {/* Lower shaft */}
        <rect className="hn-pillar" x="79" y="172" width="46" height="84" rx="3" />
        <line className="hn-seam" x1="79" y1="224" x2="125" y2="224" />
        <rect className="hn-slot" x="90" y="194" width="24" height="7" rx="3.5" />
        <rect className="hn-slot" x="90" y="236" width="24" height="7" rx="3.5" />
        {/* Mid collar band */}
        <rect className="hn-collar" x="75" y="152" width="54" height="20" rx="3.5" />
        <line className="hn-seam" x1="75" y1="162" x2="129" y2="162" />
        {/* Upper shaft */}
        <rect className="hn-pillar" x="79" y="76" width="46" height="76" rx="3" />
        <line className="hn-seam" x1="79" y1="106" x2="125" y2="106" />
        <rect className="hn-slot" x="90" y="122" width="24" height="7" rx="3.5" />
        <circle className="hn-dot-mid" cx="87" cy="91" r="1.2" />
        <circle className="hn-dot-mid" cx="117" cy="91" r="1.2" />
        {/* Upper cap + mast finial */}
        <rect className="hn-collar" x="75" y="58" width="54" height="18" rx="4" />
        <rect className="hn-collar" x="93" y="49" width="18" height="9" rx="2" />
        <rect className="hn-pillar" x="99" y="34" width="6" height="15" rx="2" />

        {/* === RIGHT PILLAR OF N === */}
        {/* Foot flange */}
        <rect className="hn-collar" x="228" y="256" width="60" height="18" rx="4" />
        <circle className="hn-dot-mid" cx="237" cy="265" r="1.3" />
        <circle className="hn-dot-mid" cx="279" cy="265" r="1.3" />
        {/* Lower shaft */}
        <rect className="hn-pillar" x="235" y="172" width="46" height="84" rx="3" />
        <line className="hn-seam" x1="235" y1="224" x2="281" y2="224" />
        <rect className="hn-slot" x="246" y="194" width="24" height="7" rx="3.5" />
        <rect className="hn-slot" x="246" y="236" width="24" height="7" rx="3.5" />
        {/* Mid collar band */}
        <rect className="hn-collar" x="231" y="152" width="54" height="20" rx="3.5" />
        <line className="hn-seam" x1="231" y1="162" x2="285" y2="162" />
        {/* Upper shaft */}
        <rect className="hn-pillar" x="235" y="76" width="46" height="76" rx="3" />
        <line className="hn-seam" x1="235" y1="106" x2="281" y2="106" />
        <rect className="hn-slot" x="246" y="122" width="24" height="7" rx="3.5" />
        <circle className="hn-dot-mid" cx="243" cy="91" r="1.2" />
        <circle className="hn-dot-mid" cx="273" cy="91" r="1.2" />
        {/* Upper cap + optical beacon */}
        <rect className="hn-collar" x="231" y="58" width="54" height="18" rx="4" />
        <rect className="hn-collar" x="245" y="48" width="26" height="10" rx="2.5" />
        <circle className="hn-beacon-ring" cx="258" cy="40" r="6.5" />
        <circle className="hero-n-beacon-dot" cx="258" cy="40" r="3" />

        {/* === RIGHT-SIDE FLAT ROTARY DIAL / ENCODER === */}
        <rect className="hn-collar" x="284" y="156" width="8" height="12" rx="1.5" />
        <circle className="hn-dial" cx={DIAL_CX} cy="162" r="18" />
        <circle className="hn-dial-inner" cx={DIAL_CX} cy="162" r="10" />
        {DIAL_TICKS.map((t, i) => (
          <line
            key={i}
            className={t.major ? "hn-tick-major" : "hn-tick-minor"}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
          />
        ))}
        <line className="hn-dial-pointer" x1={DIAL_CX} y1="162" x2={DIAL_CX + 9} y2="153" />
        <circle className="hn-dot-hi" cx={DIAL_CX} cy="162" r="2.2" />

        {/* === DIAGONAL STROKE OF N (LIT FOCAL ELEMENT) === */}
        <g transform={`translate(${DIAG_MX} ${DIAG_MY}) rotate(${DIAG_ANGLE})`}>
          {/* Outer lit beam */}
          <rect
            className="hn-diag-beam"
            x={-DIAG_LEN / 2 - 7}
            y={-20}
            width={DIAG_LEN + 14}
            height={40}
            rx="4"
          />
          {/* Inner track channel */}
          <rect
            className="hn-diag-channel"
            x={-DIAG_LEN / 2}
            y={-8.5}
            width={DIAG_LEN}
            height={17}
            rx="2.5"
          />
          {/* Graduation ticks along track */}
          {DIAG_TICKS.map((tick, i) => {
            const x = -DIAG_LEN / 2 + tick.t * DIAG_LEN;
            return (
              <line
                key={i}
                className={tick.major ? "hn-tick-hi" : "hn-tick-minor"}
                x1={x}
                y1={tick.major ? -6.5 : 1}
                x2={x}
                y2={8}
              />
            );
          })}
          {/* End pivot rivets flush on both ends */}
          <circle className="hn-pivot" cx={-DIAG_LEN / 2 + 2} cy="0" r="3" />
          <circle className="hn-pivot" cx={DIAG_LEN / 2 - 2} cy="0" r="3" />
        </g>

        {/* === SLIDING PRECISION CARRIAGE ON DIAGONAL N === */}
        <g ref={carriageRef}>
          <g transform={`translate(${DIAG_MX} ${DIAG_MY}) rotate(${DIAG_ANGLE})`}>
            <rect className="hn-carriage" x="-22" y="-26" width="44" height="52" rx="5" />
            <rect className="hn-carriage-cap" x="-13" y="-18" width="26" height="36" rx="3" />
            {/* Corner hex rivets */}
            <circle className="hn-dot-hi" cx="-16.5" cy="-20.5" r="1.2" />
            <circle className="hn-dot-hi" cx="16.5" cy="-20.5" r="1.2" />
            <circle className="hn-dot-hi" cx="-16.5" cy="20.5" r="1.2" />
            <circle className="hn-dot-hi" cx="16.5" cy="20.5" r="1.2" />
            {/* Focal indicator bar */}
            <line className="hero-n-accent-bar" x1="0" y1="-10" x2="0" y2="10" />
          </g>
        </g>
      </svg>
    </div>
  );
}
