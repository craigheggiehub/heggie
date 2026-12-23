'use client';

import type { KeyboardEvent } from 'react';
import {
  cssVars,
  seeded,
  wrapLabel,
  type HubDept,
  type ViewProps,
} from './data';

// A space station seen from above. Four modules dock to one central hub.
const W = 1360;
const H = 950;
const CORE = { x: 680, y: 468 };

// Each module sits in its own corner of the sky, with a tether to the hub.
const PANEL_LAYOUT: Record<string, { x: number; y: number; cols: number; tileW: number; tileH: number }> = {
  energy: { x: 52, y: 58, cols: 3, tileW: 110, tileH: 62 },
  games: { x: 600, y: 44, cols: 7, tileW: 90, tileH: 58 },
  product: { x: 52, y: 664, cols: 3, tileW: 110, tileH: 62 },
  studio: { x: 1076, y: 688, cols: 2, tileW: 108, tileH: 62 },
};

const HEADER_H = 44;
const PAD_X = 16;
const PAD_BOTTOM = 18;
const POD_GAP = 8;

const starRnd = seeded(5519);
const STARS = Array.from({ length: 96 }, () => ({
  x: +(starRnd() * W).toFixed(1),
  y: +(starRnd() * H).toFixed(1),
  r: +(0.5 + starRnd() * 1.5).toFixed(1),
  o: +(0.3 + starRnd() * 0.65).toFixed(2),
  twinkle: starRnd() > 0.72,
  delay: +(starRnd() * 3).toFixed(2),
}));

function Satellite({ x, y, color, accent }: { x: number; y: number; color: string; accent: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-9} y={-5} width={18} height={10} rx={2} fill={color} />
      <rect x={-15} y={-3} width={6} height={6} fill={accent} />
      <rect x={9} y={-3} width={6} height={6} fill={accent} />
      <circle cx={0} cy={0} r={2} fill="#081827" />
    </g>
  );
}

export function OrbitalStationView({ depts, openId, onSelect }: ViewProps) {
  const total = depts.reduce((count, dept) => count + dept.items.length, 0);

  return (
    <div className="overflow-x-auto rounded-xl border bg-[#040714] p-2 shadow-inner">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="group"
        aria-label="Space station with four docked modules, one per department. Each pod is one project."
        className="mx-auto block h-auto w-full min-w-[980px]"
      >
        <defs>
          <linearGradient id="orbit-sky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#040714" />
            <stop offset="0.5" stopColor="#081230" />
            <stop offset="1" stopColor="#0b0a26" />
          </linearGradient>
          <radialGradient id="orbit-nebula-a">
            <stop offset="0" stopColor="#5b3df5" stopOpacity="0.34" />
            <stop offset="1" stopColor="#5b3df5" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="orbit-nebula-b">
            <stop offset="0" stopColor="#1fa8c9" stopOpacity="0.28" />
            <stop offset="1" stopColor="#1fa8c9" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="orbit-nebula-c">
            <stop offset="0" stopColor="#c74bd6" stopOpacity="0.22" />
            <stop offset="1" stopColor="#c74bd6" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="orbit-halo">
            <stop offset="0" stopColor="#5ad1ff" stopOpacity="0.32" />
            <stop offset="0.6" stopColor="#5ad1ff" stopOpacity="0.08" />
            <stop offset="1" stopColor="#5ad1ff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="orbit-core" cx="0.35" cy="0.3" r="0.9">
            <stop offset="0" stopColor="#2e4a9a" />
            <stop offset="1" stopColor="#0e1b46" />
          </radialGradient>
        </defs>

        <rect width={W} height={H} fill="url(#orbit-sky)" />

        {/* nebula washes */}
        <ellipse cx={250} cy={300} rx={360} ry={250} fill="url(#orbit-nebula-a)" aria-hidden="true" />
        <ellipse cx={1120} cy={720} rx={340} ry={260} fill="url(#orbit-nebula-b)" aria-hidden="true" />
        <ellipse cx={860} cy={460} rx={280} ry={220} fill="url(#orbit-nebula-c)" aria-hidden="true" />

        {/* stars */}
        {STARS.map((star, index) => (
          <circle
            key={index}
            cx={star.x}
            cy={star.y}
            r={star.r}
            fill={index % 7 === 0 ? '#bde8ff' : '#ffffff'}
            opacity={star.o}
            className={star.twinkle ? 'twinkle' : undefined}
            style={star.twinkle ? { animationDelay: `${star.delay}s` } : undefined}
          />
        ))}

        {/* comet */}
        <g aria-hidden="true">
          <g transform="translate(150 70)">
            <g className="orbit-comet">
              <line x1={0} y1={0} x2={-64} y2={-26} stroke="#bde8ff" strokeWidth={2} opacity={0.6} />
              <line x1={0} y1={0} x2={-36} y2={-15} stroke="#ffffff" strokeWidth={1} opacity={0.8} />
              <circle cx={0} cy={0} r={3} fill="#ffffff" />
            </g>
          </g>
        </g>

        {/* docking tethers, from the hub to each module */}
        {depts.map((dept) => {
          const layout = PANEL_LAYOUT[dept.id];
          if (!layout) return null;
          const cols = layout.cols;
          const rows = Math.max(1, Math.ceil(dept.items.length / cols));
          const pw = PAD_X * 2 + cols * layout.tileW + (cols - 1) * POD_GAP;
          const ph = HEADER_H + rows * layout.tileH + (rows - 1) * POD_GAP + PAD_BOTTOM;
          const cx = layout.x + pw / 2;
          const cy = layout.y + ph / 2;
          const dx = cx - CORE.x;
          const dy = cy - CORE.y;
          const len = Math.hypot(dx, dy) || 1;
          const port = { x: CORE.x + (dx / len) * 138, y: CORE.y + (dy / len) * 138 };
          return (
            <g key={dept.id} aria-hidden="true">
              <line
                x1={CORE.x}
                y1={CORE.y}
                x2={cx}
                y2={cy}
                stroke={dept.accent}
                strokeOpacity={0.35}
                strokeWidth={1.5}
                strokeDasharray="6 7"
                className="orbit-tether"
              />
              <circle cx={port.x} cy={port.y} r={9} fill="none" stroke={dept.accent} strokeOpacity={0.5} />
              <circle cx={port.x} cy={port.y} r={4.5} fill={dept.accent} />
            </g>
          );
        })}

        {/* hub rings and orbiting satellites */}
        <circle cx={CORE.x} cy={CORE.y} r={170} fill="url(#orbit-halo)" />
        <g className="orbit-spin">
          <circle
            cx={CORE.x}
            cy={CORE.y}
            r={118}
            fill="none"
            stroke="#5ad1ff"
            strokeOpacity={0.42}
            strokeWidth={1.5}
            strokeDasharray="4 10"
          />
        </g>
        <g className="orbit-spin-rev">
          <circle
            cx={CORE.x}
            cy={CORE.y}
            r={154}
            fill="none"
            stroke="#c79bff"
            strokeOpacity={0.36}
            strokeWidth={1.5}
            strokeDasharray="2 14"
          />
        </g>
        <g className="orbit-sat-orbit" aria-hidden="true">
          <Satellite x={CORE.x + 136} y={CORE.y} color="#ffc857" accent="#5ad1ff" />
          <Satellite x={CORE.x - 136} y={CORE.y} color="#8ee36b" accent="#c79bff" />
        </g>
        {/* central hub */}
        <circle cx={CORE.x} cy={CORE.y} r={88} fill="none" stroke="#9be7ff" strokeOpacity={0.18} />
        <circle cx={CORE.x} cy={CORE.y} r={74} fill="url(#orbit-core)" stroke="#9be7ff" strokeWidth={2.5} />
        <circle cx={CORE.x} cy={CORE.y} r={58} fill="none" stroke="#9be7ff" strokeOpacity={0.28} />
        <circle cx={CORE.x} cy={CORE.y} r={8} fill="#9be7ff" opacity={0.9} />
        <text x={CORE.x} y={CORE.y - 18} textAnchor="middle" fill="#eaf6ff" fontSize={16} fontWeight={700} letterSpacing={2}>
          HEGGIEHUB
        </text>
        <text x={CORE.x} y={CORE.y + 46} textAnchor="middle" fill="#9be7ff" fontSize={9} letterSpacing={3.2}>
          ORBITAL
        </text>

        {/* docked modules: one per department */}
        {depts.map((dept) => {
          const layout = PANEL_LAYOUT[dept.id];
          if (!layout) return null;
          const cols = layout.cols;
          const rows = Math.max(1, Math.ceil(dept.items.length / cols));
          const pw = PAD_X * 2 + cols * layout.tileW + (cols - 1) * POD_GAP;
          const ph = HEADER_H + rows * layout.tileH + (rows - 1) * POD_GAP + PAD_BOTTOM;
          const { x: px, y: py } = layout;

          return (
            <g key={dept.id}>
              <rect
                x={px}
                y={py}
                width={pw}
                height={ph}
                rx={14}
                fill="#0a1638"
                fillOpacity={0.86}
                stroke={dept.accent}
                strokeOpacity={0.45}
                strokeWidth={1.5}
              />
              {/* HUD corner marks */}
              <g fill="none" stroke={dept.accent} strokeOpacity={0.6} strokeWidth={1.5} aria-hidden="true">
                <path d={`M ${px - 7} ${py + 8} V ${py - 7} H ${px + 8}`} />
                <path d={`M ${px + pw - 8} ${py - 7} H ${px + pw + 7} V ${py + 8}`} />
                <path d={`M ${px + pw + 7} ${py + ph - 8} V ${py + ph + 7} H ${px + pw - 8}`} />
                <path d={`M ${px + 8} ${py + ph + 7} H ${px - 7} V ${py + ph - 8}`} />
              </g>
              {/* module header */}
              <circle cx={px + 20} cy={py + 24} r={4.5} fill={dept.accent} />
              <text x={px + 33} y={py + 28} fill={dept.accent} fontSize={12} fontWeight={700} letterSpacing={1.8}>
                {dept.label}
              </text>
              <text x={px + pw - 16} y={py + 28} textAnchor="end" fill="#8fa7d8" fontSize={10} letterSpacing={1.2}>
                {`${dept.items.length} MODULES`}
              </text>
              {/* pods: one per project */}
              {dept.items.map((item, index) => {
                const col = index % cols;
                const row = Math.floor(index / cols);
                const tx = px + PAD_X + col * (layout.tileW + POD_GAP);
                const ty = py + HEADER_H + row * (layout.tileH + POD_GAP);
                const isOpen = openId === item.id;
                const maxChars = Math.floor((layout.tileW - 18) / 6.2);
                const lines = wrapLabel(item.label.toUpperCase(), maxChars, 2);
                const toggle = () => onSelect(isOpen ? null : item.id);
                const onKeyDown = (event: KeyboardEvent<SVGGElement>) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    toggle();
                  }
                };
                return (
                  <g
                    key={item.id}
                    className={isOpen ? 'orbit-pod is-open' : 'orbit-pod'}
                    style={cssVars({ '--c': dept.accent })}
                    role="button"
                    tabIndex={0}
                    aria-pressed={isOpen}
                    aria-label={`${isOpen ? 'Hide' : 'Show'} details for ${item.project.title}`}
                    onClick={toggle}
                    onKeyDown={onKeyDown}
                  >
                    <title>{`${item.project.title} — ${item.project.tagline || item.project.coverNote || item.project.description}. Select the pod for the note.`}</title>
                    <rect x={tx} y={ty} width={layout.tileW} height={layout.tileH} rx={8} className="pod-bg" />
                    <rect x={tx} y={ty} width={layout.tileW} height={layout.tileH} rx={8} className="pod-hi" />
                    <rect x={tx + 5} y={ty + 10} width={3} height={layout.tileH - 20} rx={1.5} fill={dept.accent} opacity={0.8} />
                    {lines.map((line, lineIndex) => (
                      <text
                        key={lineIndex}
                        x={tx + layout.tileW / 2 + 3}
                        y={ty + layout.tileH / 2 + (lineIndex - (lines.length - 1) / 2) * 11 + 3.5}
                        textAnchor="middle"
                        fill="#e8f1ff"
                        fontSize={lines.length > 1 ? 9.5 : 10.5}
                        fontWeight={600}
                        letterSpacing={0.6}
                      >
                        {line}
                      </text>
                    ))}
                  </g>
                );
              })}
            </g>
          );
        })}

        {/* mission strip */}
        <text x={W / 2} y={934} textAnchor="middle" fill="#7f9bd6" fontSize={10} letterSpacing={2.6}>
          {`HEGGIEHUB ORBITAL · ${total} MODULES · 4 SECTORS · ALL DOCKS OPEN`}
        </text>
      </svg>
    </div>
  );
}
