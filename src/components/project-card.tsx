import type { Project } from '@/types/project';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ExternalLink, Github, Images, Info } from 'lucide-react';
import { iconByName } from '@/components/project-icons';
import { projectSlug } from '@/lib/project-slug';

interface ProjectCardProps {
  project: Project;
  isNew?: boolean;
  onShowInfo?: (project: Project) => void;
  onShowShots?: (project: Project) => void;
}

const MAX_TAGS = 4;

const statusClass: Record<NonNullable<Project['status']>, string> = {
  Live: 'status-live',
  Prototype: 'status-prototype',
  Offline: 'border-border bg-muted text-muted-foreground',
  'Old version': 'border-border bg-muted text-muted-foreground',
};

export function ProjectCard({ project, isNew, onShowInfo, onShowShots }: ProjectCardProps) {
  const ProjectIcon = project.icon || iconByName(project.iconName);
  const kindFromTags = ['Game', 'Web App', 'Web Page', 'Research', 'Books'].find((tag) =>
    project.tags.includes(tag)
  );
  const kind = project.kind || (project.type === 'tool' ? 'Tool' : kindFromTags || 'Project');
  // The kind already shows as a badge, so do not repeat it as a tag.
  const tags = project.tags.filter((tag) => tag !== kind);
  const visibleTags = tags.slice(0, MAX_TAGS);
  const extraTags = tags.length - visibleTags.length;
  const openLabel = project.type === 'tool' ? 'Open tool' : 'Open';
  const shots = project.shots ?? [];
  const cover = project.imageUrl || shots[0];
  const shotLabel = shots.length === 1 ? 'screenshot' : 'screenshots';
  const statusText = project.status;

  return (
    <article
      id={`project-${project.id ?? projectSlug(project.title)}`}
      className="group flex h-full scroll-mt-24 flex-col overflow-hidden rounded-lg border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-accent hover:shadow-lg"
    >
      {cover ? (
        onShowShots ? (
          <button
            type="button"
            onClick={() => onShowShots(project)}
            aria-label={`See ${shots.length} ${shotLabel} of ${project.title}`}
            className="relative block aspect-[16/10] w-full overflow-hidden border-b bg-muted text-left"
          >
            <img
              src={cover}
              alt={`Screenshot of ${project.title}`}
              width={1280}
              height={800}
              loading="lazy"
              className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-background/90 px-2 py-0.5 text-[11px] font-medium text-foreground shadow">
              <Images className="h-3 w-3" />
              {shots.length}
            </span>
          </button>
        ) : (
          <div className="relative aspect-[16/10] w-full overflow-hidden border-b bg-muted">
            <img
              src={cover}
              alt={`Screenshot of ${project.title}`}
              width={1280}
              height={800}
              loading="lazy"
              className="h-full w-full object-cover object-top"
            />
          </div>
        )
      ) : (
        <div className="relative flex aspect-[16/10] w-full flex-col items-center justify-center gap-2 overflow-hidden border-b bg-gradient-to-br from-secondary/50 via-muted to-background px-6 text-center">
          <ProjectIcon className="h-10 w-10 text-accent/70" />
          <p className="text-sm font-medium text-foreground">No screenshot yet</p>
          {project.coverNote ? (
            <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">{project.coverNote}</p>
          ) : null}
        </div>
      )}

      <div className="flex flex-grow flex-col p-5">
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-accent/15">
            <ProjectIcon className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-lg font-semibold normal-case tracking-normal">
              {project.title}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="text-[11px] font-medium">
                {kind}
              </Badge>
              {statusText ? (
                <span
                  className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${statusClass[statusText]}`}
                >
                  {statusText}
                </span>
              ) : null}
              {isNew ? (
                <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-semibold text-accent-foreground">
                  New
                </span>
              ) : null}
              {project.year && <span className="text-xs text-muted-foreground">{project.year}</span>}
            </div>
          </div>
        </div>

        <p className="mt-3 flex-grow text-sm leading-relaxed text-muted-foreground">
          {project.tagline || project.description}
        </p>

        {visibleTags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {visibleTags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground"
              >
                {tag}
              </span>
            ))}
            {extraTags > 0 && (
              <span
                className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground"
                title={tags.slice(MAX_TAGS).join(', ')}
              >
                +{extraTags}
              </span>
            )}
          </div>
        )}

        {project.checkedOn ? (
          <p className="mt-2 text-[11px] text-muted-foreground">Shots checked {project.checkedOn}</p>
        ) : null}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {project.moreInfo && onShowInfo && (
              <Button variant="outline" size="sm" onClick={() => onShowInfo(project)}>
                <Info className="mr-1.5 h-4 w-4" />
                More info
              </Button>
            )}

            {project.repoUrl && (
              <Button variant="outline" size="sm" asChild>
                <a href={project.repoUrl} target="_blank" rel="noopener noreferrer">
                  <Github className="mr-1.5 h-4 w-4" />
                  Code
                </a>
              </Button>
            )}
          </div>

          {project.liveUrl && (
            <Button size="sm" asChild className="ml-auto bg-accent text-accent-foreground hover:bg-accent/90">
              <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                {openLabel}
                <ExternalLink className="ml-1.5 h-4 w-4" />
              </a>
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
