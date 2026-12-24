// Games with a short silent clip in /public/demos. Each clip uses its slug
// for both files: <slug>.mp4 and <slug>.jpg (the poster frame).
export const DEMO_CLIPS: { title: string; slug: string }[] = [
  { title: 'Down, Down, Down', slug: 'down-down-down' },
  { title: 'Guardians of Arcana', slug: 'guardians-of-arcana' },
  { title: 'Helios Elements', slug: 'helios-elements' },
  { title: 'Helix Space', slug: 'helix-space' },
  { title: 'ZoomZac', slug: 'zoomzac' },
  { title: 'HEGGIE:Space Game', slug: 'space-game' },
  { title: 'Abyss', slug: 'abyss' },
  { title: 'Helios: Medley', slug: 'helios-medley' },
  { title: 'HELIOS:TIMELINES', slug: 'helios-timelines' },
  { title: 'Candy Chaos', slug: 'candy-chaos' },
  { title: 'Helios Blocks', slug: 'helios-blocks' },
  { title: 'Game Night', slug: 'game-night' },
];

const CLIP_BY_TITLE = new Map(DEMO_CLIPS.map((clip) => [clip.title, clip.slug]));

// The clip slug for a project title, or null when the project has no clip.
export const demoClipSlug = (title: string) => CLIP_BY_TITLE.get(title) ?? null;
