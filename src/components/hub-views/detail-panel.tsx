'use client';

import type { Ref } from 'react';
import { projectSlug } from '@/lib/project-slug';
import type { HubDept, HubItem } from './data';

// The note under the chosen view. Every view opens this same panel,
// so the links and the text never change from one world to the next.
export function HubDetailPanel({
  item,
  dept,
  onClose,
  panelRef,
}: {
  item: HubItem;
  dept: HubDept;
  onClose: () => void;
  panelRef: Ref<HTMLDivElement>;
}) {
  const project = item.project;
  const paragraphs = (project.moreInfo || project.description)
    .split('\n')
    .filter(Boolean)
    .slice(0, 2);
  const hash = `#project=${encodeURIComponent(projectSlug(project.title))}`;

  return (
    <div
      ref={panelRef}
      role="region"
      aria-label={`Details for ${project.title}`}
      className="mt-4 overflow-hidden rounded-2xl border bg-card shadow-sm"
      style={{ borderColor: `color-mix(in srgb, ${dept.accent} 45%, hsl(var(--border)))` }}
    >
      <div className="h-1 w-full" style={{ background: `linear-gradient(90deg, ${dept.accent}, transparent)` }} />
      <div className="p-5 text-left">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: dept.accent }} />
              <span>{dept.label}</span>
              <span aria-hidden="true" className="opacity-50">
                ·
              </span>
              <span>{item.label}</span>
            </p>
            <h3 className="mt-1.5 text-xl normal-case tracking-normal">{project.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{project.tagline || project.description}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="shrink-0 rounded-full border border-border px-2.5 py-0.5 text-lg leading-6 text-muted-foreground transition-colors hover:border-foreground/50 hover:text-foreground"
          >
            ×
          </button>
        </div>

        <div className="mt-3 space-y-2 text-sm leading-relaxed text-foreground/90">
          {paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {project.tags.slice(0, 5).map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-border px-2 py-0.5 text-[11px] text-muted-foreground"
            >
              {tag}
            </span>
          ))}
          {project.year ? (
            <span className="rounded-full border border-border px-2 py-0.5 text-[11px] text-muted-foreground">
              {project.year}
            </span>
          ) : null}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-medium">
          <a
            href={hash}
            onClick={() => {
              // The hash may already hold this project, so nudge the shelf to open it again.
              if (window.location.hash === hash) {
                window.dispatchEvent(new HashChangeEvent('hashchange'));
              }
            }}
            className="rounded-md px-3 py-1.5 font-semibold text-[#07101c]"
            style={{ background: dept.accent }}
          >
            Full details
          </a>
          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md border border-border px-3 py-1.5 text-foreground transition-colors hover:border-foreground/50"
            >
              {project.type === 'tool' ? 'Open tool' : 'Open site'}
            </a>
          ) : null}
          {project.repoUrl ? (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md border border-border px-3 py-1.5 text-foreground transition-colors hover:border-foreground/50"
            >
              Code
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}
