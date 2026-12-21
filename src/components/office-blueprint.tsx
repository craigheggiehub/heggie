'use client';

import { useEffect, useRef, useState } from 'react';
import { projectSlug } from '@/lib/project-slug';
import type { Project } from '@/types/project';

const PLAN = { left: 20, right: 1180, top: 20, bottom: 1260 };

// Side margins hold the west and east wing labels, clear of every room.
const SIDE = 150;
const CANVAS = { x: -SIDE, w: 1200 + SIDE * 2 };
const CANVAS_H = PLAN.bottom + 80;
const TITLE_Y = PLAN.bottom + 22;

// The games wing has two rows, with a second corridor between them.
const GAMES = {
  topY: 750,
  rowH: 230,
  corridorY: 980,
  corridorH: 50,
  bottomY: 1030,
  sideW: 50,
};
const GAMES_CORRIDOR_MID = GAMES.corridorY + GAMES.corridorH / 2;

type Side = 'n' | 's' | 'e' | 'w';

type Wing = {
  id: string;
  label: string;
  accent: string;
  titles: string[];
};

// Departments, each in its own wing. Every title is one room on the plan.
const WINGS: Wing[] = [
  {
    id: 'energy',
    label: 'ENERGY & RESEARCH',
    accent: '#5ad1ff',
    titles: [
      'Helios UK',
      'Helios Energy Intelligence',
      'Helios REA (The Teardown Room)',
      'Helios Control',
      'HelioHeggie',
      'HelioHeggie-manual',
    ],
  },
  {
    id: 'games',
    label: 'GAMES',
    accent: '#ffc857',
    titles: [
      'HEGGIE:Space Game',
      'Helios Elements',
      'Down, Down, Down',
      'ZoomZac',
      'HegArt',
      'Zenzac',
      'Helix Space',
      'Helios Blocks',
      'Zany Arcade Company',
      'Guardians of Arcana',
      'Abyss',
      'Helios: Medley',
      'HELIOS:TIMELINES',
      'Candy Chaos',
    ],
  },
  {
    id: 'product',
    label: 'PRODUCT',
    accent: '#c79bff',
    titles: ['HegGeo', 'Heggles', 'HeggieHubV1', 'Story Skyzer', 'Air Fry Tool', 'SkyHelios'],
  },
  {
    id: 'studio',
    label: 'STUDIO',
    accent: '#8ee36b',
    titles: ['Airfryer Temp (First Try)', 'Emberglow', 'Spring Health Hub', 'Daily Stand Up Quote'],
  },
];

type Room = {
  title: string;
  x: number;
  y: number;
  w: number;
  h: number;
  door: Side;
  window: Side | null;
  accent: string;
};

const WING_BY_TITLE = new Map<string, Wing>();
for (const wing of WINGS) for (const title of wing.titles) WING_BY_TITLE.set(title, wing);

const projectName = (title: string) => title.split(' (')[0];

// Break a long project name into at most two lines, so no room label ends in an ellipsis.
function wrapLabel(value: string, maxChars: number, maxLines: number): string[] {
  // Split after a colon when a single word is too wide for the room.
  const words = value.split(' ').flatMap((word) => {
    if (word.length <= maxChars) return [word];
    const colon = word.indexOf(':');
    if (colon > 0 && colon < word.length - 1) return [word.slice(0, colon + 1), word.slice(colon + 1)];
    return [word];
  });
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
      continue;
    }
    if (`${current} ${word}`.length <= maxChars) {
      current = `${current} ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);

  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines - 1);
  kept.push(lines.slice(maxLines - 1).join(' '));
  return kept;
}

// The entrance lobby sits in the middle of the south wall, between equal rooms.
const LOBBY = { x: 526, w: 148 };

function buildRooms(): Room[] {
  const rooms: Room[] = [];
  const { left, right, top } = PLAN;

  // North wing: energy, six rooms with windows on the outer wall.
  const north = WINGS[0].titles;
  const northW = (right - left) / north.length;
  north.forEach((title, i) => {
    rooms.push({
      title,
      x: left + i * northW,
      y: top,
      w: northW,
      h: 230,
      door: 's',
      window: 'n',
      accent: WINGS[0].accent,
    });
  });

  // Games wing: two rows with a second corridor between them. The top row sits
  // between two short side corridors; the bottom row is split by the entrance lobby.
  const games = WINGS[1].titles;
  const gameTop = games.slice(0, 8);
  const gameBottom = games.slice(8);
  const gameTopW = (right - left - GAMES.sideW * 2) / gameTop.length;
  gameTop.forEach((title, i) => {
    rooms.push({
      title,
      x: left + GAMES.sideW + i * gameTopW,
      y: GAMES.topY,
      w: gameTopW,
      h: GAMES.rowH,
      door: 'n',
      window: null,
      accent: WINGS[1].accent,
    });
  });

  const lobby = LOBBY;
  const bottomLeft = gameBottom.slice(0, Math.ceil(gameBottom.length / 2));
  const bottomRight = gameBottom.slice(Math.ceil(gameBottom.length / 2));
  const leftW = (lobby.x - left) / bottomLeft.length;
  bottomLeft.forEach((title, i) => {
    rooms.push({
      title,
      x: left + i * leftW,
      y: GAMES.bottomY,
      w: leftW,
      h: GAMES.rowH,
      door: 'n',
      window: 's',
      accent: WINGS[1].accent,
    });
  });
  const rightW = (right - (lobby.x + lobby.w)) / bottomRight.length;
  bottomRight.forEach((title, i) => {
    rooms.push({
      title,
      x: lobby.x + lobby.w + i * rightW,
      y: GAMES.bottomY,
      w: rightW,
      h: GAMES.rowH,
      door: 'n',
      window: 's',
      accent: WINGS[1].accent,
    });
  });

  // West wing: product rooms with windows on the outer wall.
  const west = WINGS[2].titles;
  const westH = 400 / west.length;
  west.forEach((title, i) => {
    rooms.push({
      title,
      x: left,
      y: 300 + i * westH,
      w: 290,
      h: westH,
      door: 'e',
      window: 'w',
      accent: WINGS[2].accent,
    });
  });

  // East wing: studio, four rooms with windows on the outer wall.
  const east = WINGS[3].titles;
  const eastH = 400 / east.length;
  east.forEach((title, i) => {
    rooms.push({
      title,
      x: 890,
      y: 300 + i * eastH,
      w: 290,
      h: eastH,
      door: 'w',
      window: 'e',
      accent: WINGS[3].accent,
    });
  });

  return rooms;
}

const ROOMS = buildRooms();
const CORE = { x: 330, y: 300, w: 520, h: 400 };

const FACILITIES = [
  { x: 330, y: 300, w: 173, h: 200, label: 'STAIRS', kind: 'stairs' },
  { x: 503, y: 300, w: 174, h: 200, label: 'LIFTS', kind: 'lifts' },
  { x: 677, y: 300, w: 173, h: 200, label: 'TEA POINT', kind: 'tea' },
  { x: 330, y: 500, w: 173, h: 200, label: 'WC', kind: 'wc' },
  { x: 503, y: 500, w: 174, h: 200, label: 'PLANT', kind: 'plant' },
  { x: 677, y: 500, w: 173, h: 200, label: 'STORE', kind: 'store' },
];

type Route = {
  points: [number, number][];
  speed: number;
  offset: number;
  palette: { shirt: string; skin: string; hair: string; trousers: string };
};

const ROUTES: Route[] = [
  {
    points: [
      [50, 275],
      [1150, 275],
    ],
    speed: 58,
    offset: 0,
    palette: { shirt: '#ffc857', skin: '#f3c9a2', hair: '#2b1b12', trousers: '#2f5d8a' },
  },
  {
    points: [
      [310, 275],
      [310, 725],
      [1150, 725],
    ],
    speed: 46,
    offset: 180,
    palette: { shirt: '#ef476f', skin: '#e8b48c', hair: '#3a2418', trousers: '#20364f' },
  },
  {
    points: [
      [1150, 725],
      [50, 725],
    ],
    speed: 52,
    offset: 90,
    palette: { shirt: '#4fd1ff', skin: '#f3c9a2', hair: '#1d2b36', trousers: '#4b3f72' },
  },
  {
    points: [
      [870, 725],
      [870, 275],
    ],
    speed: 42,
    offset: 300,
    palette: { shirt: '#8ee36b', skin: '#d9a273', hair: '#241a12', trousers: '#33475b' },
  },
  {
    points: [
      [PLAN.right - GAMES.sideW / 2, 725],
      [PLAN.right - GAMES.sideW / 2, GAMES_CORRIDOR_MID],
      [PLAN.left + GAMES.sideW / 2, GAMES_CORRIDOR_MID],
      [PLAN.left + GAMES.sideW / 2, 725],
    ],
    speed: 48,
    offset: 240,
    palette: { shirt: '#c79bff', skin: '#f3c9a2', hair: '#2a1b14', trousers: '#34475e' },
  },
  {
    points: [
      [310, 275],
      [870, 275],
      [870, 725],
      [310, 725],
    ],
    speed: 44,
    offset: 120,
    palette: { shirt: '#ff9f43', skin: '#f0c29b', hair: '#3d2417', trousers: '#2e4260' },
  },
  {
    points: [
      [1150, 275],
      [50, 275],
    ],
    speed: 50,
    offset: 420,
    palette: { shirt: '#ff7eb6', skin: '#e8b48c', hair: '#2b1a13', trousers: '#3f365c' },
  },
  {
    points: [
      [600, 1190],
      [600, GAMES_CORRIDOR_MID],
      [50, GAMES_CORRIDOR_MID],
    ],
    speed: 40,
    offset: 300,
    palette: { shirt: '#2ec4b6', skin: '#d9a273', hair: '#1e2a30', trousers: '#364957' },
  },
];

// A small person: round head, hair, neck, shirt, arms with hands and two legs with shoes.
function Sprite({ palette }: { palette: Route['palette'] }) {
  return (
    <g>
      {/* legs */}
      <rect x={-2.8} y={-5.2} width={2.3} height={4.6} rx={1.1} fill={palette.trousers} />
      <rect x={0.5} y={-5.2} width={2.3} height={4.6} rx={1.1} fill={palette.trousers} />
      {/* shoes */}
      <rect x={-3.4} y={-1.4} width={3} height={1.6} rx={0.8} fill="#101a24" />
      <rect x={0.4} y={-1.4} width={3} height={1.6} rx={0.8} fill="#101a24" />
      {/* body */}
      <path
        d="M -3.6 -12.6 Q -3.6 -13.6 -2.4 -13.6 L 2.4 -13.6 Q 3.6 -13.6 3.6 -12.6 L 3.6 -5.4 Q 3.6 -4.4 2.4 -4.4 L -2.4 -4.4 Q -3.6 -4.4 -3.6 -5.4 Z"
        fill={palette.shirt}
      />
      {/* arms and hands */}
      <rect x={-5.5} y={-12.8} width={2} height={6.6} rx={1} fill={palette.shirt} />
      <rect x={3.5} y={-12.8} width={2} height={6.6} rx={1} fill={palette.shirt} />
      <circle cx={-4.5} cy={-6} r={1.2} fill={palette.skin} />
      <circle cx={4.5} cy={-6} r={1.2} fill={palette.skin} />
      {/* neck */}
      <rect x={-1} y={-15.2} width={2} height={2} fill={palette.skin} />
      {/* head and hair */}
      <circle cx={0} cy={-17.4} r={3.1} fill={palette.skin} />
      <path d="M -3.1 -17.6 A 3.1 3.1 0 0 1 3.1 -17.6 Z" fill={palette.hair} />
      <path d="M -3.1 -17.6 Q -2.4 -21.2 0 -21.2 Q 2.4 -21.2 3.1 -17.6 Z" fill={palette.hair} />
    </g>
  );
}

// The mark on the details button: an eye inside four corner brackets, like a
// viewfinder. It is drawn with lines, so it stays sharp at any size.
function DetailsGlyph({
  x,
  y,
  size,
  color,
  backColor,
}: {
  x: number;
  y: number;
  size: number;
  color: string;
  backColor: string;
}) {
  const s = size / 24;
  return (
    <g
      transform={`translate(${x - size / 2} ${y - size / 2}) scale(${s})`}
      fill="none"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* corner brackets */}
      <path d="M1.9 6.4V1.9h4.5M17.6 1.9h4.5v4.5M22.1 17.6v4.5h-4.5M6.4 22.1H1.9v-4.5" strokeWidth={2.4} />
      {/* eye */}
      <path d="M3 12Q12 4.2 21 12Q12 19.8 3 12Z" fill={backColor} strokeWidth={1.6} />
      {/* pupil */}
      <circle cx={12} cy={12} r={3.9} fill={color} stroke="none" />
    </g>
  );
}

function Door({ room }: { room: Room }) {
  const { x, y, w, h, door, accent } = room;
  const gap = 34;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const hinge = gap / 2;

  if (door === 's' || door === 'n') {
    const wy = door === 's' ? y + h : y;
    const lift = door === 's' ? -gap : gap;
    return (
      <g>
        <line x1={cx - hinge} y1={wy} x2={cx + hinge} y2={wy} stroke="#081827" strokeWidth={6} />
        <line
          x1={cx - hinge}
          y1={wy}
          x2={cx - hinge}
          y2={wy + lift}
          stroke={accent}
          strokeWidth={1.6}
          strokeOpacity={0.85}
        />
        <path
          d={`M ${cx - hinge} ${wy + lift} A ${gap} ${gap} 0 0 ${door === 's' ? 1 : 0} ${cx + hinge} ${wy}`}
          fill="none"
          stroke={accent}
          strokeWidth={1}
          strokeOpacity={0.4}
          strokeDasharray="3 3"
        />
      </g>
    );
  }

  const wx = door === 'e' ? x + w : x;
  const shift = door === 'e' ? -gap : gap;
  return (
    <g>
      <line x1={wx} y1={cy - hinge} x2={wx} y2={cy + hinge} stroke="#081827" strokeWidth={6} />
      <line
        x1={wx}
        y1={cy - hinge}
        x2={wx + shift}
        y2={cy - hinge}
        stroke={accent}
        strokeWidth={1.6}
        strokeOpacity={0.85}
      />
      <path
        d={`M ${wx + shift} ${cy - hinge} A ${gap} ${gap} 0 0 ${door === 'e' ? 1 : 0} ${wx} ${cy + hinge}`}
        fill="none"
        stroke={accent}
        strokeWidth={1}
        strokeOpacity={0.4}
        strokeDasharray="3 3"
      />
    </g>
  );
}

function Window({ room }: { room: Room }) {
  const { x, y, w, h, window } = room;
  if (!window) return null;
  const span = Math.min(w * 0.6, 96);
  if (window === 'n' || window === 's') {
    const wy = window === 'n' ? y : y + h;
    const cx = x + w / 2;
    return (
      <g stroke="#b7ecff" strokeWidth={1.4} strokeOpacity={0.85}>
        <line x1={cx - span / 2} y1={wy} x2={cx + span / 2} y2={wy} stroke="#081827" strokeWidth={6} />
        <line x1={cx - span / 2} y1={wy - 2} x2={cx + span / 2} y2={wy - 2} />
        <line x1={cx - span / 2} y1={wy + 2} x2={cx + span / 2} y2={wy + 2} />
        <line x1={cx - span / 2} y1={wy - 4} x2={cx - span / 2} y2={wy + 4} />
        <line x1={cx + span / 2} y1={wy - 4} x2={cx + span / 2} y2={wy + 4} />
      </g>
    );
  }
  const wx = window === 'w' ? x : x + w;
  const cy = y + h / 2;
  return (
    <g stroke="#b7ecff" strokeWidth={1.4} strokeOpacity={0.85}>
      <line x1={wx} y1={cy - span / 2} x2={wx} y2={cy + span / 2} stroke="#081827" strokeWidth={6} />
      <line x1={wx - 2} y1={cy - span / 2} x2={wx - 2} y2={cy + span / 2} />
      <line x1={wx + 2} y1={cy - span / 2} x2={wx + 2} y2={cy + span / 2} />
      <line x1={wx - 4} y1={cy - span / 2} x2={wx + 4} y2={cy - span / 2} />
      <line x1={wx - 4} y1={cy + span / 2} x2={wx + 4} y2={cy + span / 2} />
    </g>
  );
}

export function OfficeBlueprint({ projects }: { projects: Project[] }) {
  const spriteRefs = useRef<Array<SVGGElement | null>>([]);
  // Rooms are fixed on the plan, so a room is found by the project id, not the title.
  const byId = new Map(
    projects.map((project) => [project.id ?? projectSlug(project.title), project] as const)
  );
  const projectFor = (title: string) => byId.get(projectSlug(title)) ?? null;
  const roomLabel = (title: string) => projectFor(title)?.room || projectName(title);
  // The details dot opens a short note under the plan, so the reader stays on the floor.
  const [openTitle, setOpenTitle] = useState<string | null>(null);
  const openProject = openTitle ? projectFor(openTitle) : null;
  const openRoom = openTitle ? ROOMS.find((room) => room.title === openTitle) ?? null : null;
  const openWing = openTitle ? WING_BY_TITLE.get(openTitle) : undefined;
  const panelRef = useRef<HTMLDivElement | null>(null);

  // Bring the opened note into view, so the reader sees the expansion at once.
  useEffect(() => {
    if (!openTitle || !panelRef.current) return;
    panelRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [openTitle]);

  useEffect(() => {
    const shapes = ROUTES.map((route) => {
      const segments: { x0: number; y0: number; x1: number; y1: number; len: number }[] = [];
      let total = 0;
      for (let i = 0; i < route.points.length - 1; i++) {
        const [x0, y0] = route.points[i];
        const [x1, y1] = route.points[i + 1];
        const len = Math.hypot(x1 - x0, y1 - y0);
        segments.push({ x0, y0, x1, y1, len });
        total += len;
      }
      return { segments, total };
    });

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const place = (index: number, travelled: number) => {
      const el = spriteRefs.current[index];
      if (!el) return;
      const route = ROUTES[index];
      const { segments, total } = shapes[index];
      const cycle = total * 2 || 1;
      const p = ((travelled % cycle) + cycle) % cycle;
      const distance = p <= total ? p : cycle - p;
      const direction = p <= total ? 1 : -1;

      let walked = 0;
      let x = route.points[0][0];
      let y = route.points[0][1];
      for (const segment of segments) {
        if (distance <= walked + segment.len || segment === segments[segments.length - 1]) {
          const t = segment.len === 0 ? 0 : Math.min(1, (distance - walked) / segment.len);
          x = segment.x0 + (segment.x1 - segment.x0) * t;
          y = segment.y0 + (segment.y1 - segment.y0) * t;
          break;
        }
        walked += segment.len;
      }

      const bob = Math.sin(travelled / 14) > 0 ? -1 : 0;
      el.setAttribute('transform', `translate(${x.toFixed(2)} ${(y + bob).toFixed(2)}) scale(${direction} 1)`);
    };

    if (reduced) {
      ROUTES.forEach((route, index) => place(index, route.offset));
      return;
    }

    let frame = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = (now - start) / 1000;
      ROUTES.forEach((route, index) => place(index, route.offset + elapsed * route.speed));
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <section id="office" className="scroll-mt-20 border-b bg-muted/30 section-padding">
      <div className="container mx-auto">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl">The office</h2>
          <p className="mt-3 text-muted-foreground">
            Four departments on one floor. Each room is one project, with a door onto a corridor
            and windows where the room meets an outside wall. Select any room to read a short note
            under the plan, with a link to the live site and the full entry.
          </p>
          <ul className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs font-semibold uppercase tracking-wider">
            {WINGS.map((wing) => (
              <li key={wing.id} className="flex items-center gap-1.5" style={{ color: wing.accent }}>
                <span className="h-2 w-2 rounded-full" style={{ background: wing.accent }} />
                {wing.label}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 hidden overflow-x-auto rounded-lg border bg-[#081827] p-2 shadow-inner lg:block">
          <svg
            viewBox={`${CANVAS.x} 0 ${CANVAS.w} ${CANVAS_H}`}
            role="img"
            aria-label="Office floor plan with a room for every project, grouped by department"
            className="mx-auto block h-auto w-full min-w-[900px]"
          >
            <defs>
              <pattern id="bp-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#1c3d55" strokeWidth="1" />
              </pattern>
            </defs>

            <rect x={CANVAS.x} y={0} width={CANVAS.w} height={CANVAS_H} fill="#081827" />
            <rect x={CANVAS.x} y={0} width={CANVAS.w} height={CANVAS_H} fill="url(#bp-grid)" opacity={0.7} />

            {/* corridors */}
            <g fill="#0a2236">
              <rect x={PLAN.left} y={250} width={PLAN.right - PLAN.left} height={50} />
              <rect x={PLAN.left} y={700} width={PLAN.right - PLAN.left} height={50} />
              <rect x={290} y={300} width={40} height={400} />
              <rect x={850} y={300} width={40} height={400} />
              {/* side corridors and the second corridor through the games wing */}
              <rect x={PLAN.left} y={GAMES.topY} width={GAMES.sideW} height={GAMES.corridorY - GAMES.topY} />
              <rect x={PLAN.right - GAMES.sideW} y={GAMES.topY} width={GAMES.sideW} height={GAMES.corridorY - GAMES.topY} />
              <rect x={PLAN.left} y={GAMES.corridorY} width={PLAN.right - PLAN.left} height={GAMES.corridorH} />
              <rect x={LOBBY.x} y={GAMES.bottomY} width={LOBBY.w} height={GAMES.rowH} />
            </g>
            <g stroke="#2c6a8f" strokeOpacity={0.5} strokeWidth={1.5} strokeDasharray="8 8">
              <line x1={PLAN.left} y1={275} x2={PLAN.right} y2={275} />
              <line x1={PLAN.left} y1={725} x2={PLAN.right} y2={725} />
              <line x1={310} y1={300} x2={310} y2={700} />
              <line x1={870} y1={300} x2={870} y2={700} />
              <line x1={PLAN.left + GAMES.sideW / 2} y1={725} x2={PLAN.left + GAMES.sideW / 2} y2={GAMES_CORRIDOR_MID} />
              <line x1={PLAN.right - GAMES.sideW / 2} y1={725} x2={PLAN.right - GAMES.sideW / 2} y2={GAMES_CORRIDOR_MID} />
              <line x1={PLAN.left} y1={GAMES_CORRIDOR_MID} x2={PLAN.right} y2={GAMES_CORRIDOR_MID} />
            </g>

            {/* core: stairs, lifts and services */}
            <rect
              x={CORE.x}
              y={CORE.y}
              width={CORE.w}
              height={CORE.h}
              fill="#0b1f31"
              stroke="#5ad1ff"
              strokeOpacity={0.3}
              strokeWidth={1.5}
            />
            {FACILITIES.map((facility) => (
              <g key={facility.label}>
                <rect
                  x={facility.x}
                  y={facility.y}
                  width={facility.w}
                  height={facility.h}
                  fill="#0e2739"
                  stroke="#3b7f9f"
                  strokeOpacity={0.45}
                  strokeWidth={1}
                />
                <text
                  x={facility.x + facility.w / 2}
                  y={facility.y + facility.h / 2 + 4}
                  textAnchor="middle"
                  fill="#6ea9c9"
                  fontSize={10}
                  letterSpacing={1.6}
                >
                  {facility.label}
                </text>
                {facility.kind === 'stairs'
                  ? [0, 1, 2, 3, 4].map((i) => (
                      <line
                        key={i}
                        x1={facility.x + 26}
                        y1={facility.y + 40 + i * 12}
                        x2={facility.x + facility.w - 26}
                        y2={facility.y + 40 + i * 12}
                        stroke="#3b7f9f"
                        strokeOpacity={0.35}
                      />
                    ))
                  : null}
                {facility.kind === 'lifts' ? (
                  <g stroke="#3b7f9f" strokeOpacity={0.45} fill="none">
                    <rect x={facility.x + 38} y={facility.y + 36} width={40} height={46} />
                    <rect x={facility.x + 94} y={facility.y + 36} width={40} height={46} />
                  </g>
                ) : null}
                {facility.kind === 'tea' ? (
                  <rect
                    x={facility.x + 30}
                    y={facility.y + 40}
                    width={facility.w - 60}
                    height={12}
                    fill="#3b7f9f"
                    fillOpacity={0.35}
                  />
                ) : null}
              </g>
            ))}

            {/* outer walls */}
            <rect
              x={PLAN.left}
              y={PLAN.top}
              width={PLAN.right - PLAN.left}
              height={PLAN.bottom - PLAN.top}
              fill="none"
              stroke="#5ad1ff"
              strokeOpacity={0.8}
              strokeWidth={5}
            />
            <rect
              x={PLAN.left + 8}
              y={PLAN.top + 8}
              width={PLAN.right - PLAN.left - 16}
              height={PLAN.bottom - PLAN.top - 16}
              fill="none"
              stroke="#5ad1ff"
              strokeOpacity={0.15}
              strokeWidth={1}
            />

            {/* entrance */}
            <line
              x1={LOBBY.x + 20}
              y1={PLAN.bottom}
              x2={LOBBY.x + LOBBY.w - 20}
              y2={PLAN.bottom}
              stroke="#081827"
              strokeWidth={7}
            />
            <path
              d={`M ${LOBBY.x + 20} ${PLAN.bottom} A 100 100 0 0 1 ${LOBBY.x + LOBBY.w - 20} ${PLAN.bottom}`}
              fill="none"
              stroke="#5ad1ff"
              strokeWidth={1}
              strokeOpacity={0.45}
              strokeDasharray="4 4"
            />
            <text
              x={LOBBY.x + LOBBY.w / 2}
              y={PLAN.bottom - 30}
              textAnchor="middle"
              fill="#9fe6ff"
              fontSize={10}
              letterSpacing={2}
            >
              ENTRANCE
            </text>

            {/* north and south department labels, written straight along the corridor */}
            <text x={34} y={268} fill={WINGS[0].accent} fontSize={18} fontWeight={600} letterSpacing={2}>
              {WINGS[0].label}
            </text>
            <text x={34} y={289} fill="#7fb6d4" fontSize={12} letterSpacing={0.6}>
              {`NORTH · ${WINGS[0].titles.length} ROOMS`}
            </text>
            <text x={34} y={717} fill={WINGS[1].accent} fontSize={18} fontWeight={600} letterSpacing={2}>
              {WINGS[1].label}
            </text>
            <text x={34} y={738} fill="#7fb6d4" fontSize={12} letterSpacing={0.6}>
              {`SOUTH · ${WINGS[1].titles.length} ROOMS`}
            </text>

            {ROOMS.map((room) => {
              const project = projectFor(room.title);
              const name = roomLabel(room.title);
              // Narrow rooms use a smaller label and wrap sooner.
              const lines = wrapLabel(
                projectName(project?.title ?? room.title),
                room.w < 170 ? Math.floor((room.w - 8) / 6.2) : 26,
                2
              );
              const deskY = room.y + room.h - 26;
              const centreY = room.y + room.h / 2;
              const labelSize = Math.min(13, Math.max(9.5, (room.w - 12) / (Math.max(1, name.length) * 0.6)));
              const subSize = room.w < 80 ? 8.6 : 9.5;
              const deskW = Math.max(18, Math.min(34, (room.w - 36) / 2));

              const isOpen = openTitle === room.title;

              const body = (
                <g className={isOpen ? 'blueprint-room is-open' : 'blueprint-room'}>
                  <rect
                    x={room.x}
                    y={room.y}
                    width={room.w}
                    height={room.h}
                    className="room-fill"
                    stroke={room.accent}
                    strokeOpacity={0.45}
                    strokeWidth={1.4}
                  />
                  <rect
                    x={room.x + 4}
                    y={room.door === 's' ? room.y + room.h - 7 : room.y + 4}
                    width={room.w - 8}
                    height={3}
                    fill={room.accent}
                    fillOpacity={0.55}
                  />
                  <text
                    x={room.x + room.w / 2}
                    y={centreY - (lines.length > 1 ? 8 : 2)}
                    textAnchor="middle"
                    fill="#e4f5ff"
                    fontSize={labelSize}
                    fontWeight={600}
                    letterSpacing={0.4}
                  >
                    {name}
                  </text>
                  {lines.map((line, index) => (
                    <text
                      key={index}
                      x={room.x + room.w / 2}
                      y={centreY + (lines.length > 1 ? 6 : 12) + index * 11}
                      textAnchor="middle"
                      fill="#7fb6d4"
                      fontSize={subSize}
                      letterSpacing={0.6}
                    >
                      {line.toUpperCase()}
                    </text>
                  ))}
                  {room.h >= 150 ? (
                    <g stroke="#3b7f9f" strokeOpacity={0.65} fill="none">
                      {[room.x + 14, room.x + room.w - 14 - deskW].map((dx) => (
                        <g key={dx}>
                          <rect x={dx} y={deskY - 12} width={deskW} height={12} />
                          <line x1={dx + 8} y1={deskY} x2={dx + 8} y2={deskY + 6} />
                          <line x1={dx + 26} y1={deskY} x2={dx + 26} y2={deskY + 6} />
                        </g>
                      ))}
                    </g>
                  ) : null}
                  <Door room={room} />
                  <Window room={room} />
                </g>
              );

              if (!project) return <g key={room.title}>{body}</g>;

              // Keep the details mark away from the door: each room puts its door on one side.
              const dotX = room.door === 'e' ? room.x + 17 : room.x + room.w - 17;
              const dotY = room.door === 'n' ? room.y + room.h - 18 : room.y + 18;

              const details = (
                <a
                  href={`#project=${encodeURIComponent(projectSlug(project.title))}`}
                  aria-label={`${isOpen ? 'Hide' : 'Show'} details for ${project.title}`}
                  aria-expanded={isOpen}
                  onClick={(event) => {
                    event.preventDefault();
                    setOpenTitle(isOpen ? null : room.title);
                  }}
                >
                  <g className="blueprint-detail">
                    <circle
                      cx={dotX}
                      cy={dotY}
                      r={12}
                      fill={isOpen ? room.accent : '#0b1f31'}
                      stroke={room.accent}
                      strokeOpacity={0.8}
                    />
                    <DetailsGlyph
                      x={dotX}
                      y={dotY}
                      size={19}
                      color={isOpen ? '#081827' : room.accent}
                      backColor={isOpen ? room.accent : '#0b1f31'}
                    />
                  </g>
                </a>
              );

              const toggle = () => setOpenTitle(isOpen ? null : room.title);

              return (
                <g key={room.title}>
                  <g
                    className="blueprint-room-hit"
                    role="button"
                    tabIndex={0}
                    aria-label={`${isOpen ? 'Hide' : 'Show'} details for ${project.title}`}
                    aria-expanded={isOpen}
                    onClick={toggle}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        toggle();
                      }
                    }}
                  >
                    <title>{`${project.title} — ${project.tagline || project.coverNote || project.description}. Select the room for the note.`}</title>
                    {body}
                  </g>
                  {details}
                </g>
              );
            })}

            {/* walking staff, always in the corridors */}
            {ROUTES.map((route, index) => (
              <g
                key={index}
                ref={(el) => {
                  spriteRefs.current[index] = el;
                }}
              >
                <g transform="scale(1.6)">
                  <Sprite palette={route.palette} />
                </g>
              </g>
            ))}

            {/* title block */}
            <g>
              <rect x={24} y={TITLE_Y} width={1152} height={48} fill="#081827" stroke="#5ad1ff" strokeOpacity={0.5} />
              <text x={44} y={TITLE_Y + 20} fill="#d7efff" fontSize={11} letterSpacing={1.8}>
                HEGGIEHUB · FLOOR PLAN 02
              </text>
              <text x={44} y={TITLE_Y + 37} fill="#6ea9c9" fontSize={10} letterSpacing={1}>
                {`${ROOMS.length} ROOMS · 4 DEPARTMENTS · ${ROUTES.length} STAFF ON SHIFT`}
              </text>
              {/* key: a door swing, a window, and the small details dot */}
              <g transform={`translate(620 ${TITLE_Y + 16})`}>
                <path d="M 0 18 A 18 18 0 0 1 18 0" fill="none" stroke="#9fc4da" strokeWidth={1.2} strokeOpacity={0.8} />
                <line x1={0} y1={18} x2={0} y2={0} stroke="#9fc4da" strokeWidth={1.2} strokeOpacity={0.8} />
                <text x={26} y={10} fill="#9fc4da" fontSize={9} letterSpacing={1.2}>
                  DOOR
                </text>
                <g transform="translate(110 12)">
                  <line x1={-9} y1={-2} x2={9} y2={-2} stroke="#b7ecff" strokeWidth={1.2} />
                  <line x1={-9} y1={2} x2={9} y2={2} stroke="#b7ecff" strokeWidth={1.2} />
                  <text x={18} y={4} fill="#9fc4da" fontSize={9} letterSpacing={1.2}>
                    WINDOW
                  </text>
                </g>
                <g transform="translate(248 12)">
                  <circle cx={0} cy={-2} r={12} fill="none" stroke="#9fc4da" strokeWidth={1.2} />
                  <DetailsGlyph x={0} y={-2} size={19} color="#9fc4da" backColor="#081827" />
                  <text x={20} y={4} fill="#9fc4da" fontSize={9} letterSpacing={1.2}>
                    DETAILS
                  </text>
                </g>
              </g>
            </g>

            {/* west wing label, in the left margin so it stays straight and clear */}
            <g>
              <line x1={14} y1={306} x2={14} y2={694} stroke={WINGS[2].accent} strokeOpacity={0.35} strokeWidth={1.5} />
              <line x1={14} y1={306} x2={PLAN.left} y2={306} stroke={WINGS[2].accent} strokeOpacity={0.35} strokeWidth={1.5} />
              <line x1={14} y1={694} x2={PLAN.left} y2={694} stroke={WINGS[2].accent} strokeOpacity={0.35} strokeWidth={1.5} />
              <line x1={14} y1={500} x2={-8} y2={500} stroke={WINGS[2].accent} strokeOpacity={0.55} strokeWidth={1.5} />
              <rect
                x={-142}
                y={464}
                width={134}
                height={72}
                rx={3}
                fill="#0b1f31"
                stroke={WINGS[2].accent}
                strokeOpacity={0.5}
              />
              <text x={-130} y={493} fill={WINGS[2].accent} fontSize={18} fontWeight={600} letterSpacing={1.6}>
                {WINGS[2].label}
              </text>
              <text x={-130} y={516} fill="#7fb6d4" fontSize={12} letterSpacing={0.6}>
                {`WEST · ${WINGS[2].titles.length} ROOMS`}
              </text>
            </g>

            {/* east wing label, in the right margin so it stays straight and clear */}
            <g>
              <line x1={1186} y1={306} x2={1186} y2={694} stroke={WINGS[3].accent} strokeOpacity={0.35} strokeWidth={1.5} />
              <line x1={PLAN.right} y1={306} x2={1186} y2={306} stroke={WINGS[3].accent} strokeOpacity={0.35} strokeWidth={1.5} />
              <line x1={PLAN.right} y1={694} x2={1186} y2={694} stroke={WINGS[3].accent} strokeOpacity={0.35} strokeWidth={1.5} />
              <line x1={1186} y1={500} x2={1196} y2={500} stroke={WINGS[3].accent} strokeOpacity={0.55} strokeWidth={1.5} />
              <rect
                x={1196}
                y={464}
                width={134}
                height={72}
                rx={3}
                fill="#0b1f31"
                stroke={WINGS[3].accent}
                strokeOpacity={0.5}
              />
              <text x={1208} y={493} fill={WINGS[3].accent} fontSize={18} fontWeight={600} letterSpacing={1.6}>
                {WINGS[3].label}
              </text>
              <text x={1208} y={516} fill="#7fb6d4" fontSize={12} letterSpacing={0.6}>
                {`EAST · ${WINGS[3].titles.length} ROOMS`}
              </text>
            </g>
          </svg>

          {openProject && openRoom ? (
            <div
              ref={panelRef}
              className="mt-2 rounded-md border bg-[#0b1f31] p-5 text-left"
              style={{ borderColor: `${openRoom.accent}66` }}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p
                    className="text-[11px] tracking-[0.18em]"
                    style={{ color: openRoom.accent }}
                  >
                    {`ROOM · ${roomLabel(openProject.title).toUpperCase()}`}
                    {openWing ? ` · ${openWing.label}` : ''}
                  </p>
                  <h3 className="mt-1 text-xl normal-case tracking-normal text-[#e4f5ff]">
                    {openProject.title}
                  </h3>
                  <p className="mt-1 text-sm text-[#9fc4da]">
                    {openProject.tagline || openProject.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenTitle(null)}
                  aria-label="Close room details"
                  className="shrink-0 rounded-full border border-[#2c6a8f] px-2.5 py-0.5 text-lg leading-6 text-[#9fc4da] transition-colors hover:border-[#9fe6ff] hover:text-[#e4f5ff]"
                >
                  ×
                </button>
              </div>

              <div className="mt-3 space-y-2 text-sm leading-relaxed text-[#b9d7e8]">
                {(openProject.moreInfo || openProject.description)
                  .split('\n')
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {openProject.tags.slice(0, 5).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[#24506c] px-2 py-0.5 text-[11px] text-[#9fc4da]"
                  >
                    {tag}
                  </span>
                ))}
                {openProject.year ? (
                  <span className="rounded-full border border-[#24506c] px-2 py-0.5 text-[11px] text-[#9fc4da]">
                    {openProject.year}
                  </span>
                ) : null}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-medium">
                <a
                  href={`#project=${encodeURIComponent(projectSlug(openProject.title))}`}
                  onClick={() => {
                    // The hash may already hold this room, so nudge the shelf to open it again.
                    const target = `#project=${encodeURIComponent(projectSlug(openProject.title))}`;
                    if (window.location.hash === target) {
                      window.dispatchEvent(new HashChangeEvent('hashchange'));
                    }
                  }}
                  className="rounded-md px-3 py-1.5 text-[#081827]"
                  style={{ background: openRoom.accent }}
                >
                  Full details
                </a>
                {openProject.liveUrl ? (
                  <a
                    href={openProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-md border border-[#2c6a8f] px-3 py-1.5 text-[#d7efff] transition-colors hover:border-[#9fe6ff]"
                  >
                    {openProject.type === 'tool' ? 'Open tool' : 'Open site'}
                  </a>
                ) : null}
                {openProject.repoUrl ? (
                  <a
                    href={openProject.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-md border border-[#2c6a8f] px-3 py-1.5 text-[#d7efff] transition-colors hover:border-[#9fe6ff]"
                  >
                    Code
                  </a>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
        {/* phones get the same rooms as a list, so nothing needs a sideways scroll */}
        <div className="mt-8 space-y-6 lg:hidden">
          <div className="flex flex-wrap justify-center gap-2">
            {WINGS.map((wing) => (
              <a
                key={wing.id}
                href={`#office-${wing.id}`}
                className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wider"
                style={{ borderColor: `${wing.accent}66`, color: wing.accent }}
              >
                <span className="h-2 w-2 rounded-full" style={{ background: wing.accent }} />
                {wing.label}
              </a>
            ))}
          </div>
          {WINGS.map((wing) => (
            <div key={wing.id} id={`office-${wing.id}`} className="scroll-mt-24">
              <h3
                className="flex flex-wrap items-center gap-2 text-sm tracking-wider"
                style={{ color: wing.accent }}
              >
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: wing.accent }} />
                {wing.label}
                <span className="text-xs font-normal tracking-normal text-muted-foreground">
                  {wing.titles.length} rooms
                </span>
              </h3>
              <ul className="mt-3 grid gap-2">
                {wing.titles.map((title) => {
                  const project = projectFor(title);
                  if (!project) return null;
                  return (
                    <li
                      key={title}
                      className="flex items-start justify-between gap-3 rounded-md border bg-card px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium">{roomLabel(title)}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {projectName(project.title)}
                        </p>
                      </div>
                      <div className="flex shrink-0 gap-3 text-xs">
                        <a
                          href={`#project=${encodeURIComponent(projectSlug(project.title))}`}
                          className="underline underline-offset-2"
                        >
                          Details
                        </a>
                        {project.liveUrl ? (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline underline-offset-2"
                          >
                            Open
                          </a>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
