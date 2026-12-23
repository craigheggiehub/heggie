'use client';

import type { KeyboardEvent } from 'react';
import {
  cssVars,
  seeded,
  wrapLabel,
  type HubDept,
  type ViewProps,
} from './data';

// Travel sizes for the 8-bit train. One window is one project.
const W = 1360;
const H = 700;
const MARGIN = 32;
const LOCO_W = 108;
const GAP = 24;
const CAR_TOP = 352;
const CAR_BOTTOM = 612;
const TILE_W = 62;
const TILE_H = 92;
const TILE_GAP = 6;
const ROW_GAP = 8;
const PAD = 12;
const HEADER = 40;
const TRACK_TOP = 622;

type Car = {
  kind: 'loco' | 'car';
  x: number;
  w: number;
  dept?: HubDept;
  cols?: number;
};

const carWidth = (cols: number) => cols * TILE_W + (cols - 1) * TILE_GAP + PAD * 2;

// Stars stay in fixed spots, so the sky never jumps.
const starRnd = seeded(9173);
const STARS = Array.from({ length: 36 }, () => ({
  x: Math.round(starRnd() * W),
  y: Math.round(starRnd() * 320),
  s: starRnd() > 0.65 ? 4 : 2,
  dim: starRnd() > 0.5,
  twinkle: starRnd() > 0.55,
  delay: +(starRnd() * 2.6).toFixed(2),
}));

// One strip of pixel scenery, 1360 wide. The strip repeats for a smooth loop.
function Scenery() {
  return (
    <g aria-hidden="true">
      {/* far hills, stepped like pixels */}
      <g fill="#2a2a66">
        <rect x={-10} y={536} width={310} height={80} />
        <rect x={20} y={512} width={240} height={24} />
        <rect x={56} y={492} width={168} height={20} />
        <rect x={96} y={474} width={88} height={18} />
        <rect x={470} y={520} width={330} height={96} />
        <rect x={502} y={498} width={266} height={22} />
        <rect x={546} y={478} width={178} height={20} />
        <rect x={590} y={460} width={90} height={18} />
        <rect x={950} y={540} width={340} height={76} />
        <rect x={982} y={516} width={276} height={24} />
        <rect x={1030} y={496} width={180} height={20} />
        <rect x={1072} y={478} width={96} height={18} />
      </g>
      {/* clouds */}
      <g fill="#323a7e">
        <rect x={180} y={120} width={96} height={16} />
        <rect x={204} y={104} width={48} height={16} />
        <rect x={760} y={90} width={120} height={16} />
        <rect x={784} y={76} width={64} height={14} />
        <rect x={1020} y={190} width={72} height={14} />
        <rect x={1036} y={178} width={40} height={12} />
      </g>
      {/* ground strip under the trees */}
      <rect x={0} y={600} width={W} height={24} fill="#1f1c4e" />
      {/* pixel trees */}
      {[330, 372, 726, 906, 1250].map((tx) => (
        <g key={tx}>
          <rect x={tx + 8} y={578} width={6} height={34} fill="#3a2f5e" />
          <rect x={tx} y={558} width={22} height={20} fill="#1f6f5c" />
          <rect x={tx + 4} y={544} width={14} height={14} fill="#2a8f74" />
        </g>
      ))}
      {/* small houses with lit windows */}
      {[
        { x: 440, c: '#3d2f6e' },
        { x: 1112, c: '#4a2f66' },
      ].map((house) => (
        <g key={house.x}>
          <rect x={house.x} y={566} width={54} height={46} fill={house.c} />
          <rect x={house.x + 6} y={554} width={42} height={12} fill="#281f4f" />
          <rect x={house.x + 10} y={578} width={10} height={10} fill="#ffd866" />
          <rect x={house.x + 34} y={578} width={10} height={10} fill="#ffd866" opacity={0.5} />
          <rect x={house.x + 2} y={600} width={50} height={12} fill="#1d1840" />
        </g>
      ))}
      {/* lamp posts */}
      {[250, 640, 1210].map((lx) => (
        <g key={lx}>
          <rect x={lx} y={548} width={4} height={64} fill="#4a559e" />
          <rect x={lx - 5} y={542} width={14} height={8} fill="#ffe66d" />
        </g>
      ))}
    </g>
  );
}

function Wheel({ cx }: { cx: number }) {
  return (
    <g transform={`translate(${cx} 610)`}>
      <g className="train-wheel">
        <circle r={11} fill="#2a335f" stroke="#aab4e8" strokeWidth={3} />
        <rect x={-2} y={-8} width={4} height={16} fill="#aab4e8" />
        <rect x={-8} y={-2} width={16} height={4} fill="#aab4e8" />
      </g>
    </g>
  );
}

function TrainTiles({
  dept,
  x,
  cols,
  openId,
  onSelect,
}: {
  dept: HubDept;
  x: number;
  cols: number;
  openId: string | null;
  onSelect: (id: string | null) => void;
}) {
  return (
    <>
      {dept.items.map((item, index) => {
        const col = index % cols;
        const row = Math.floor(index / cols);
        const tx = x + PAD + col * (TILE_W + TILE_GAP);
        const ty = CAR_TOP + HEADER + 4 + row * (TILE_H + ROW_GAP);
        const isOpen = openId === item.id;
        const lines = wrapLabel(item.label.toUpperCase(), 9, 2);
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
            className={isOpen ? 'pixel-tile is-open' : 'pixel-tile'}
            style={cssVars({ '--c': dept.accent })}
            role="button"
            tabIndex={0}
            aria-pressed={isOpen}
            aria-label={`${isOpen ? 'Hide' : 'Show'} details for ${item.project.title}`}
            onClick={toggle}
            onKeyDown={onKeyDown}
          >
            <title>{`${item.project.title} — ${item.project.tagline || item.project.coverNote || item.project.description}. Select the window for the note.`}</title>
            <rect x={tx} y={ty} width={TILE_W} height={TILE_H} className="pixel-bg" />
            <rect x={tx} y={ty} width={TILE_W} height={5} fill={dept.accent} />
            <rect x={tx} y={ty} width={TILE_W} height={TILE_H} className="tile-hi" />
            <rect x={tx + 6} y={ty + 12} width={9} height={3} fill="#ffffff" opacity={0.22} />
            <rect x={tx + 6} y={ty + 17} width={5} height={2} fill="#ffffff" opacity={0.14} />
            {lines.map((line, lineIndex) => (
              <text
                key={lineIndex}
                x={tx + TILE_W / 2}
                y={ty + 51 + (lineIndex - (lines.length - 1) / 2) * 12 + 3.5}
                textAnchor="middle"
                className="font-pixel"
                fontSize={9.5}
                fontWeight={600}
                fill="#f4f7ff"
                letterSpacing={0.3}
              >
                {line}
              </text>
            ))}
          </g>
        );
      })}
    </>
  );
}

export function PixelTrainView({ depts, openId, onSelect }: ViewProps) {
  // The four carriages follow the department order; each has two rows of windows.
  const cars: Car[] = [];
  let cursor = MARGIN;
  cars.push({ kind: 'loco', x: cursor, w: LOCO_W });
  cursor += LOCO_W + GAP;
  for (const dept of depts) {
    const cols = Math.ceil(dept.items.length / 2);
    const w = carWidth(cols);
    cars.push({ kind: 'car', x: cursor, w, dept, cols });
    cursor += w + GAP;
  }
  const total = depts.reduce((count, dept) => count + dept.items.length, 0);
  const sleepers = Array.from({ length: 34 }, (_, i) => -44 + i * 44);

  return (
    <div className="overflow-x-auto rounded-xl border bg-[#0b1030] p-2 shadow-inner">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="group"
        aria-label="Pixel art train with four carriages, one per department. Each window is one project."
        className="mx-auto block h-auto w-full min-w-[980px]"
      >
        <defs>
          <linearGradient id="train-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0b1030" />
            <stop offset="0.55" stopColor="#1e2458" />
            <stop offset="1" stopColor="#3c2f73" />
          </linearGradient>
        </defs>

        <rect width={W} height={H} fill="url(#train-sky)" />

        {/* stars */}
        {STARS.map((star, index) => (
          <rect
            key={index}
            x={star.x}
            y={star.y}
            width={star.s}
            height={star.s}
            fill={star.dim ? '#8fa0e8' : '#ffffff'}
            opacity={star.dim ? 0.6 : 0.95}
            className={star.twinkle ? 'twinkle' : undefined}
            style={star.twinkle ? { animationDelay: `${star.delay}s` } : undefined}
          />
        ))}

        {/* pixel moon */}
        <circle cx={1192} cy={114} r={62} fill="#ffe9a8" opacity={0.06} />
        <g transform="translate(1168 84)" aria-hidden="true">
          <rect x={12} y={0} width={32} height={8} fill="#ffe9a8" />
          <rect x={4} y={8} width={48} height={40} fill="#ffe9a8" />
          <rect x={12} y={48} width={32} height={8} fill="#ffe9a8" />
          <rect x={18} y={16} width={10} height={10} fill="#ecd28a" />
          <rect x={36} y={30} width={8} height={8} fill="#ecd28a" />
        </g>

        {/* scenery scrolls to the right, because the train runs to the left */}
        <g className="train-scroll" aria-hidden="true">
          <Scenery />
          <g transform={`translate(${W} 0)`}>
            <Scenery />
          </g>
        </g>

        {/* hanging station sign */}
        <g aria-hidden="true">
          <rect x={462} y={0} width={4} height={48} fill="#3a4a8c" />
          <rect x={894} y={0} width={4} height={48} fill="#3a4a8c" />
          <rect x={438} y={48} width={484} height={68} fill="#121a3f" stroke="#ffc857" strokeWidth={4} />
          <rect x={448} y={58} width={464} height={48} fill="none" stroke="#3a4a8c" strokeWidth={2} />
          <text x={680} y={82} textAnchor="middle" className="font-pixel" fontSize={24} fontWeight={700} fill="#ffc857" letterSpacing={2}>
            HEGGIEHUB EXPRESS
          </text>
          <text x={680} y={100} textAnchor="middle" className="font-pixel" fontSize={12} fill="#cfe0ff" letterSpacing={2}>
            {`4 LINES · ${total} STOPS · ONE HUB`}
          </text>
        </g>

        {/* track bed, sleepers and rails */}
        <rect x={0} y={636} width={W} height={H - 636} fill="#10142f" />
        <rect x={0} y={636} width={W} height={8} fill="#1d2350" />
        <g className="train-track-scroll" aria-hidden="true">
          {sleepers.map((sx) => (
            <rect key={sx} x={sx} y={628} width={14} height={10} fill="#5b4a8f" />
          ))}
        </g>
        <rect x={0} y={TRACK_TOP} width={W} height={6} fill="#8f9be0" />
        <rect x={0} y={TRACK_TOP} width={W} height={2} fill="#d5dcff" />

        {/* the train bobs a little, like a running engine */}
        <g className="train-bob">
          {cars.map((car, carIndex) => {
            if (car.kind === 'loco') {
              return (
                <g key="loco">
                  {/* headlight beam */}
                  <polygon points="32,512 0,486 0,558 32,534" fill="#ffe66d" opacity={0.3} />
                  {/* cowcatcher */}
                  <polygon points="32,612 14,612 32,588" fill="#ffc857" />
                  {/* boiler */}
                  <rect x={32} y={468} width={62} height={122} fill="#e63946" />
                  <rect x={32} y={468} width={62} height={6} fill="#ff7b7b" opacity={0.7} />
                  <rect x={32} y={492} width={62} height={8} fill="#b32233" />
                  <rect x={32} y={548} width={62} height={8} fill="#b32233" />
                  <rect x={28} y={524} width={8} height={10} fill="#ffe66d" />
                  {/* chimney and smoke */}
                  <rect x={44} y={440} width={16} height={28} fill="#b32233" />
                  <rect x={40} y={434} width={24} height={8} fill="#ffc857" />
                  <g transform="translate(52 428)">
                    <g className="train-puff">
                      <rect x={-6} y={-6} width={12} height={12} fill="#dfe6ff" />
                    </g>
                    <g className="train-puff train-puff-b">
                      <rect x={-6} y={-6} width={12} height={12} fill="#dfe6ff" />
                    </g>
                    <g className="train-puff train-puff-c">
                      <rect x={-6} y={-6} width={12} height={12} fill="#dfe6ff" />
                    </g>
                  </g>
                  {/* cab */}
                  <rect x={88} y={392} width={52} height={198} fill="#e63946" />
                  <rect x={82} y={382} width={64} height={10} fill="#ffc857" />
                  <rect x={98} y={408} width={30} height={28} fill="#9be7ff" stroke="#0d1633" strokeWidth={3} />
                  <rect x={102} y={412} width={6} height={6} fill="#ffffff" opacity={0.6} />
                  <rect x={88} y={560} width={52} height={6} fill="#b32233" />
                  <rect x={112} y={368} width={8} height={12} fill="#ffc857" />
                  <rect x={106} y={378} width={20} height={4} fill="#ffc857" />
                  {/* wheels */}
                  <Wheel cx={52} />
                  <Wheel cx={84} />
                  <Wheel cx={114} />
                </g>
              );
            }

            const dept = car.dept as HubDept;
            const cols = car.cols ?? 1;
            const wheels = [car.x + 26, car.x + car.w - 26];
            if (car.w > 300) wheels.splice(1, 0, car.x + car.w / 2);
            return (
              <g key={dept.id}>
                {/* carriage body, roof and skirt */}
                <rect x={car.x} y={CAR_TOP} width={car.w} height={CAR_BOTTOM - CAR_TOP} fill="#1b2757" stroke="#44549c" strokeWidth={3} />
                <rect x={car.x - 4} y={CAR_TOP - 8} width={car.w + 8} height={10} fill="#2f3d7e" />
                <rect x={car.x} y={CAR_TOP} width={car.w} height={4} fill={dept.accent} opacity={0.9} />
                <rect x={car.x + 3} y={CAR_BOTTOM - 12} width={car.w - 6} height={12} fill="#121a3f" />
                {/* department sign */}
                <circle cx={car.x + 22} cy={CAR_TOP + 22} r={5} fill={dept.accent} />
                <text
                  x={car.x + car.w / 2 + 8}
                  y={CAR_TOP + 27}
                  textAnchor="middle"
                  className="font-pixel"
                  fontSize={15}
                  fontWeight={700}
                  fill={dept.accent}
                  letterSpacing={1.5}
                >
                  {dept.label}
                </text>
                <TrainTiles dept={dept} x={car.x} cols={cols} openId={openId} onSelect={onSelect} />
                {wheels.map((wx) => (
                  <Wheel key={wx} cx={wx} />
                ))}
              </g>
            );
          })}

          {/* couplings between cars */}
          {cars.slice(0, -1).map((car, index) => {
            const next = cars[index + 1];
            return (
              <g key={`couple-${index}`}>
                <rect x={car.x + car.w} y={584} width={next.x - (car.x + car.w)} height={6} fill="#8f9be0" />
                <rect x={car.x + car.w} y={578} width={6} height={18} fill="#8f9be0" />
                <rect x={next.x - 6} y={578} width={6} height={18} fill="#8f9be0" />
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
