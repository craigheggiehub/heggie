'use client';

import type { KeyboardEvent } from 'react';
import {
  cssVars,
  seeded,
  wrapLabel,
  type HubDept,
  type HubItem,
  type ViewProps,
} from './data';

// A neon street at night. One tower per department; one floor per project.
const W = 1500;
const H = 890;
const GROUND_Y = 786;
const TOWER_W = 330;
const GAP = 32;
const BASE_H = 26;
const SIGN_H = 46;

// Floor heights are chosen so the four towers form a street skyline.
const FLOOR_H: Record<string, number> = { energy: 74, games: 43, product: 74, studio: 94 };

const starRnd = seeded(2407);
const STARS = Array.from({ length: 64 }, () => ({
  x: +(starRnd() * W).toFixed(1),
  y: +(starRnd() * 430).toFixed(1),
  r: +(0.7 + starRnd() * 1.3).toFixed(1),
  o: +(0.35 + starRnd() * 0.6).toFixed(2),
  twinkle: starRnd() > 0.7,
  delay: +(starRnd() * 3).toFixed(2),
}));

// Dark blocks in the distance, behind the four towers.
const SKYLINE = (() => {
  const r = seeded(8841);
  const blocks: { x: number; y: number; w: number; h: number }[] = [];
  let x = -10;
  while (x < W + 10) {
    const w = 34 + Math.round(r() * 54);
    const h = 110 + Math.round(r() * 200);
    blocks.push({ x, y: GROUND_Y - h, w, h });
    x += w + 6 + Math.round(r() * 10);
  }
  return blocks;
})();

function StreetFloor({
  dept,
  item,
  x,
  y,
  floorH,
  isOpen,
  onToggle,
}: {
  dept: HubDept;
  item: HubItem;
  x: number;
  y: number;
  floorH: number;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const lines = wrapLabel(item.label.toUpperCase(), 22, 2);
  const fontSize = floorH < 50 ? 11.5 : 12.5;
  const centreY = y + floorH / 2;
  const winY = centreY - 8;
  const onKeyDown = (event: KeyboardEvent<SVGGElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onToggle();
    }
  };

  return (
    <g
      className={isOpen ? 'street-floor is-open' : 'street-floor'}
      style={cssVars({ '--c': dept.accent })}
      role="button"
      tabIndex={0}
      aria-pressed={isOpen}
      aria-label={`${isOpen ? 'Hide' : 'Show'} details for ${item.project.title}`}
      onClick={onToggle}
      onKeyDown={onKeyDown}
    >
      <title>{`${item.project.title} — ${item.project.tagline || item.project.coverNote || item.project.description}. Select the floor for the note.`}</title>
      <rect x={x + 10} y={y + 4} width={TOWER_W - 20} height={floorH - 8} rx={6} className="floor-bg" />
      <rect x={x + 10} y={y + 4} width={TOWER_W - 20} height={floorH - 8} rx={6} className="floor-hi" />
      {/* lit side windows */}
      {[0, 1].map((side) => {
        const wx = side === 0 ? x + 22 : x + TOWER_W - 32;
        return (
          <g key={side} fill={dept.accent}>
            <rect x={wx} y={winY} width={10} height={7} opacity={0.75} />
            <rect x={wx} y={winY + 10} width={10} height={7} opacity={0.4} />
          </g>
        );
      })}
      {lines.length === 1 ? (
        <text
          x={x + TOWER_W / 2}
          y={centreY + fontSize * 0.36}
          textAnchor="middle"
          fill="#f6efff"
          fontSize={fontSize}
          fontWeight={600}
          letterSpacing={1.2}
        >
          {lines[0]}
        </text>
      ) : (
        lines.map((line, index) => (
          <text
            key={index}
            x={x + TOWER_W / 2}
            y={centreY + (index - (lines.length - 1) / 2) * 14 + fontSize * 0.36}
            textAnchor="middle"
            fill="#f6efff"
            fontSize={fontSize - 0.5}
            fontWeight={600}
            letterSpacing={1}
          >
            {line}
          </text>
        ))
      )}
    </g>
  );
}

export function NeonStreetView({ depts, openId, onSelect }: ViewProps) {
  const towers = depts.map((dept, index) => {
    const x = 42 + index * (TOWER_W + GAP);
    const floorH = FLOOR_H[dept.id] ?? 60;
    const floors = dept.items.length;
    const top = GROUND_Y - BASE_H - floors * floorH - SIGN_H;
    return { dept, x, floorH, top, bodyTop: top + SIGN_H };
  });

  return (
    <div className="overflow-x-auto rounded-xl border bg-[#07051a] p-2 shadow-inner">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="group"
        aria-label="Neon street with four towers, one per department. Each floor is one project."
        className="mx-auto block h-auto w-full min-w-[980px]"
      >
        <defs>
          <linearGradient id="street-sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={H}>
            <stop offset="0" stopColor="#06041a" />
            <stop offset="0.42" stopColor="#1c0b3e" />
            <stop offset="0.74" stopColor="#5a1a6e" />
            <stop offset="1" stopColor="#0a0619" />
          </linearGradient>
          <linearGradient id="street-sun" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffe66d" />
            <stop offset="0.55" stopColor="#ff8a5c" />
            <stop offset="1" stopColor="#ff3f8e" />
          </linearGradient>
          <linearGradient id="street-face" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1a0f3d" />
            <stop offset="1" stopColor="#0b0620" />
          </linearGradient>
          <clipPath id="street-sun-clip">
            <circle cx={1090} cy={300} r={140} />
          </clipPath>
          <filter id="street-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect width={W} height={H} fill="url(#street-sky)" />

        {/* stars */}
        {STARS.map((star, index) => (
          <circle
            key={index}
            cx={star.x}
            cy={star.y}
            r={star.r}
            fill="#ffffff"
            opacity={star.o}
            className={star.twinkle ? 'twinkle' : undefined}
            style={star.twinkle ? { animationDelay: `${star.delay}s` } : undefined}
          />
        ))}

        {/* sun with neon scan stripes */}
        <circle cx={1090} cy={300} r={168} fill="#ff3f8e" opacity={0.13} />
        <g clipPath="url(#street-sun-clip)">
          <circle cx={1090} cy={300} r={140} fill="url(#street-sun)" />
          {[304, 336, 362, 382, 398, 410].map((y, index) => (
            <rect key={y} x={930} y={y} width={320} height={4 + index * 3} fill="url(#street-sky)" />
          ))}
        </g>

        {/* far skyline */}
        <g fill="#1d0f42" aria-hidden="true">
          {SKYLINE.map((block, index) => (
            <g key={index}>
              <rect x={block.x} y={block.y} width={block.w} height={block.h} />
              <rect x={block.x} y={block.y} width={block.w} height={4} fill="#33206b" />
            </g>
          ))}
        </g>

        {/* sidewalk and road */}
        <rect x={0} y={GROUND_Y} width={W} height={14} fill="#1c103c" />
        <rect x={0} y={GROUND_Y} width={W} height={2} fill="#ff9ad5" opacity={0.75} />
        <rect x={0} y={GROUND_Y + 14} width={W} height={H - GROUND_Y - 14} fill="#0a0619" />
        <line
          x1={0}
          x2={W}
          y1={GROUND_Y + 66}
          y2={GROUND_Y + 66}
          stroke="#ffcf5c"
          strokeWidth={3}
          strokeDasharray="32 24"
          opacity={0.5}
          className="street-dash"
        />

        {/* cars go by in both lanes */}
        <g aria-hidden="true">
          <g transform={`translate(0 ${GROUND_Y + 26})`}>
            <g className="street-car street-car-a">
              <rect x={0} y={0} width={38} height={12} rx={3} fill="#ff5fa2" />
              <rect x={9} y={-5} width={18} height={6} rx={2} fill="#ff9ad5" />
              <rect x={33} y={3} width={6} height={4} fill="#fff3b0" />
              <rect x={4} y={9} width={6} height={4} fill="#0a0619" />
              <rect x={27} y={9} width={6} height={4} fill="#0a0619" />
            </g>
          </g>
          <g transform={`translate(0 ${GROUND_Y + 26})`}>
            <g className="street-car street-car-b">
              <rect x={0} y={0} width={34} height={11} rx={3} fill="#5ad1ff" />
              <rect x={8} y={-5} width={16} height={6} rx={2} fill="#9be7ff" />
              <rect x={29} y={3} width={6} height={4} fill="#fff3b0" />
              <rect x={4} y={8} width={6} height={4} fill="#0a0619" />
              <rect x={24} y={8} width={6} height={4} fill="#0a0619" />
            </g>
          </g>
          <g transform={`translate(0 ${GROUND_Y + 76})`}>
            <g className="street-car street-car-c">
              <rect x={0} y={0} width={36} height={11} rx={3} fill="#ffc857" />
              <rect x={10} y={-5} width={16} height={6} rx={2} fill="#ffe3a1" />
              <rect x={1} y={3} width={6} height={4} fill="#fff3b0" />
              <rect x={4} y={8} width={6} height={4} fill="#0a0619" />
              <rect x={26} y={8} width={6} height={4} fill="#0a0619" />
            </g>
          </g>
        </g>

        {/* towers: one per department */}
        {towers.map(({ dept, x, floorH, top, bodyTop }) => (
          <g key={dept.id}>
            {/* road reflection */}
            <rect x={x + 10} y={GROUND_Y + 14} width={TOWER_W - 20} height={40} fill={dept.accent} opacity={0.07} />
            {/* antenna and warning light */}
            <line
              x1={x + TOWER_W / 2}
              y1={top}
              x2={x + TOWER_W / 2}
              y2={top - 34}
              stroke={dept.accent}
              strokeWidth={2}
              opacity={0.8}
            />
            <circle cx={x + TOWER_W / 2} cy={top - 36} r={3.5} fill="#ff5f6d" className="street-blink" />
            {/* neon sign */}
            <g filter="url(#street-glow)">
              <rect
                x={x + 16}
                y={top}
                width={TOWER_W - 32}
                height={SIGN_H}
                rx={8}
                fill="#120a2c"
                stroke={dept.accent}
                strokeWidth={2.5}
              />
            </g>
            <text
              x={x + TOWER_W / 2}
              y={top + 29}
              textAnchor="middle"
              fill={dept.accent}
              fontSize={15}
              fontWeight={700}
              letterSpacing={2}
            >
              {dept.label}
            </text>
            {/* tower body */}
            <rect
              x={x}
              y={bodyTop}
              width={TOWER_W}
              height={GROUND_Y - BASE_H - bodyTop}
              rx={6}
              fill="url(#street-face)"
              stroke={dept.accent}
              strokeOpacity={0.5}
              strokeWidth={2}
            />
            <line x1={x + 1} y1={bodyTop + 4} x2={x + 1} y2={GROUND_Y - BASE_H} stroke={dept.accent} strokeWidth={2.5} opacity={0.8} />
            <line
              x1={x + TOWER_W - 1}
              y1={bodyTop + 4}
              x2={x + TOWER_W - 1}
              y2={GROUND_Y - BASE_H}
              stroke={dept.accent}
              strokeWidth={2.5}
              opacity={0.8}
            />
            {/* floors: one per project */}
            {dept.items.map((item, index) => {
              const isOpen = openId === item.id;
              return (
                <StreetFloor
                  key={item.id}
                  dept={dept}
                  item={item}
                  x={x}
                  y={bodyTop + index * floorH}
                  floorH={floorH}
                  isOpen={isOpen}
                  onToggle={() => onSelect(isOpen ? null : item.id)}
                />
              );
            })}
            {/* ground floor: awning, door and step */}
            <rect
              x={x}
              y={GROUND_Y - BASE_H}
              width={TOWER_W}
              height={BASE_H}
              fill="#0b0720"
              stroke={dept.accent}
              strokeOpacity={0.45}
              strokeWidth={1.5}
            />
            {Array.from({ length: 11 }, (_, stripe) => (
              <rect
                key={stripe}
                x={x + stripe * 30}
                y={GROUND_Y - BASE_H + 2}
                width={30}
                height={9}
                fill={stripe % 2 === 0 ? dept.accent : '#2a1450'}
                opacity={stripe % 2 === 0 ? 0.75 : 1}
              />
            ))}
            <rect x={x + TOWER_W / 2 - 16} y={GROUND_Y - 14} width={32} height={14} fill="#ffd866" opacity={0.35} />
          </g>
        ))}
      </svg>
    </div>
  );
}
