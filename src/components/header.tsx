'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ThemeToggle } from './theme-toggle';
import { Button } from '@/components/ui/button';
import { Github, Linkedin, Menu, Network, X } from 'lucide-react';

const navLinks = [
  { href: '/#office', label: 'Office' },
  { href: '/#shelf', label: 'Projects' },
  { href: '/#about', label: 'About' },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center gap-2">
        <Link href="/" className="mr-auto flex items-center space-x-2" aria-label="HeggieHub home">
          <Network className="h-6 w-6 text-accent" />
          <span className="text-xl font-bold uppercase tracking-wider">HeggieHub</span>
        </Link>

        <nav aria-label="Sections" className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <Button key={link.href} variant="ghost" size="sm" asChild>
              <Link href={link.href}>{link.label}</Link>
            </Button>
          ))}
        </nav>

        <div className="hidden items-center gap-1 md:flex">
          <Button variant="ghost" size="icon" asChild>
            <a
              href="https://www.linkedin.com/in/craig-heggie-a51b4340/"
              target="_blank"
              rel="noopener noreferrer"
              title="LinkedIn profile"
            >
              <Linkedin className="h-5 w-5" />
              <span className="sr-only">LinkedIn</span>
            </a>
          </Button>
          <Button variant="ghost" size="icon" asChild>
            <a href="https://github.com/Hudmebac" target="_blank" rel="noopener noreferrer" title="GitHub profile">
              <Github className="h-5 w-5" />
              <span className="sr-only">GitHub</span>
            </a>
          </Button>
        </div>

        <ThemeToggle />

        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          <span className="sr-only">{menuOpen ? 'Close menu' : 'Open menu'}</span>
        </Button>
      </div>

      {menuOpen && (
        <div id="mobile-menu" className="border-t bg-background md:hidden">
          <nav aria-label="Mobile sections" className="container flex flex-col py-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-md px-2 py-3 text-sm font-medium hover:bg-muted"
              >
                {link.label}
              </Link>
            ))}
            <a
              href="https://www.linkedin.com/in/craig-heggie-a51b4340/"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md px-2 py-3 text-sm font-medium hover:bg-muted"
            >
              LinkedIn
            </a>
            <a
              href="https://github.com/Hudmebac"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md px-2 py-3 text-sm font-medium hover:bg-muted"
            >
              GitHub
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
