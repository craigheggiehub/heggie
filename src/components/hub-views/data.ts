import type { CSSProperties } from 'react';
import { projectSlug } from '@/lib/project-slug';
import type { Project } from '@/types/project';

// Extra style properties for CSS custom properties, e.g. { '--c': accent }.
export const cssVars = (vars: Record<string, string>) => vars as CSSProperties;

export type HubItem = {
  id: string; // Project slug, shared by every view and the shelf
  title: string; // Full title, as written in the data file
  label: string; // Short room name, shown on a room, floor, pod or tile
  fullName: string; // Project name without the bracketed note
  project: Project;
};

export type HubDept = {
  id: string;
  label: string;
  accent: string;
  titles: string[];
  items: HubItem[];
};

export type ViewProps = {
  depts: HubDept[];
  openId: string | null;
  onSelect: (id: string | null) => void;
  compact?: boolean; // Phone layout, on views that have one
};

export const projectName = (title: string) => title.split(' (')[0];

// Break a long name into a small number of lines, so no label ends in an ellipsis.
export function wrapLabel(value: string, maxChars: number, maxLines: number): string[] {
  // Split after a colon when a single word is too wide for the space.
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

// Departments, each in its own wing or block. Every title is one project.
export const DEPT_SOURCE: { id: string; label: string; accent: string; titles: string[] }[] = [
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
      'Game Night',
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

// Match each department title to its project, so every view shows the same rooms.
export function buildDepartments(projects: Project[]): HubDept[] {
  const byId = new Map(projects.map((project) => [project.id ?? projectSlug(project.title), project] as const));
  return DEPT_SOURCE.map((dept) => ({
    id: dept.id,
    label: dept.label,
    accent: dept.accent,
    titles: dept.titles,
    items: dept.titles.flatMap((title) => {
      const project = byId.get(projectSlug(title));
      if (!project) return [];
      return [
        {
          id: projectSlug(title),
          title,
          label: project.room || projectName(title),
          fullName: projectName(project.title),
          project,
        },
      ];
    }),
  }));
}

// A small, repeatable pseudo-random number, so art on the server and the client matches.
export function seeded(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
