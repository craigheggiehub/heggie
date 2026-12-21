// src/components/bio-section.tsx
'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, NotebookPen, Pause, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

// Three short facts. Keep them true and keep them short.
const facts = [
  { label: 'By day', value: 'Senior Technical Product Manager' },
  { label: 'Here', value: 'A hobby and a learning log' },
  { label: 'Built with', value: 'My son Zac, and AI tools' },
];

// The short version of the story: where it started, where it is, where it goes.
const arc = [
  {
    label: 'Then',
    title: 'Small pages, built by hand.',
    body: 'HeggieHub started several years ago, when AI tools could do very little. The early learning was the point: one small page at a time, then a fix, then another page.',
  },
  {
    label: 'Now',
    title: 'AI writes, I check.',
    body: 'I plan the work and ask an AI tool for a build. Then I test it: the links, the numbers, the small screens. Zac picks the stories, the races and the songs.',
  },
  {
    label: 'Next',
    title: 'Keep up as it moves.',
    body: 'AI changes fast, and that is the part I find most interesting. This site is the record of what I try, and the reason I keep learning.',
  },
];

// One lesson per build. `tag` says what kind of work it was.
const notes = [
  {
    tag: 'Evidence',
    project: 'Helios Energy Intelligence',
    lesson: 'A number needs a date.',
    body: 'I held each claim against a primary source and put the date beside it. A range is more honest than one flattering figure.',
    href: 'https://heliosuk.netlify.app/',
  },
  {
    tag: 'With Zac',
    project: 'Emberglow',
    lesson: 'Build with the reader in the room.',
    body: 'Zac was eight when it started. He picked the story and the songs. For a young reader, sound and colour did more than long text.',
    href: 'https://emberglow.netlify.app/',
  },
  {
    tag: 'Method',
    project: 'Every build',
    lesson: 'Ask for a build, then test it.',
    body: 'AI can write a page in minutes. It cannot tell you that a link is dead, or that a table does not fit a phone. I test each build by hand before it goes live.',
  },
  {
    tag: 'Scope',
    project: 'HEGGIE:Space Game',
    lesson: 'Depth needs an easy door.',
    body: 'The game carries banks, loans and insurance. On the hard setting that depth hides the fun, so the easy setting is the front door.',
    href: 'https://heggiegame.netlify.app/captain',
  },
  {
    tag: 'Structure',
    project: 'Zany Arcade Company',
    lesson: 'One studio, many small parts.',
    body: 'Games, books and a calm toolkit sit on one site. Clear sections stop it from turning into a cupboard.',
    href: 'https://zacarcade.netlify.app/',
  },
  {
    tag: 'With Zac',
    project: 'ZoomZac',
    lesson: 'Small hands come first.',
    body: 'Touch controls were not a nice extra for a game built for young drivers. They were the main way to play.',
    href: 'https://zoomzac.netlify.app/',
  },
  {
    tag: 'Design',
    project: 'The floor plan',
    lesson: 'A small picture beats a word.',
    body: 'The details mark is an eye in a frame. It fits a room corner where a label would not, and it stays sharp at any size.',
  },
];

const ROTATION_MS = 20000;

export function BioSection() {
  const [index, setIndex] = useState(0);
  // True while a mouse is over the block or a keyboard has focus in it.
  const [paused, setPaused] = useState(false);
  // A phone cannot hover, so it never holds the timer with a hover.
  const [canHover, setCanHover] = useState(false);
  // The reader can stop the timer for good with the button. A phone has no hover.
  const [stopped, setStopped] = useState(false);
  // null until the system setting is read, so no timer starts on the first paint.
  const [reduceMotion, setReduceMotion] = useState<boolean | null>(null);

  const next = useCallback(() => {
    setIndex((current) => (current + 1) % notes.length);
  }, []);

  const previous = useCallback(() => {
    setIndex((current) => (current - 1 + notes.length) % notes.length);
  }, []);

  // Follow the system setting for less motion, and note if this device can hover.
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const hover = window.matchMedia('(hover: hover)');
    const update = () => {
      setReduceMotion(motion.matches);
      setCanHover(hover.matches);
    };
    update();
    motion.addEventListener('change', update);
    hover.addEventListener('change', update);
    return () => {
      motion.removeEventListener('change', update);
      hover.removeEventListener('change', update);
    };
  }, []);

  // Show a new note on a timer. The reader can stop it with the pause button,
  // and it holds while the pointer or the keyboard is on the block. The count
  // restarts after any change, so a note the reader picks stays for a full turn.
  // It never starts when the system asks for less motion.
  useEffect(() => {
    if (paused || stopped || reduceMotion !== false) return;
    const timer = setInterval(next, ROTATION_MS);
    return () => clearInterval(timer);
  }, [index, paused, stopped, reduceMotion, next]);

  const note = notes[index];

  return (
    <section id="about" className="section-padding scroll-mt-20 bg-secondary/10 dark:bg-black/20">
      <div className="container mx-auto max-w-4xl">
        <Card className="border border-border shadow-lg">
          <CardHeader>
            <CardTitle className="mb-2 text-3xl">About Craig</CardTitle>
            <CardDescription>A hobby, a learning project, and a thing I build with my son.</CardDescription>
          </CardHeader>

          <CardContent className="space-y-8">
            <div className="space-y-4 text-lg leading-relaxed">
              <p>
                I am Craig Heggie. By day I am a Senior Technical Product Manager, with many years
                in IT. This site is not my job. It is a hobby, a way to learn, and something I build
                with my son Zac.
              </p>
              <p className="text-muted-foreground">
                HeggieHub started several years ago. At that time AI tools could not do much, so I
                built each page and each game by hand. That early work mattered. It showed me what a
                clear instruction needs, where AI still fails, and how to test the result.
              </p>
              <p className="text-muted-foreground">
                Now AI does much of the typing. I plan the work, ask for a build, then check it by
                hand. Zac picks the stories, the racers and the songs. When he says a game is
                boring, we change it. That is the best part of the whole thing.
              </p>
              <p className="text-muted-foreground">
                The part that keeps me here is what comes next. AI gets better each year, and this
                site is how I keep up. Some builds work well. All of them taught me something, and
                the notes below are the proof.
              </p>
            </div>

            <dl className="grid gap-3 sm:grid-cols-3">
              {facts.map((fact) => (
                <div key={fact.label} className="rounded-lg border bg-card px-4 py-3">
                  <dt className="text-xs uppercase tracking-wider text-muted-foreground">{fact.label}</dt>
                  <dd className="mt-1 text-sm font-semibold">{fact.value}</dd>
                </div>
              ))}
            </dl>

            <div className="grid gap-3 sm:grid-cols-3">
              {arc.map((step) => (
                <div key={step.label} className="rounded-lg border bg-card/60 px-4 py-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-accent">{step.label}</p>
                  <p className="mt-1 font-semibold">{step.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
                </div>
              ))}
            </div>

            <div
              className="rounded-lg border border-dashed p-5"
              onPointerEnter={(event) => {
                if (canHover && event.pointerType === 'mouse') setPaused(true);
              }}
              onPointerLeave={() => setPaused(false)}
              onFocusCapture={() => {
                // Hold for a reader on a keyboard, but not after a tap.
                // The check waits a frame, so the browser has set focus-visible.
                requestAnimationFrame(() => {
                  if (document.activeElement?.matches(':focus-visible')) setPaused(true);
                });
              }}
              onBlurCapture={() => setPaused(false)}
              onKeyDown={(event) => {
                if (event.key === 'ArrowRight') {
                  event.preventDefault();
                  next();
                }
                if (event.key === 'ArrowLeft') {
                  event.preventDefault();
                  previous();
                }
              }}
            >
              <div className="flex flex-wrap items-center gap-2">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <NotebookPen className="h-4 w-4 text-accent" />
                  Notes from the bench
                </p>
              </div>
              <p className="mt-1 min-h-4 text-xs text-muted-foreground" aria-hidden="true">
                {reduceMotion === null
                  ? ''
                  : reduceMotion || stopped
                    ? 'Auto-change is off'
                    : paused
                      ? 'On hold while you read'
                      : `Changes every ${ROTATION_MS / 1000} seconds`}
              </p>

              <div aria-live="polite" className="mt-4">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="rounded-full bg-accent/15 px-2 py-0.5 text-xs font-semibold uppercase tracking-wider text-accent">
                    {note.tag}
                  </span>
                  <span className="text-xs uppercase tracking-wider text-muted-foreground">{note.project}</span>
                </div>

                <p className="mt-2 text-xl font-semibold">{note.lesson}</p>
                <p className="mt-2 min-h-[5.5rem] leading-relaxed text-muted-foreground">{note.body}</p>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t pt-3">
                <div
                  className="grid w-full grid-cols-4 justify-items-center gap-1 sm:flex sm:w-auto sm:flex-wrap sm:items-center"
                  role="group"
                  aria-label="Choose a note"
                >
                  {notes.map((item, itemIndex) => (
                    <button
                      key={item.project}
                      type="button"
                      onClick={() => setIndex(itemIndex)}
                      aria-label={`Show note ${itemIndex + 1}: ${item.lesson}`}
                      aria-current={itemIndex === index ? 'true' : undefined}
                      className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-accent/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span
                        className={`h-2.5 rounded-full transition-all ${
                          itemIndex === index ? 'w-6 bg-accent' : 'w-2.5 bg-muted-foreground/30'
                        }`}
                      />
                    </button>
                  ))}
                </div>

                <div className="ml-auto flex items-center gap-1">
                  <span className="mr-1 text-xs tabular-nums text-muted-foreground">
                    {index + 1} / {notes.length}
                  </span>
                  {reduceMotion === false ? (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setStopped((current) => !current)}
                      title={stopped ? 'Start auto-change' : 'Pause auto-change'}
                      aria-label={stopped ? 'Start auto-change' : 'Pause auto-change'}
                      className="h-11 w-11"
                    >
                      {stopped ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                    </Button>
                  ) : null}
                  <Button variant="ghost" size="icon" onClick={previous} title="Previous note" aria-label="Previous note">
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={next} title="Next note" aria-label="Next note">
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {'href' in note && note.href ? (
                <a
                  href={note.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline"
                >
                  See the build
                  <ArrowUpRight className="h-4 w-4" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              ) : null}
            </div>
          </CardContent>

          <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-t pt-6">
            <p className="text-sm text-muted-foreground">
              Nothing here is sold. Every project is free to open, and no account is needed.
            </p>
            <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90">
              <Link href="/#shelf">
                See the projects
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    </section>
  );
}
