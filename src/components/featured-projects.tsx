import { ExternalLink, Info } from 'lucide-react';
import { iconByName } from '@/components/project-icons';
import { Button } from '@/components/ui/button';
import { projectSlug } from '@/lib/project-slug';
import type { Project } from '@/types/project';

const FEATURED_TITLES = ['Helios Energy Intelligence', 'Emberglow', 'Down, Down, Down'];

// Three builds to start with, shown right under the hero.
export function FeaturedProjects({ projects }: { projects: Project[] }) {
  const featured = FEATURED_TITLES.map((title) =>
    projects.find((project) => project.title === title)
  ).filter((project): project is Project => Boolean(project));

  if (featured.length === 0) return null;

  return (
    <section id="featured" className="scroll-mt-20 border-b section-padding">
      <div className="container mx-auto">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl">Featured work</h2>
          <p className="mt-3 text-muted-foreground">
            Three builds to start with. Open one, or see all {projects.length} in the list below.
          </p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {featured.map((project) => {
            const ProjectIcon = project.icon || iconByName(project.iconName);
            const cover = project.imageUrl || project.shots?.[0];
            const slug = project.id ?? projectSlug(project.title);
            const kind = project.kind || (project.type === 'tool' ? 'Tool' : 'Project');

            return (
              <article
                key={project.title}
                className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-accent hover:shadow-lg"
              >
                {cover ? (
                  project.liveUrl ? (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${project.title}`}
                      className="block aspect-[16/10] w-full overflow-hidden border-b bg-muted"
                    >
                      <img
                        src={cover}
                        alt={`Screenshot of ${project.title}`}
                        width={1280}
                        height={800}
                        className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </a>
                  ) : (
                    <div className="aspect-[16/10] w-full overflow-hidden border-b bg-muted">
                      <img
                        src={cover}
                        alt={`Screenshot of ${project.title}`}
                        width={1280}
                        height={800}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  )
                ) : (
                  <div className="flex aspect-[16/10] w-full flex-col items-center justify-center gap-2 border-b bg-gradient-to-br from-secondary/40 via-muted to-background px-6 text-center">
                    <ProjectIcon className="h-8 w-8 text-accent/70" />
                    <p className="text-sm font-medium">{project.title}</p>
                  </div>
                )}

                <div className="flex flex-grow flex-col p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border px-2 py-0.5 text-[11px] font-medium">
                      {kind}
                    </span>
                    {project.year ? (
                      <span className="text-xs text-muted-foreground">{project.year}</span>
                    ) : null}
                  </div>
                  <h3 className="mt-2 text-lg font-semibold normal-case tracking-normal">
                    {project.title}
                  </h3>
                  <p className="mt-2 flex-grow text-sm leading-relaxed text-muted-foreground">
                    {project.tagline || project.description}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {project.liveUrl ? (
                      <Button
                        size="sm"
                        asChild
                        className="bg-accent text-accent-foreground hover:bg-accent/90"
                      >
                        <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                          Open
                          <ExternalLink className="ml-1.5 h-4 w-4" />
                        </a>
                      </Button>
                    ) : null}
                    <Button size="sm" variant="outline" asChild>
                      <a href={`#project=${encodeURIComponent(slug)}`}>
                        <Info className="mr-1.5 h-4 w-4" />
                        More info
                      </a>
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
