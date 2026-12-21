import Link from 'next/link';
import { ArrowRight, Github, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Project } from '@/types/project';

export function HeroSection({ projects }: { projects: Project[] }) {
  const sectionOf = (project: Project) =>
    project.section ?? (project.type === 'tool' ? 'tools' : 'projects');

  const stats = [
    { label: 'My Projects', value: projects.filter((project) => sectionOf(project) === 'projects').length },
    { label: 'Previous version', value: projects.filter((project) => sectionOf(project) === 'previous').length },
    { label: 'Tools', value: projects.filter((project) => sectionOf(project) === 'tools').length },
  ];

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b bg-gradient-to-b from-secondary/10 via-background to-background"
      style={{
        backgroundImage:
          'linear-gradient(to right, hsl(var(--border) / 0.35) 1px, transparent 1px), linear-gradient(to bottom, hsl(var(--border) / 0.35) 1px, transparent 1px)',
        backgroundSize: '32px 32px',
      }}
    >
      <div className="container mx-auto max-w-4xl section-padding text-center">
        <span className="inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5 text-accent" />
          Craig Heggie · Senior Technical Product Manager
        </span>

        <h1 className="mt-6 text-4xl sm:text-5xl lg:text-6xl">HeggieHub</h1>

        <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          A working set of games, apps and experiments. The ideas are mine. AI is a tool that helps
          me build them, and I test each one before it goes live.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg" className="group bg-accent text-accent-foreground hover:bg-accent/90">
            <Link href="#shelf">
              See my work
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <a href="https://github.com/Hudmebac" target="_blank" rel="noopener noreferrer">
              <Github className="mr-2 h-4 w-4" />
              GitHub
            </a>
          </Button>
        </div>

        <dl className="mx-auto mt-10 grid max-w-xl grid-cols-3 gap-4">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-lg border bg-card px-2 py-4">
              <dt className="text-xs uppercase tracking-wider text-muted-foreground">{stat.label}</dt>
              <dd className="mt-1 text-2xl font-semibold">{stat.value}</dd>
            </div>
          ))}
        </dl>

        <p className="mx-auto mt-6 max-w-xl text-sm text-muted-foreground">
          A personal learning log. Some of these work well, some taught me a lesson, all are free
          to try.
        </p>
      </div>
    </section>
  );
}
