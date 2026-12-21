'use client';

import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Info, Pause, Play } from 'lucide-react';
import { iconByName } from '@/components/project-icons';
import { Button } from '@/components/ui/button';
import { projectSlug } from '@/lib/project-slug';
import type { Project } from '@/types/project';

// Games, each with a short silent clip of real play.
const DEMOS = [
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
];

function DemoCard({
  project,
  slug,
  active,
  onActivate,
  onRelease,
}: {
  project: Project;
  slug: string;
  active: boolean;
  onActivate: () => void;
  onRelease: () => void;
}) {
  const shots = project.shots?.length ? project.shots : project.imageUrl ? [project.imageUrl] : [];
  const videoSrc = `/demos/${slug}.mp4`;
  const poster = `/demos/${slug}.jpg`;
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [userChoice, setUserChoice] = useState<'play' | 'pause' | null>(null);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const cardRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  // One clip plays at a time, and only on hover or after a press of Play.
  const wantPlay =
    active && !reduceMotion && visible && (hovered ? userChoice !== 'pause' : userChoice === 'play');

  // When another clip starts, drop any pinned Play on this card.
  useEffect(() => {
    if (!active && userChoice === 'play') setUserChoice(null);
  }, [active, userChoice]);

  const ProjectIcon = project.icon || iconByName(project.iconName);
  const kind = project.kind || (project.type === 'tool' ? 'Tool' : 'Project');
  const id = project.id ?? projectSlug(project.title);
  const openLabel = project.type === 'tool' ? 'Open tool' : 'Open';

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduceMotion(motion.matches);
    update();
    motion.addEventListener('change', update);
    return () => motion.removeEventListener('change', update);
  }, []);

  // Only play while the card is on screen.
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => setVisible(entries[0]?.isIntersecting ?? true),
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Play the clip only on hover or after a press of Play, and only while on screen.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || videoFailed) return;
    if (!wantPlay) {
      video.pause();
      return;
    }
    const play = video.play();
    if (play && typeof play.catch === 'function') play.catch(() => {});
  }, [wantPlay, videoFailed]);

  // Fallback loop for the screenshots if a clip cannot load.
  useEffect(() => {
    if (!videoFailed || !wantPlay || shots.length < 2) return;
    const step = Math.max(1600, 8000 / shots.length);
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % shots.length), step);
    return () => window.clearInterval(timer);
  }, [videoFailed, wantPlay, shots.length]);

  return (
    <article
      ref={cardRef}
      className="group flex w-full flex-col overflow-hidden rounded-lg border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-accent hover:shadow-lg md:w-[calc(50%_-_0.625rem)] lg:w-[calc(33.333%_-_0.8333rem)] xl:w-[calc(25%_-_0.9375rem)]"
      onMouseEnter={() => {
        setHovered(true);
        if (userChoice !== 'pause') onActivate();
      }}
      onMouseLeave={() => {
        setHovered(false);
        if (userChoice === 'pause') setUserChoice(null);
        if (userChoice !== 'play') onRelease();
      }}
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b bg-muted">
        <a
          href={project.liveUrl || `#project=${encodeURIComponent(id)}`}
          target={project.liveUrl ? '_blank' : undefined}
          rel={project.liveUrl ? 'noopener noreferrer' : undefined}
          aria-label={`Open ${project.title}`}
          className="block h-full w-full"
        >
          {!videoFailed ? (
            <video
              ref={videoRef}
              src={videoSrc}
              poster={poster}
              muted
              loop
              playsInline
              preload="metadata"
              width={720}
              height={450}
              aria-label={`${project.title} gameplay clip`}
              className="absolute inset-0 h-full w-full object-cover object-top"
              onError={() => setVideoFailed(true)}
            />
          ) : (
            <>
              {shots.map((shot, i) => (
                <img
                  key={shot}
                  src={shot}
                  alt={`${project.title}, view ${i + 1} of ${shots.length}`}
                  width={720}
                  height={450}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover object-top"
                  style={{
                    opacity: i === index ? 1 : 0,
                    transition: 'opacity 600ms ease',
                  }}
                />
              ))}
              {shots.length > 1 ? (
                <span
                  className="absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-background/80 px-2 py-1 shadow"
                  aria-hidden="true"
                >
                  {shots.map((shot, i) => (
                    <span
                      key={shot}
                      className={
                        'h-1.5 rounded-full transition-all ' +
                        (i === index ? 'w-4 bg-accent' : 'w-1.5 bg-muted-foreground/40')
                      }
                    />
                  ))}
                </span>
              ) : null}
            </>
          )}
        </a>
        <span className="pointer-events-none absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-background/90 px-2 py-0.5 text-[11px] font-medium text-foreground shadow">
          <Play className="h-3 w-3" />
          {!videoFailed ? 'Gameplay' : reduceMotion ? 'Preview' : 'Loop'}
        </span>
        {!videoFailed ? (
          <button
            type="button"
            onClick={() => {
              const video = videoRef.current;
              const isPlaying = video ? !video.paused : wantPlay;
              if (isPlaying) {
                setUserChoice('pause');
                if (!hovered) onRelease();
              } else {
                setUserChoice('play');
                onActivate();
              }
            }}
            aria-label={wantPlay ? `Pause ${project.title} clip` : `Play ${project.title} clip`}
            className="absolute bottom-2 right-2 grid h-9 w-9 place-items-center rounded-full bg-background/90 text-foreground shadow ring-1 ring-border transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            {wantPlay ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
        ) : null}
      </div>

      <div className="flex flex-grow flex-col p-5">
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-accent/15">
            <ProjectIcon className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border px-2 py-0.5 text-[11px] font-medium">{kind}</span>
              {project.year ? (
                <span className="text-xs text-muted-foreground">{project.year}</span>
              ) : null}
            </div>
            <h3 className="mt-1.5 text-lg font-semibold normal-case tracking-normal">
              {project.title}
            </h3>
          </div>
        </div>

        <p className="mt-3 flex-grow text-sm leading-relaxed text-muted-foreground">
          {project.tagline || project.description}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {project.liveUrl ? (
            <Button size="sm" asChild className="bg-accent text-accent-foreground hover:bg-accent/90">
              <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                {openLabel}
                <ExternalLink className="ml-1.5 h-4 w-4" />
              </a>
            </Button>
          ) : null}
          <Button size="sm" variant="outline" asChild>
            <a href={`#project=${encodeURIComponent(id)}`}>
              <Info className="mr-1.5 h-4 w-4" />
              More info
            </a>
          </Button>
        </div>
      </div>
    </article>
  );
}

// Games in short silent clips of real play.
export function DemoShowcase({ projects }: { projects: Project[] }) {
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const demos = DEMOS.map(({ title, slug }) => {
    const project = projects.find((item) => item.title === title);
    return project ? { project, slug } : null;
  }).filter((demo): demo is { project: Project; slug: string } => demo !== null);

  if (demos.length === 0) return null;

  return (
    <section id="demos" className="scroll-mt-20 border-b bg-muted/20 section-padding">
      <div className="container mx-auto">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl">Game demos</h2>
          <p className="mt-3 text-muted-foreground">
            Short silent clips of real play from the games on this page. Hover over a card or press
            Play to watch a clip. Select Open to play the game.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-5">
          {demos.map(({ project, slug }) => (
            <DemoCard
              key={project.title}
              project={project}
              slug={slug}
              active={activeSlug === slug}
              onActivate={() => setActiveSlug(slug)}
              onRelease={() => setActiveSlug((current) => (current === slug ? null : current))}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
