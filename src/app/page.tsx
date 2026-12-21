import Link from 'next/link';
import { Github, Linkedin } from 'lucide-react';
import { Header } from '@/components/header';
import { HeroSection } from '@/components/hero-section';
import { FeaturedProjects } from '@/components/featured-projects';
import { DemoShowcase } from '@/components/demo-showcase';
import { OfficeBlueprint } from '@/components/office-blueprint';
import { ProjectShelf } from '@/components/project-shelf';
import { BioSection } from '@/components/bio-section';
import { Footer } from '@/components/footer';
import { PROJECT_ICONS, type ProjectIconName } from '@/components/project-icons';
import { Button } from '@/components/ui/button';
import { allTheProjects, playAreaFeatures } from '@/data/projects';
import { projectSlug } from '@/lib/project-slug';
import type { EntryStatus, Project } from '@/types/project';

const PLAY_AREA = new Set(playAreaFeatures.map((project) => project.title));

// Find the stored name of an icon component, so the icon can pass to the client.
function iconNameFor(icon: Project['icon']): ProjectIconName {
  if (icon) {
    for (const [name, component] of Object.entries(PROJECT_ICONS)) {
      if (component === icon) return name as ProjectIconName;
    }
  }
  return 'Package';
}

// A short status for the card: live, prototype, offline, or an old version.
function statusFor(project: Project): EntryStatus {
  if (project.type === 'feature' && PLAY_AREA.has(project.title)) return 'Old version';
  if (!project.liveUrl) return 'Offline';
  if (project.kind === 'Prototype' || project.tags.includes('Prototype')) return 'Prototype';
  return 'Live';
}

// The content lives in the code, so the list is fixed for each build.
const projects: Project[] = allTheProjects.map((project) => {
  const { icon, ...rest } = project;
  return {
    ...rest,
    id: projectSlug(project.title),
    iconName: iconNameFor(icon),
    section:
      project.type === 'tool' ? 'tools' : PLAY_AREA.has(project.title) ? 'previous' : 'projects',
    status: statusFor(project),
  };
});

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main id="main" className="flex-grow">
        <HeroSection projects={projects} />
        <FeaturedProjects projects={projects} />
        <DemoShowcase projects={projects} />
        <OfficeBlueprint projects={projects} />
        <ProjectShelf projects={projects} />
        <BioSection />
        <section className="border-t bg-muted/30 section-padding">
          <div className="container mx-auto max-w-3xl text-center">
            <h2 className="text-2xl sm:text-3xl">Want to talk about a build or a role?</h2>
            <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
              I am happy to talk about AI-assisted product work, or about any project on this page.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90">
                <a
                  href="https://www.linkedin.com/in/craig-heggie-a51b4340/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Linkedin className="mr-2 h-4 w-4" />
                  Connect on LinkedIn
                </a>
              </Button>
              <Button variant="outline" asChild>
                <a href="https://github.com/Hudmebac" target="_blank" rel="noopener noreferrer">
                  <Github className="mr-2 h-4 w-4" />
                  See GitHub
                </a>
              </Button>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              Or go back to the <Link href="/#shelf" className="underline underline-offset-2 hover:text-foreground">projects</Link>.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
