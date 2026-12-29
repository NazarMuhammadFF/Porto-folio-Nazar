import { useId } from "react";
import type { DisciplineCardKey, TarotSuit } from "../../data/disciplineDeck";

/** Crisp geometric suit icon used in the top-left and inverted bottom-right corners. */
export function TarotSuitIcon({
  suit,
  className = "",
}: {
  suit: TarotSuit;
  className?: string;
}) {
  return (
    <svg
      className={`tarot-suit ${className}`.trim()}
      viewBox="0 0 16 16"
      width="12"
      height="12"
      aria-hidden="true"
      focusable="false"
    >
      {suit === "star" && (
        <path
          d="M8 1.2 L9.55 6.45 L14.8 8 L9.55 9.55 L8 14.8 L6.45 9.55 L1.2 8 L6.45 6.45 Z"
          fill="currentColor"
        />
      )}
      {suit === "diamond" && (
        <g fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round">
          <path d="M8 1.5 L14 8 L8 14.5 L2 8 Z" />
          <circle cx="8" cy="8" r="1.4" fill="currentColor" stroke="none" />
        </g>
      )}
      {suit === "eye" && (
        <g fill="none" stroke="currentColor" strokeWidth="1.2">
          <circle cx="8" cy="8" r="5.6" />
          <circle cx="8" cy="8" r="2.2" fill="currentColor" stroke="none" />
        </g>
      )}
      {suit === "prism" && (
        <g fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round">
          <path d="M8 1.6 L14.2 8 L8 14.4 L1.8 8 Z" />
          <path d="M8 4.4 L11.4 8 L8 11.6 L4.6 8 Z" fill="currentColor" stroke="none" />
        </g>
      )}
    </svg>
  );
}

function FourPointStar({ cx, cy, r, className }: { cx: number; cy: number; r: number; className?: string }) {
  const ir = r * 0.24;
  return (
    <path
      d={`M ${cx} ${cy - r} L ${cx + ir} ${cy - ir} L ${cx + r} ${cy} L ${cx + ir} ${cy + ir} L ${cx} ${cy + r} L ${cx - ir} ${cy + ir} L ${cx - r} ${cy} L ${cx - ir} ${cy - ir} Z`}
      className={className}
    />
  );
}

function WitchGamepadMotif() {
  return (
    <g className="tarot-emblem__motif">
      {/* Subtle orbital magic arc behind the hat & controller */}
      <ellipse
        cx="110"
        cy="128"
        rx="68"
        ry="24"
        transform="rotate(-14 110 128)"
        className="tarot-emblem__line-soft"
        strokeDasharray="2.5 4.5"
      />

      {/* Pointed witch hat floating above controller */}
      <g>
        {/* Hat shadow aura */}
        <path
          d="M112 52 C104 68, 92 88, 86 106 C100 109, 124 109, 138 105 C132 88, 124 72, 126 57 C121 55, 116 52, 112 52 Z"
          className="tarot-emblem__fill-accent-soft"
        />
        {/* Hat crown silhouette */}
        <path
          d="M126 56 C115 51, 102 64, 91 102 C103 107, 121 107, 134 102 C129 86, 123 73, 126 56 Z"
          className="tarot-emblem__fill-body tarot-emblem__stroke-gold"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        {/* Gently bent brim */}
        <path
          d="M66 107 C82 97, 138 96, 155 106 C140 118, 81 119, 66 107 Z"
          className="tarot-emblem__fill-body tarot-emblem__stroke-gold"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        {/* Band & brass buckle */}
        <path
          d="M91 97 C104 102, 121 102, 133 97 L135 103 C121 108, 103 108, 89 103 Z"
          className="tarot-emblem__fill-accent"
        />
        <rect
          x="106"
          y="97.5"
          width="10"
          height="7.5"
          rx="1.2"
          className="tarot-emblem__fill-body tarot-emblem__stroke-gold"
          strokeWidth="1"
        />
        {/* Dangling star charm */}
        <line x1="126" y1="56" x2="136" y2="70" className="tarot-emblem__line-gold" />
        <FourPointStar cx={136} cy={74} r={4.8} className="tarot-emblem__fill-gold" />
      </g>

      {/* Subtle tether line connecting hat and controller */}
      <line
        x1="110"
        y1="120"
        x2="110"
        y2="138"
        className="tarot-emblem__line-soft"
        strokeDasharray="2 3"
      />
      <circle cx="110" cy="129" r="2.1" className="tarot-emblem__fill-gold" />

      {/* Classic symmetrical gamepad */}
      <g>
        <path
          d="M72 146 C60 146, 52 158, 54 176 C55 186, 62 192, 69 189 C76 186, 82 178, 88 176 L132 176 C138 178, 144 186, 151 189 C158 192, 165 186, 166 176 C168 158, 160 146, 148 146 Z"
          className="tarot-emblem__fill-body tarot-emblem__stroke-gold"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        {/* Inner engraved bezel */}
        <path
          d="M75 150 C66 150, 60 159, 61 171 L159 171 C160 159, 154 150, 145 150 Z"
          className="tarot-emblem__line-soft"
        />
        {/* D-Pad */}
        <path
          d="M77 155 h6 v5.5 h5.5 v6 h-5.5 v5.5 h-6 v-5.5 h-5.5 v-6 h5.5 Z"
          className="tarot-emblem__fill-accent-soft tarot-emblem__stroke-gold"
          strokeWidth="0.95"
          strokeLinejoin="round"
        />
        <circle cx="80" cy="163.5" r="1.4" className="tarot-emblem__fill-gold" />
        {/* Center select/start diamonds */}
        <rect x="103" y="160.5" width="4.5" height="2" rx="1" className="tarot-emblem__fill-gold" opacity="0.8" />
        <rect x="112.5" y="160.5" width="4.5" height="2" rx="1" className="tarot-emblem__fill-gold" opacity="0.8" />
        {/* Action button cluster */}
        <circle cx="140" cy="156" r="2.7" className="tarot-emblem__fill-body tarot-emblem__stroke-gold" strokeWidth="0.9" />
        <circle cx="133" cy="163" r="2.7" className="tarot-emblem__fill-body tarot-emblem__stroke-gold" strokeWidth="0.9" />
        <circle cx="147" cy="163" r="2.7" className="tarot-emblem__fill-accent" />
        <circle cx="140" cy="170" r="2.7" className="tarot-emblem__fill-accent" />
      </g>

      {/* Celestial accents */}
      <FourPointStar cx={58} cy={76} r={5} className="tarot-emblem__fill-gold" />
      <FourPointStar cx={162} cy={84} r={3.6} className="tarot-emblem__fill-accent" />
      <circle cx="64" cy="128" r="1.8" className="tarot-emblem__fill-accent" />
      <circle cx="156" cy="134" r="1.6" className="tarot-emblem__fill-gold" />
    </g>
  );
}

function AlchemistCompassPrismMotif() {
  return (
    <g className="tarot-emblem__motif">
      {/* Golden ratio concentric reticles */}
      <circle cx="110" cy="132" r="56" className="tarot-emblem__line-soft" />
      <circle cx="110" cy="132" r="42" className="tarot-emblem__line-soft" strokeDasharray="2 4" />
      <line x1="48" y1="132" x2="172" y2="132" className="tarot-emblem__line-soft" />
      <line x1="110" y1="62" x2="110" y2="196" className="tarot-emblem__line-soft" />

      {/* Refracted rays escaping the prism */}
      <line x1="56" y1="142" x2="95" y2="133" className="tarot-emblem__line-gold" opacity="0.7" />
      <line x1="125" y1="129" x2="165" y2="114" className="tarot-emblem__line-accent" />
      <line x1="127" y1="134" x2="168" y2="132" className="tarot-emblem__line-gold" />
      <line x1="128" y1="139" x2="163" y2="152" className="tarot-emblem__line-accent" opacity="0.75" />

      {/* Drafting compass legs */}
      <g>
        <path
          d="M110 64 L71 186"
          className="tarot-emblem__stroke-gold"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M110 64 L149 186"
          className="tarot-emblem__stroke-gold"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        {/* Compass caliper arc bar */}
        <path
          d="M84 156 Q110 166 136 156"
          className="tarot-emblem__line-gold"
          strokeWidth="1.2"
        />
        <circle cx="110" cy="161" r="2.8" className="tarot-emblem__fill-body tarot-emblem__stroke-gold" strokeWidth="1" />
        {/* Compass hinge crown */}
        <circle cx="110" cy="64" r="6.8" className="tarot-emblem__fill-body tarot-emblem__stroke-gold" strokeWidth="1.3" />
        <circle cx="110" cy="64" r="2.6" className="tarot-emblem__fill-accent" />
        <rect x="108" y="51" width="4" height="6.5" rx="1.6" className="tarot-emblem__fill-gold" />
      </g>

      {/* Faceted alchemical prism */}
      <g>
        <polygon
          points="110,98 142,152 78,152"
          className="tarot-emblem__fill-body tarot-emblem__stroke-gold"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        {/* Inner lit facet */}
        <polygon
          points="110,98 142,152 110,141"
          className="tarot-emblem__fill-accent-soft"
        />
        <polygon
          points="110,111 128,144 92,144"
          className="tarot-emblem__line-accent"
        />
        <line x1="110" y1="98" x2="110" y2="141" className="tarot-emblem__line-soft" />
        <line x1="78" y1="152" x2="110" y2="141" className="tarot-emblem__line-soft" />
        <circle cx="110" cy="132" r="3" className="tarot-emblem__fill-accent" />
      </g>

      {/* Subtle corner alchemical pips */}
      <FourPointStar cx={66} cy={84} r={4} className="tarot-emblem__fill-gold" />
      <FourPointStar cx={154} cy={88} r={3.4} className="tarot-emblem__fill-accent" />
      <circle cx="110" cy="193" r="2.2" className="tarot-emblem__fill-gold" />
    </g>
  );
}

function OracleOrbConstellationMotif() {
  const nodes: [number, number, number][] = [
    [110, 96, 2.5],
    [88, 108, 2.2],
    [132, 108, 2.2],
    [82, 130, 2.1],
    [138, 130, 2.1],
    [94, 150, 2.3],
    [126, 150, 2.3],
    [110, 159, 2.2],
  ];
  const links: [number, number][] = [
    [0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 6], [5, 7], [6, 7],
    [1, 2], [5, 6], [0, 3], [0, 4], [1, 5], [2, 6],
  ];

  return (
    <g className="tarot-emblem__motif">
      {/* Radiant crown halo */}
      {[ -60, -30, 0, 30, 60 ].map((deg) => {
        const rad = ((deg - 90) * Math.PI) / 180;
        const r1 = 56;
        const r2 = deg === 0 ? 74 : Math.abs(deg) === 30 ? 68 : 63;
        return (
          <line
            key={deg}
            x1={110 + Math.cos(rad) * r1}
            y1={128 + Math.sin(rad) * r1}
            x2={110 + Math.cos(rad) * r2}
            y2={128 + Math.sin(rad) * r2}
            className="tarot-emblem__line-gold"
            opacity={deg === 0 ? 0.95 : 0.65}
          />
        );
      })}

      {/* Outer orbital ring */}
      <circle cx="110" cy="128" r="56" className="tarot-emblem__line-soft" strokeDasharray="3 4" />

      {/* Main crystal orb */}
      <circle
        cx="110"
        cy="128"
        r="46"
        className="tarot-emblem__fill-body tarot-emblem__stroke-gold"
        strokeWidth="1.3"
      />
      <circle cx="110" cy="128" r="40" className="tarot-emblem__fill-accent-soft" />

      {/* Neural constellation inside orb */}
      <g>
        {links.map(([a, b], i) => (
          <line
            key={i}
            x1={nodes[a][0]}
            y1={nodes[a][1]}
            x2={nodes[b][0]}
            y2={nodes[b][1]}
            className="tarot-emblem__line-accent"
            opacity="0.6"
          />
        ))}
        {nodes.map(([cx, cy, r], i) => (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={r}
            className={i === 0 || i === 7 ? "tarot-emblem__fill-gold" : "tarot-emblem__fill-accent"}
          />
        ))}
      </g>

      {/* All-seeing Oracle eye motif in core */}
      <g>
        <path
          d="M84 128 C96 113, 124 113, 136 128 C124 143, 96 143, 84 128 Z"
          className="tarot-emblem__fill-body tarot-emblem__stroke-gold"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        <circle cx="110" cy="128" r="9.5" className="tarot-emblem__fill-accent-soft tarot-emblem__stroke-accent" strokeWidth="1.15" />
        <circle cx="110" cy="128" r="4.2" className="tarot-emblem__fill-gold" />
        <circle cx="112.5" cy="125.5" r="1.4" className="tarot-emblem__fill-body" />
      </g>

      {/* Crescent cradle beneath orb */}
      <path
        d="M62 162 C78 184, 142 184, 158 162 C142 174, 78 174, 62 162 Z"
        className="tarot-emblem__fill-body tarot-emblem__stroke-gold"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path
        d="M86 184 L134 184 L126 192 L94 192 Z"
        className="tarot-emblem__fill-body tarot-emblem__stroke-gold"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <circle cx="110" cy="188" r="1.8" className="tarot-emblem__fill-accent" />

      <FourPointStar cx={58} cy={86} r={4.2} className="tarot-emblem__fill-gold" />
      <FourPointStar cx={162} cy={88} r={3.6} className="tarot-emblem__fill-accent" />
    </g>
  );
}

function WeaverPanesThreadsMotif() {
  return (
    <g className="tarot-emblem__motif">
      {/* Subtle loom frame vertical warps */}
      {[72, 91, 110, 129, 148].map((x) => (
        <line
          key={x}
          x1={x}
          y1="56"
          x2={x}
          y2="196"
          className="tarot-emblem__line-soft"
          opacity="0.55"
        />
      ))}

      {/* Flowing golden woven weft threads behind panes */}
      <path
        d="M46 116 C74 86, 146 150, 174 112"
        className="tarot-emblem__line-accent"
        strokeWidth="1.15"
      />
      <path
        d="M46 146 C82 178, 138 96, 174 138"
        className="tarot-emblem__line-gold"
        strokeWidth="1.1"
      />

      {/* Back glass UI pane */}
      <rect
        x="62"
        y="74"
        width="76"
        height="88"
        rx="6"
        className="tarot-emblem__fill-body tarot-emblem__stroke-gold"
        strokeWidth="1.05"
        opacity="0.88"
      />
      <line x1="62" y1="88" x2="138" y2="88" className="tarot-emblem__line-soft" />
      <circle cx="70" cy="81" r="1.5" className="tarot-emblem__fill-gold" />
      <circle cx="76" cy="81" r="1.5" className="tarot-emblem__fill-accent" />
      <rect x="70" y="96" width="32" height="22" rx="2.5" className="tarot-emblem__fill-accent-soft tarot-emblem__stroke-accent" strokeWidth="0.7" />
      <line x1="108" y1="100" x2="130" y2="100" className="tarot-emblem__line-soft" />
      <line x1="108" y1="107" x2="124" y2="107" className="tarot-emblem__line-soft" />

      {/* Middle cascading glass pane */}
      <rect
        x="82"
        y="94"
        width="76"
        height="84"
        rx="6"
        className="tarot-emblem__fill-body tarot-emblem__stroke-gold"
        strokeWidth="1.2"
      />
      <line x1="82" y1="108" x2="158" y2="108" className="tarot-emblem__line-soft" />
      <circle cx="90" cy="101" r="1.6" className="tarot-emblem__fill-accent" />
      <circle cx="96" cy="101" r="1.6" className="tarot-emblem__fill-gold" />
      <rect x="92" y="117" width="56" height="20" rx="3" className="tarot-emblem__fill-accent-soft tarot-emblem__stroke-accent" strokeWidth="0.85" />
      <line x1="92" y1="146" x2="134" y2="146" className="tarot-emblem__line-soft" />
      <line x1="92" y1="154" x2="122" y2="154" className="tarot-emblem__line-soft" />
      <rect x="92" y="162" width="24" height="8" rx="2" className="tarot-emblem__fill-accent" />

      {/* Foreground woven intersection thread passing cleanly over panes */}
      <path
        d="M52 174 C88 164, 126 112, 168 88"
        className="tarot-emblem__line-gold"
        strokeWidth="1.25"
      />
      {/* Anchor nodes at thread intersections */}
      <circle cx="82" cy="161" r="3" className="tarot-emblem__fill-body tarot-emblem__stroke-gold" strokeWidth="1" />
      <circle cx="119" cy="127" r="3.8" className="tarot-emblem__fill-accent tarot-emblem__stroke-gold" strokeWidth="1" />
      <circle cx="158" cy="95" r="3" className="tarot-emblem__fill-body tarot-emblem__stroke-gold" strokeWidth="1" />

      {/* Weaver's diamond shuttle mark above */}
      <path
        d="M110 46 L117 56 L110 66 L103 56 Z"
        className="tarot-emblem__fill-body tarot-emblem__stroke-gold"
        strokeWidth="1.1"
      />
      <circle cx="110" cy="56" r="2" className="tarot-emblem__fill-accent" />

      <FourPointStar cx={54} cy={92} r={4} className="tarot-emblem__fill-gold" />
      <FourPointStar cx={166} cy={158} r={3.8} className="tarot-emblem__fill-accent" />
    </g>
  );
}

const MOTIFS: Record<DisciplineCardKey, React.FC> = {
  game: WitchGamepadMotif,
  design: AlchemistCompassPrismMotif,
  ai: OracleOrbConstellationMotif,
  frontend: WeaverPanesThreadsMotif,
};

export function TarotFrameEmblem({
  variant,
  title,
}: {
  variant: DisciplineCardKey;
  title: string;
}) {
  const uid = useId().replace(/:/g, "");
  const haloId = `tarot-halo-${variant}-${uid}`;
  const Motif = MOTIFS[variant] ?? WitchGamepadMotif;

  return (
    <svg
      className="tarot-emblem"
      viewBox="0 0 220 244"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={`${title} editorial tarot emblem`}
      focusable="false"
    >
      <defs>
        <radialGradient id={haloId} cx="50%" cy="46%" r="54%">
          <stop offset="0%" stopColor="var(--tarot-accent)" stopOpacity="0.28" />
          <stop offset="56%" stopColor="var(--tarot-accent)" stopOpacity="0.06" />
          <stop offset="100%" stopColor="var(--tarot-accent)" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Atmospheric jewel-tone halo */}
      <rect x="0" y="0" width="220" height="244" fill={`url(#${haloId})`} />

      {/* Editorial tarot gothic arch & geometric framing */}
      <path
        d="M16 228 L16 86 A94 74 0 0 1 204 86 L204 228 Z"
        className="tarot-emblem__line-soft"
      />
      <path
        d="M23 221 L23 89 A87 67 0 0 1 197 89 L197 221 Z"
        className="tarot-emblem__line-gold"
        opacity="0.45"
      />
      {/* Top keystone ornament */}
      <circle cx="110" cy="24" r="3" className="tarot-emblem__fill-gold" />
      <line x1="88" y1="24" x2="102" y2="24" className="tarot-emblem__line-soft" />
      <line x1="118" y1="24" x2="132" y2="24" className="tarot-emblem__line-soft" />

      {/* Bottom symmetrical horizon plinth */}
      <line x1="36" y1="210" x2="184" y2="210" className="tarot-emblem__line-gold" opacity="0.55" />
      <path d="M104 210 L110 205 L116 210 L110 215 Z" className="tarot-emblem__fill-body tarot-emblem__stroke-gold" strokeWidth="0.9" />
      <circle cx="52" cy="210" r="1.5" className="tarot-emblem__fill-gold" opacity="0.7" />
      <circle cx="168" cy="210" r="1.5" className="tarot-emblem__fill-gold" opacity="0.7" />

      {/* Corner tick flourishes */}
      <path d="M16 28 L16 16 L28 16" className="tarot-emblem__line-gold" opacity="0.5" />
      <path d="M192 16 L204 16 L204 28" className="tarot-emblem__line-gold" opacity="0.5" />

      {/* Archetype centerpiece */}
      <Motif />
    </svg>
  );
}

/** Small ornate crest badge seated centered atop the lower plaque ribbon. */
export function TarotCardCrest({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`tarot-crest ${className}`.trim()}
      viewBox="0 0 64 20"
      width="44"
      height="14"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M4 17 L20 17 L24 9 L28 14 L32 3 L36 14 L40 9 L44 17 L60 17"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M29 17 L32 13 L35 17 L32 19 Z" fill="currentColor" />
      <circle cx="32" cy="2.6" r="1.4" fill="currentColor" />
      <circle cx="15" cy="17" r="1.2" fill="currentColor" />
      <circle cx="49" cy="17" r="1.2" fill="currentColor" />
    </svg>
  );
}

function BackSuitMedallion({ suit }: { suit: TarotSuit }) {
  if (suit === "star") {
    return (
      <g>
        <path
          d="M125 135 L131 163 L156 150 L137 169 L165 175 L137 181 L156 200 L131 187 L125 215 L119 187 L94 200 L113 181 L85 175 L113 169 L94 150 L119 163 Z"
          className="tarot-back__fill-soft tarot-back__stroke-accent"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        <path
          d="M125 153 L130 170 L147 175 L130 180 L125 197 L120 180 L103 175 L120 170 Z"
          className="tarot-back__fill-accent"
        />
        <circle cx="125" cy="175" r="4.2" className="tarot-back__fill-base" />
      </g>
    );
  }

  if (suit === "diamond") {
    return (
      <g>
        <path
          d="M125 135 L157 175 L125 215 L93 175 Z"
          className="tarot-back__fill-soft tarot-back__stroke-accent"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M125 147 L147 175 L125 203 L103 175 Z"
          fill="none"
          className="tarot-back__stroke-line"
          strokeWidth="0.9"
        />
        <polygon
          points="125,157 139,185 111,185"
          fill="none"
          className="tarot-back__stroke-accent"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <polygon
          points="125,193 139,165 111,165"
          fill="none"
          className="tarot-back__stroke-line"
          strokeWidth="0.85"
          strokeLinejoin="round"
        />
        <circle cx="125" cy="175" r="4.2" className="tarot-back__fill-accent" />
      </g>
    );
  }

  if (suit === "eye") {
    return (
      <g>
        <path
          d="M84 175 C100 149, 150 149, 166 175 C150 201, 100 201, 84 175 Z"
          className="tarot-back__fill-soft tarot-back__stroke-accent"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M95 175 C107 156, 143 156, 155 175 C143 194, 107 194, 95 175 Z"
          fill="none"
          className="tarot-back__stroke-line"
          strokeWidth="0.85"
        />
        <circle cx="125" cy="175" r="14" className="tarot-back__fill-base tarot-back__stroke-accent" strokeWidth="1.2" />
        <circle cx="125" cy="175" r="8.5" fill="none" className="tarot-back__stroke-line" strokeWidth="0.8" strokeDasharray="2 2.5" />
        <circle cx="125" cy="175" r="4.6" className="tarot-back__fill-accent" />
      </g>
    );
  }

  return (
    <g>
      <path
        d="M125 137 L157 175 L125 213 L93 175 Z"
        className="tarot-back__fill-soft tarot-back__stroke-accent"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      <path
        d="M125 147 L149 161 L149 189 L125 203 L101 189 L101 161 Z"
        fill="none"
        className="tarot-back__stroke-line"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <line x1="125" y1="147" x2="125" y2="203" className="tarot-back__stroke-line" strokeWidth="0.75" />
      <line x1="101" y1="161" x2="149" y2="189" className="tarot-back__stroke-line" strokeWidth="0.75" />
      <line x1="149" y1="161" x2="101" y2="189" className="tarot-back__stroke-line" strokeWidth="0.75" />
      <path
        d="M125 159 L139 175 L125 191 L111 175 Z"
        className="tarot-back__fill-base tarot-back__stroke-accent"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      <circle cx="125" cy="175" r="4" className="tarot-back__fill-accent" />
    </g>
  );
}

/**
 * Purely geometric celestial Tarot card back.
 * Strictly zero text, digits, letters, badges, or labels.
 */
export function TarotCardBackPattern({
  suit,
  variant,
}: {
  suit: TarotSuit;
  variant: DisciplineCardKey;
}) {
  const uid = useId().replace(/:/g, "");
  const glowId = `tarot-back-glow-${variant}-${uid}`;
  const crescentTopMaskId = `tarot-back-crescent-top-${variant}-${uid}`;
  const crescentBottomMaskId = `tarot-back-crescent-bottom-${variant}-${uid}`;

  const rays = Array.from({ length: 16 }, (_, idx) => {
    const angle = (idx * 22.5 * Math.PI) / 180;
    const isMajor = idx % 2 === 0;
    const r1 = 44;
    const r2 = isMajor ? 74 : 61;
    return {
      idx,
      isMajor,
      x1: 125 + Math.cos(angle) * r1,
      y1: 175 + Math.sin(angle) * r1,
      x2: 125 + Math.cos(angle) * r2,
      y2: 175 + Math.sin(angle) * r2,
    };
  });

  const orbitTicks = Array.from({ length: 24 }, (_, idx) => {
    const angle = (idx * 15 * Math.PI) / 180;
    const r1 = 79;
    const r2 = idx % 3 === 0 ? 84.5 : 82;
    return {
      idx,
      x1: 125 + Math.cos(angle) * r1,
      y1: 175 + Math.sin(angle) * r1,
      x2: 125 + Math.cos(angle) * r2,
      y2: 175 + Math.sin(angle) * r2,
    };
  });

  const rosettePaths = getGuillochePaths(variant);
  const clipId = `tarot-back-clip-${variant}-${uid}`;

  return (
    <svg
      className="tarot-back__svg"
      viewBox="0 0 250 350"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id={glowId} cx="50%" cy="50%" r="54%">
          <stop offset="0%" stopColor="var(--tarot-accent)" stopOpacity="0.28" />
          <stop offset="48%" stopColor="var(--tarot-accent)" stopOpacity="0.08" />
          <stop offset="100%" stopColor="var(--tarot-accent)" stopOpacity="0" />
        </radialGradient>
        <mask id={crescentTopMaskId}>
          <rect x="90" y="34" width="70" height="50" fill="white" />
          <circle cx="125" cy="54" r="14" fill="black" />
        </mask>
        <mask id={crescentBottomMaskId}>
          <rect x="90" y="266" width="70" height="50" fill="white" />
          <circle cx="125" cy="296" r="14" fill="black" />
        </mask>
        <clipPath id={clipId}>
          <rect x="17" y="17" width="216" height="316" rx="6" />
        </clipPath>
      </defs>

      {/* Atmospheric center radial wash */}
      <rect x="0" y="0" width="250" height="350" fill={`url(#${glowId})`} />

      {/* Deterministic guilloché rosette engraving (unique harmonic profile per card) */}
      <g clipPath={`url(#${clipId})`} opacity="0.26">
        {rosettePaths.map((d, idx) => (
          <path
            key={idx}
            d={d}
            fill="none"
            className={idx % 2 === 0 ? "tarot-back__stroke-accent" : "tarot-back__stroke-line"}
            strokeWidth={idx % 4 === 0 ? 0.65 : 0.45}
          />
        ))}
      </g>

      {/* Outer & inner double pinline border */}
      <rect
        x="11"
        y="11"
        width="228"
        height="328"
        rx="9"
        fill="none"
        className="tarot-back__stroke-accent"
        strokeWidth="1.2"
        opacity="0.72"
      />
      <rect
        x="17"
        y="17"
        width="216"
        height="316"
        rx="6"
        fill="none"
        className="tarot-back__stroke-line"
        strokeWidth="0.75"
      />

      {/* Symmetrical corner chevron filigree & rosette arcs */}
      {[
        "translate(17, 17)",
        "translate(233, 17) scale(-1, 1)",
        "translate(17, 333) scale(1, -1)",
        "translate(233, 333) scale(-1, -1)",
      ].map((tf, i) => (
        <g key={i} transform={tf}>
          <path d="M0 30 A30 30 0 0 0 30 0" fill="none" className="tarot-back__stroke-accent" strokeWidth="0.9" opacity="0.75" />
          <path d="M0 40 A40 40 0 0 0 40 0" fill="none" className="tarot-back__stroke-line" strokeWidth="0.65" />
          <path d="M0 18 L18 0" fill="none" className="tarot-back__stroke-line" strokeWidth="0.65" />
          <path d="M8 8 L18 8 L8 18 Z" className="tarot-back__fill-soft tarot-back__stroke-accent" strokeWidth="0.75" />
          <circle cx="24" cy="24" r="2.1" className="tarot-back__fill-accent" />
          <path d="M46 0 L53 7 L60 0" fill="none" className="tarot-back__stroke-line" strokeWidth="0.7" />
          <path d="M0 46 L7 53 L0 60" fill="none" className="tarot-back__stroke-line" strokeWidth="0.7" />
        </g>
      ))}

      {/* Vertical & horizontal cardinal axes */}
      <line x1="125" y1="26" x2="125" y2="96" className="tarot-back__stroke-line" strokeWidth="0.75" />
      <line x1="125" y1="254" x2="125" y2="324" className="tarot-back__stroke-line" strokeWidth="0.75" />
      <line x1="26" y1="175" x2="54" y2="175" className="tarot-back__stroke-line" strokeWidth="0.75" />
      <line x1="196" y1="175" x2="224" y2="175" className="tarot-back__stroke-line" strokeWidth="0.75" />

      {/* Mirrored top & bottom pointed cathedral arches */}
      <path
        d="M36 175 C36 112, 82 44, 125 32 C168 44, 214 112, 214 175 C214 238, 168 306, 125 318 C82 306, 36 238, 36 175 Z"
        fill="none"
        className="tarot-back__stroke-accent"
        strokeWidth="1.05"
        opacity="0.58"
      />
      <path
        d="M46 175 C46 122, 86 58, 125 46 C164 58, 204 122, 204 175 C204 228, 164 292, 125 304 C86 292, 46 228, 46 175 Z"
        fill="none"
        className="tarot-back__stroke-line"
        strokeWidth="0.7"
        strokeDasharray="3 3.5"
      />

      {/* Elongated interlocking diamond lattice */}
      <path
        d="M125 84 L196 175 L125 266 L54 175 Z"
        fill="none"
        className="tarot-back__stroke-accent"
        strokeWidth="0.95"
        opacity="0.62"
      />
      <path
        d="M125 98 L184 175 L125 252 L66 175 Z"
        fill="none"
        className="tarot-back__stroke-line"
        strokeWidth="0.65"
      />

      {/* Side diamond pips */}
      <path d="M29 175 L36 168 L43 175 L36 182 Z" className="tarot-back__fill-base tarot-back__stroke-accent" strokeWidth="0.9" />
      <circle cx="36" cy="175" r="1.8" className="tarot-back__fill-accent" />
      <path d="M207 175 L214 168 L221 175 L214 182 Z" className="tarot-back__fill-base tarot-back__stroke-accent" strokeWidth="0.9" />
      <circle cx="214" cy="175" r="1.8" className="tarot-back__fill-accent" />

      {/* Mirrored celestial crescents & stars (top and bottom) */}
      <g>
        <circle cx="125" cy="60" r="14" className="tarot-back__fill-accent" opacity="0.88" mask={`url(#${crescentTopMaskId})`} />
        <FourPointStar cx={125} cy={52} r={4.5} className="tarot-back__fill-accent" />
        <FourPointStar cx={88} cy={78} r={3.6} className="tarot-back__fill-line" />
        <FourPointStar cx={162} cy={78} r={3.6} className="tarot-back__fill-line" />
      </g>
      <g>
        <circle cx="125" cy="290" r="14" className="tarot-back__fill-accent" opacity="0.88" mask={`url(#${crescentBottomMaskId})`} />
        <FourPointStar cx={125} cy={298} r={4.5} className="tarot-back__fill-accent" />
        <FourPointStar cx={88} cy={272} r={3.6} className="tarot-back__fill-line" />
        <FourPointStar cx={162} cy={272} r={3.6} className="tarot-back__fill-line" />
      </g>

      {/* Astrolabe radiating starburst & concentric orbital rings */}
      <g>
        {orbitTicks.map((t) => (
          <line
            key={t.idx}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            className="tarot-back__stroke-line"
            strokeWidth={t.idx % 3 === 0 ? 1 : 0.6}
          />
        ))}
        <circle cx="125" cy="175" r="78" fill="none" className="tarot-back__stroke-accent" strokeWidth="0.95" opacity="0.6" />
        <circle cx="125" cy="175" r="73" fill="none" className="tarot-back__stroke-line" strokeWidth="0.6" strokeDasharray="2 3" />
        <circle cx="125" cy="175" r="46" className="tarot-back__fill-base tarot-back__stroke-accent" strokeWidth="1.05" opacity="0.94" />
        {rays.map((ray) => (
          <line
            key={ray.idx}
            x1={ray.x1}
            y1={ray.y1}
            x2={ray.x2}
            y2={ray.y2}
            className={ray.isMajor ? "tarot-back__stroke-accent" : "tarot-back__stroke-line"}
            strokeWidth={ray.isMajor ? 1 : 0.65}
            strokeLinecap="round"
            opacity={ray.isMajor ? 0.78 : 0.65}
          />
        ))}
      </g>

      {/* Cardinal subtle moons / pips framing the medallion */}
      <circle cx="125" cy="84" r="3" className="tarot-back__fill-accent" />
      <circle cx="125" cy="266" r="3" className="tarot-back__fill-accent" />
      <circle cx="54" cy="175" r="2.6" className="tarot-back__fill-accent" />
      <circle cx="196" cy="175" r="2.6" className="tarot-back__fill-accent" />

      {/* Center suit-specific pure geometric medallion */}
      <BackSuitMedallion suit={suit} />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Deterministic Guilloché Rosette Generator & Foil Mask Data URIs            */
/* Seeded purely from DisciplineCardKey — strictly zero text or digits.       */
/* -------------------------------------------------------------------------- */

type GuillocheProfile = {
  rings: number;
  startRadius: number;
  stepRadius: number;
  lobeA: number;
  lobeB: number;
  ampA: number;
  ampB: number;
  phaseStep: number;
  phaseOffset: number;
  segments: number;
};

const GUILLOCHE_PROFILES: Record<DisciplineCardKey, GuillocheProfile> = {
  game: {
    rings: 32,
    startRadius: 46,
    stepRadius: 4.6,
    lobeA: 6,
    lobeB: 12,
    ampA: 2.8,
    ampB: 1.0,
    phaseStep: 0.17,
    phaseOffset: 0,
    segments: 72,
  },
  design: {
    rings: 34,
    startRadius: 46,
    stepRadius: 4.3,
    lobeA: 8,
    lobeB: 16,
    ampA: 2.5,
    ampB: 0.9,
    phaseStep: 0.12,
    phaseOffset: 0.25,
    segments: 72,
  },
  ai: {
    rings: 34,
    startRadius: 45,
    stepRadius: 4.35,
    lobeA: 10,
    lobeB: 5,
    ampA: 2.4,
    ampB: 1.1,
    phaseStep: 0.21,
    phaseOffset: 0.5,
    segments: 72,
  },
  frontend: {
    rings: 30,
    startRadius: 46,
    stepRadius: 4.9,
    lobeA: 12,
    lobeB: 4,
    ampA: 2.6,
    ampB: 1.0,
    phaseStep: 0.15,
    phaseOffset: 0.12,
    segments: 72,
  },
};

const GUILLOCHE_PATHS_CACHE = new Map<DisciplineCardKey, string[]>();
const BACK_MASK_CACHE = new Map<DisciplineCardKey, string>();
const FRONT_MASK_CACHE = new Map<DisciplineCardKey, string>();

function fmtCoord(value: number): string {
  return (Math.round(value * 10) / 10).toString();
}

function getGuillochePaths(variant: DisciplineCardKey): string[] {
  const cached = GUILLOCHE_PATHS_CACHE.get(variant);
  if (cached) return cached;

  const p = GUILLOCHE_PROFILES[variant] ?? GUILLOCHE_PROFILES.game;
  const cx = 125;
  const cy = 175;
  const paths: string[] = [];

  for (let i = 0; i < p.rings; i += 1) {
    const baseR = p.startRadius + i * p.stepRadius;
    const phase = p.phaseOffset + i * p.phaseStep;
    const waveScale = 0.72 + (i / p.rings) * 0.58;
    let d = "";
    for (let s = 0; s < p.segments; s += 1) {
      const t = (s / p.segments) * Math.PI * 2;
      const r =
        baseR +
        (Math.sin(t * p.lobeA + phase) * p.ampA +
          Math.cos(t * p.lobeB - phase * 0.65) * p.ampB) *
          waveScale;
      const x = cx + Math.cos(t) * r;
      const y = cy + Math.sin(t) * r;
      d += `${s === 0 ? "M" : "L"}${fmtCoord(x)} ${fmtCoord(y)}`;
    }
    paths.push(`${d}Z`);
  }

  GUILLOCHE_PATHS_CACHE.set(variant, paths);
  return paths;
}

function svgToCssUrl(svg: string): string {
  const encoded = svg
    .replace(/"/g, "'")
    .replace(/%/g, "%25")
    .replace(/&/g, "%26")
    .replace(/#/g, "%23")
    .replace(/</g, "%3C")
    .replace(/>/g, "%3E")
    .replace(/\s+/g, " ")
    .trim();
  return `url("data:image/svg+xml,${encoded}")`;
}

/**
 * Generates the CSS mask data URI for the card back engraved rainbow foil.
 * Combines the deterministic guilloché rosette with matching pinline,
 * cathedral arches, diamond lattice, corner filigree, and astrolabe rays.
 * Strictly zero text, digits, or labels.
 */
export function getTarotBackFoilMaskUrl(variant: DisciplineCardKey): string {
  const cached = BACK_MASK_CACHE.get(variant);
  if (cached) return cached;

  const rosette = getGuillochePaths(variant)
    .map((d, idx) => `<path d="${d}" stroke-width="${idx % 4 === 0 ? "0.9" : "0.65"}"/>`)
    .join("");

  const rays = Array.from({ length: 16 }, (_, idx) => {
    const angle = (idx * 22.5 * Math.PI) / 180;
    const isMajor = idx % 2 === 0;
    const r1 = 44;
    const r2 = isMajor ? 74 : 61;
    return `<line x1="${fmtCoord(125 + Math.cos(angle) * r1)}" y1="${fmtCoord(175 + Math.sin(angle) * r1)}" x2="${fmtCoord(125 + Math.cos(angle) * r2)}" y2="${fmtCoord(175 + Math.sin(angle) * r2)}" stroke-width="${isMajor ? "1.1" : "0.75"}"/>`;
  }).join("");

  const corners = [
    "translate(17,17)",
    "translate(233,17) scale(-1,1)",
    "translate(17,333) scale(1,-1)",
    "translate(233,333) scale(-1,-1)",
  ]
    .map(
      (tf) =>
        `<g transform="${tf}"><path d="M0 30 A30 30 0 0 0 30 0" stroke-width="1.1"/><path d="M0 40 A40 40 0 0 0 40 0" stroke-width="0.8"/><path d="M0 18 L18 0" stroke-width="0.8"/><path d="M8 8 L18 8 L8 18 Z" stroke-width="0.9"/><circle cx="24" cy="24" r="2.2" fill="#fff" stroke="none"/><path d="M46 0 L53 7 L60 0" stroke-width="0.85"/><path d="M0 46 L7 53 L0 60" stroke-width="0.85"/></g>`,
    )
    .join("");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 350" fill="none" stroke="#fff"><defs><clipPath id="c"><rect x="17" y="17" width="216" height="316" rx="6"/></clipPath></defs><g clip-path="url(#c)" stroke-opacity="0.92">${rosette}</g><rect x="11" y="11" width="228" height="328" rx="9" stroke-width="1.4"/><rect x="17" y="17" width="216" height="316" rx="6" stroke-width="0.95"/>${corners}<path d="M36 175 C36 112 82 44 125 32 C168 44 214 112 214 175 C214 238 168 306 125 318 C82 306 36 238 36 175 Z" stroke-width="1.25"/><path d="M46 175 C46 122 86 58 125 46 C164 58 204 122 204 175 C204 228 164 292 125 304 C86 292 46 228 46 175 Z" stroke-width="0.8" stroke-dasharray="3 3.5"/><path d="M125 84 L196 175 L125 266 L54 175 Z" stroke-width="1.15"/><path d="M125 98 L184 175 L125 252 L66 175 Z" stroke-width="0.85"/><circle cx="125" cy="175" r="78" stroke-width="1.15"/><circle cx="125" cy="175" r="73" stroke-width="0.75" stroke-dasharray="2 3"/><circle cx="125" cy="175" r="46" stroke-width="1.25"/>${rays}<path d="M29 175 L36 168 L43 175 L36 182 Z" stroke-width="1"/><path d="M207 175 L214 168 L221 175 L214 182 Z" stroke-width="1"/></svg>`;

  const url = svgToCssUrl(svg);
  BACK_MASK_CACHE.set(variant, url);
  return url;
}

/**
 * Generates the CSS mask data URI for the card front engraved rainbow foil.
 * Strictly masks foil to the double pinline frame, corner filigree brackets,
 * and outer-margin guilloché rosette while leaving the central portrait/props
 * completely clear (0% alpha) so character faces stay crystal-sharp.
 */
export function getTarotFrontFoilMaskUrl(variant: DisciplineCardKey): string {
  const cached = FRONT_MASK_CACHE.get(variant);
  if (cached) return cached;

  // Use outer guilloché rings only so they live in the frame/edge margins
  const outerRosette = getGuillochePaths(variant)
    .slice(12)
    .map((d, idx) => `<path d="${d}" stroke-width="${idx % 3 === 0 ? "0.75" : "0.55"}"/>`)
    .join("");

  const corners = [
    "translate(9.5,9.5)",
    "translate(240.5,9.5) scale(-1,1)",
    "translate(9.5,340.5) scale(1,-1)",
    "translate(240.5,340.5) scale(-1,-1)",
  ]
    .map(
      (tf) =>
        `<g transform="${tf}"><path d="M0 24 A24 24 0 0 0 24 0" stroke-width="1.15"/><path d="M0 32 A32 32 0 0 0 32 0" stroke-width="0.75"/><path d="M0 13 L13 0" stroke-width="0.85"/><path d="M5 5 L12 5 L5 12 Z" stroke-width="0.8"/><circle cx="19" cy="19" r="1.8" fill="#fff" stroke="none"/><path d="M36 0 L42 6 L48 0" stroke-width="0.8"/><path d="M0 36 L6 42 L0 48" stroke-width="0.8"/></g>`,
    )
    .join("");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 350" fill="none" stroke="#fff"><defs><clipPath id="fc"><rect x="9.5" y="9.5" width="231" height="331" rx="6.5"/></clipPath><radialGradient id="ec" cx="50%" cy="44%" r="54%"><stop offset="0%" stop-color="#000"/><stop offset="68%" stop-color="#000"/><stop offset="86%" stop-color="#fff" stop-opacity="0.58"/><stop offset="100%" stop-color="#fff" stop-opacity="0.95"/></radialGradient><mask id="em"><rect x="0" y="0" width="250" height="350" fill="url(#ec)"/></mask></defs><g clip-path="url(#fc)" mask="url(#em)" stroke-opacity="0.88">${outerRosette}</g><rect x="6" y="6" width="238" height="338" rx="9" stroke-width="1.5"/><rect x="9.5" y="9.5" width="231" height="331" rx="6.5" stroke-width="1"/>${corners}<path d="M9.5 175 L15 170 L20.5 175 L15 180 Z" stroke-width="0.9"/><path d="M240.5 175 L235 170 L229.5 175 L235 180 Z" stroke-width="0.9"/></svg>`;

  const url = svgToCssUrl(svg);
  FRONT_MASK_CACHE.set(variant, url);
  return url;
}
