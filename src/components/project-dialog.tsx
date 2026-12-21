'use client';

import type { Project } from '@/types/project';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { ExternalLink, Github } from 'lucide-react';
import { ProjectGallery } from './project-gallery';

export type ProjectDialogMode = 'info' | 'shots';

interface ProjectDialogProps {
  project: Project | null;
  mode: ProjectDialogMode;
  onClose: () => void;
}

// One dialog for the whole shelf. It opens from a card, or from a room on the floor plan.
export function ProjectDialog({ project, mode, onClose }: ProjectDialogProps) {
  const shots = project?.shots ?? [];
  const showText = mode === 'info' && Boolean(project?.moreInfo);
  const openLabel = project?.type === 'tool' ? 'Open tool' : 'Open';

  return (
    <Dialog
      open={Boolean(project)}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <DialogContent className="sm:max-w-[425px] md:max-w-[640px]">
        {project ? (
          <>
            <DialogHeader>
              <DialogTitle className="normal-case tracking-normal">{project.title}</DialogTitle>
              <DialogDescription>{project.tagline || `More about ${project.title}.`}</DialogDescription>
            </DialogHeader>

            {shots.length > 0 && <ProjectGallery title={project.title} shots={shots} />}

            {showText ? (
              <ScrollArea className="max-h-[36vh] pr-3">
                <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
                  {project.moreInfo
                    ?.split('\n')
                    .filter(Boolean)
                    .map((paragraph, index) => <p key={index}>{paragraph}</p>)}
                </div>
              </ScrollArea>
            ) : null}

            {!showText && shots.length === 0 && project.coverNote ? (
              <p className="text-sm leading-relaxed text-muted-foreground">{project.coverNote}</p>
            ) : null}

            <div className="mt-2 flex flex-wrap justify-end gap-2">
              {project.repoUrl && (
                <Button variant="outline" asChild>
                  <a href={project.repoUrl} target="_blank" rel="noopener noreferrer">
                    <Github className="mr-1.5 h-4 w-4" />
                    Code
                  </a>
                </Button>
              )}
              {project.liveUrl && (
                <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90">
                  <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                    {openLabel}
                    <ExternalLink className="ml-1.5 h-4 w-4" />
                  </a>
                </Button>
              )}
              <Button type="button" variant="secondary" onClick={onClose}>
                Close
              </Button>
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
