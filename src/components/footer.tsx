import Link from 'next/link';
import { Github, Linkedin } from 'lucide-react';

const groups: {
  title: string;
  links: { href: string; label: string; external?: boolean; plain?: boolean }[];
}[] = [
  {
    title: 'Browse',
    links: [
      { href: '/?tab=projects#shelf', label: 'My Projects', plain: true },
      { href: '/?tab=previous#shelf', label: 'Previous version', plain: true },
      { href: '/?tab=tools#shelf', label: 'Tools', plain: true },
    ],
  },
  {
    title: 'Elsewhere',
    links: [
      { href: 'https://github.com/Hudmebac', label: 'GitHub', external: true },
      { href: 'https://www.linkedin.com/in/craig-heggie-a51b4340/', label: 'LinkedIn', external: true },
    ],
  },
  {
    title: 'The site',
    links: [
      { href: '/#about', label: 'About' },
    ],
  },
];

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer id="site-footer" className="scroll-mt-20 border-t bg-muted">
      <div className="container mx-auto px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-lg font-bold uppercase tracking-wider">HeggieHub</p>
            <p className="mt-3 text-sm text-muted-foreground">
              A personal shelf of games, apps and experiments by Craig Heggie. The ideas are
              mine. AI is a tool I use, a kind of extension to my ideas.
            </p>
          </div>

          {groups.map((group) => (
            <div key={group.title}>
              <p className="text-sm font-semibold">{group.title}</p>
              <ul className="mt-3 space-y-2">
                {group.links.map((link) => (
                  <li key={`${group.title}-${link.label}`}>
                    {link.plain ? (
                      // A full page load, so the shelf reads the tab from the URL.
                      <a
                        href={link.href}
                        className="text-sm text-muted-foreground hover:text-foreground"
                      >
                        {link.label}
                      </a>
                    ) : link.external ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-muted-foreground hover:text-foreground"
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link href={link.href} className="text-sm text-muted-foreground hover:text-foreground">
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t pt-6 sm:flex-row">
          <p className="text-sm text-muted-foreground">© {currentYear} Craig Heggie</p>
          <div className="flex items-center gap-3">
            <a
              href="https://www.linkedin.com/in/craig-heggie-a51b4340/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
              className="text-muted-foreground hover:text-foreground"
            >
              <Linkedin className="h-5 w-5" />
            </a>
            <a
              href="https://github.com/Hudmebac"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              className="text-muted-foreground hover:text-foreground"
            >
              <Github className="h-5 w-5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
