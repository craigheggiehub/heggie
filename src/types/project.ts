import type React from 'react';

export type EntrySection = 'projects' | 'previous' | 'tools';

export type EntryStatus = 'Live' | 'Prototype' | 'Offline' | 'Old version';

export interface Project {
  id?: string; // Stable id, kept when the title changes
  section?: EntrySection; // Which shelf tab the entry sits on
  status?: EntryStatus; // Live, Prototype, Offline or Old version
  iconName?: string; // Stored icon name, used instead of the component
  title: string;
  description: string;
  imageUrl: string;
  imageHint: string;
  tags: string[];
  liveUrl?: string;
  repoUrl?: string;
  type: 'feature' | 'tool';
  moreInfo?: string;
  tagline?: string; // Short line shown on the card
  kind?: string; // Card badge, e.g. Game, Web App, Research
  room?: string; // Short room name on the office floor plan
  year?: number;
  shots?: string[]; // Screenshots of the live site, newest first
  coverNote?: string; // Shown in place of a cover when there is no screenshot
  checkedOn?: string; // When the screenshots were last checked, e.g. Dec 2026
  icon?: React.ComponentType<{ className?: string }>; // Optional icon component
}
