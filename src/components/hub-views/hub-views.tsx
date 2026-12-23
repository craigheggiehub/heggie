'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import {
  Building2,
  Dices,
  LayoutGrid,
  List,
  Orbit,
  Store,
  TrainFront,
  type LucideIcon,
} from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { projectSlug } from '@/lib/project-slug';
import type { Project } from '@/types/project';
import { buildDepartments, cssVars } from './data';
import { HubDetailPanel } from './detail-panel';
import { OfficeTowerView } from './view-office-tower';
import { PixelTrainView } from './view-pixel-train';
import { NeonStreetView } from './view-neon-street';
import { OrbitalStationView } from './view-orbital';
import { ModularGridView } from './view-modular';

type ViewId = 'office-tower' | 'pixel-train' | 'neon-street' | 'orbital-station' | 'modular-grid';

type ViewDef = {
  id: ViewId;
  name: string;
  tag: string;
  blurb: string;
  accent: string;
  accent2: string;
  Icon: LucideIcon;
};

// The five worlds on offer. Each one holds the same four departments.
const VIEWS: ViewDef[] = [
  {
    id: 'office-tower',
    name: 'Office Tower',
    tag: 'Blueprint',
    blurb: 'The original floor plan. Four wings around a central core, with staff on patrol.',
    accent: '#5ad1ff',
    accent2: '#9be7ff',
    Icon: Building2,
  },
  {
    id: 'pixel-train',
    name: 'Pixel Train',
    tag: '8-bit',
    blurb: 'One train, four carriages. Every window is a project, on a track that never ends.',
    accent: '#ffc857',
    accent2: '#ffb066',
    Icon: TrainFront,
  },
  {
    id: 'neon-street',
    name: 'Neon Street',
    tag: 'Futuristic',
    blurb: 'Four towers under a striped sun. Every floor is a project, with cars on the road below.',
    accent: '#ff5fa2',
    accent2: '#ff9ad5',
    Icon: Store,
  },
  {
    id: 'orbital-station',
    name: 'Orbital Station',
    tag: 'Space',
    blurb: 'Four modules docked to one hub in deep space. Every pod is a project.',
    accent: '#b28dff',
    accent2: '#7fd8ff',
    Icon: Orbit,
  },
  {
    id: 'modular-grid',
    name: 'Modular Grid',
    tag: 'Modular',
    blurb: 'Four clean blocks of tiles. Quick to scan, and it fits the page theme and any screen.',
    accent: '#8ee36b',
    accent2: '#d0ff9a',
    Icon: LayoutGrid,
  },
];

const STORAGE_KEY = 'heggie-hub-view';

type PhoneTabId = 'modular-grid' | 'pixel-train' | 'list';

// Views that fit a phone screen. The other three need a wide screen.
const PHONE_TABS: { id: PhoneTabId; name: string; accent: string; accent2: string; Icon: LucideIcon }[] = [
  { id: 'modular-grid', name: 'Modular Grid', accent: '#8ee36b', accent2: '#d0ff9a', Icon: LayoutGrid },
  { id: 'pixel-train', name: 'Pixel Train', accent: '#ffc857', accent2: '#ffb066', Icon: TrainFront },
  { id: 'list', name: 'List', accent: '#a7b4c8', accent2: '#dbe3ee', Icon: List },
];

const VIEW_IDS = VIEWS.map((option) => option.id);
const PHONE_TAB_IDS = PHONE_TABS.map((tab) => tab.id);
const isViewId = (value: string): value is ViewId => VIEWS.some((option) => option.id === value);
const isPhoneTabId = (value: string): value is PhoneTabId => PHONE_TABS.some((tab) => tab.id === value);

// Move focus and selection between tabs with the arrow keys, Home and End.
function moveTab<T extends string>(
  event: KeyboardEvent<HTMLButtonElement>,
  ids: T[],
  index: number,
  select: (id: T) => void,
  refs: Partial<Record<T, HTMLButtonElement | null>>
) {
  let next = -1;
  if (event.key === 'ArrowRight') next = (index + 1) % ids.length;
  else if (event.key === 'ArrowLeft') next = (index - 1 + ids.length) % ids.length;
  else if (event.key === 'Home') next = 0;
  else if (event.key === 'End') next = ids.length - 1;
  if (next < 0) return;
  event.preventDefault();
  const target = ids[next];
  select(target);
  refs[target]?.focus();
}

export function HubViews({ projects }: { projects: Project[] }) {
  const depts = buildDepartments(projects);
  const byId = new Map(depts.flatMap((dept) => dept.items.map((item) => [item.id, { item, dept }] as const)));
  const [view, setView] = useState<ViewId>('office-tower');
  const [phoneView, setPhoneView] = useState<PhoneTabId>('modular-grid');
  const [isPhone, setIsPhone] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Partial<Record<ViewId, HTMLButtonElement | null>>>({});
  const phoneTabRefs = useRef<Partial<Record<PhoneTabId, HTMLButtonElement | null>>>({});
  const lastSheetId = useRef<string | null>(null);

  // Bring back the last view the reader picked, when the browser lets us store it.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) ?? '';
      if (isViewId(saved)) setView(saved);
      if (isPhoneTabId(saved)) setPhoneView(saved);
    } catch {
      // Storage can be off in private mode. The default view still works.
    }
  }, []);

  // The phone layout starts below the wide-screen breakpoint (lg, 1024px).
  useEffect(() => {
    const query = window.matchMedia('(max-width: 1023px)');
    const update = () => setIsPhone(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  // Bring the opened note into view, so the reader sees it at once.
  useEffect(() => {
    if (!openId || !panelRef.current) return;
    panelRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [openId]);

  const remember = (value: string) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // Storage can be off in private mode. The view still switches.
    }
  };

  const pick = (id: ViewId) => {
    setView(id);
    remember(id);
    if (isPhoneTabId(id)) setPhoneView(id);
  };

  const pickPhone = (id: PhoneTabId) => {
    setPhoneView(id);
    remember(id);
    if (isViewId(id)) setView(id);
  };

  // Remember which tile opened the phone sheet, so focus can go back there on close.
  const selectFromPhone = (id: string | null) => {
    if (id) lastSheetId.current = id;
    setOpenId(id);
  };

  const activeView = VIEWS.find((option) => option.id === view) ?? VIEWS[0];
  const phoneActiveView = VIEWS.find((option) => option.id === phoneView) ?? null;
  const open = openId ? byId.get(openId) ?? null : null;
  // On a phone the note opens as a sheet, so the view stays where it was.
  const sheet = open !== null && isPhone && phoneView !== 'list' ? open : null;

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    moveTab(event, VIEW_IDS, index, pick, tabRefs.current);
  };

  const onPhoneTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    moveTab(event, PHONE_TAB_IDS, index, pickPhone, phoneTabRefs.current);
  };

  const surprise = () => {
    const others = VIEWS.filter((option) => option.id !== view);
    pick(others[Math.floor(Math.random() * others.length)].id);
  };

  return (
    <section id="office" aria-labelledby="hub-title" className="scroll-mt-20 border-b bg-muted/30 section-padding">
      <div className="container mx-auto">
        <div className="mx-auto max-w-2xl text-center">
          <h2 id="hub-title" className="text-3xl">
            One hub, five views
          </h2>
          <p className="mt-3 text-muted-foreground">
            The same projects in four departments, shown five ways. Pick a world: Office Tower, Pixel
            Train, Neon Street, Orbital Station or Modular Grid. Select a project in any view to read
            a short note, with a link to the live site and the full entry.
          </p>
          <ul className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs font-semibold uppercase tracking-wider">
            {depts.map((dept) => (
              <li key={dept.id} className="flex items-center gap-1.5" style={{ color: dept.accent }}>
                <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: dept.accent }} />
                {dept.label}
              </li>
            ))}
          </ul>
        </div>

        {/* wide screens get the switcher and the five worlds */}
        <div className="mt-8 hidden lg:block">
          <div className="rounded-2xl border bg-card/70 p-3 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                Choose a view
              </p>
              <div className="flex items-center gap-3">
                <p className="hidden text-[11px] text-muted-foreground xl:block">
                  Left and right arrow keys switch views.
                </p>
                <button
                  type="button"
                  onClick={surprise}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-foreground transition-all hover:-translate-y-0.5 hover:border-foreground/40 hover:bg-muted"
                >
                  <Dices className="h-3.5 w-3.5" aria-hidden="true" />
                  Surprise me
                </button>
              </div>
            </div>

            <div role="tablist" aria-label="Hub views" className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
              {VIEWS.map((option, index) => {
                const Icon = option.Icon;
                const isActive = option.id === view;
                return (
                  <button
                    key={option.id}
                    ref={(element) => {
                      tabRefs.current[option.id] = element;
                    }}
                    type="button"
                    role="tab"
                    id={`hub-tab-${option.id}`}
                    aria-selected={isActive}
                    aria-controls="hub-panel"
                    tabIndex={isActive ? 0 : -1}
                    className="hub-tab flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left"
                    style={
                      isActive
                        ? {
                            background: `linear-gradient(135deg, ${option.accent}, ${option.accent2})`,
                            borderColor: option.accent,
                            color: '#07101c',
                            boxShadow: `0 10px 24px -14px ${option.accent}`,
                          }
                        : cssVars({ '--c': option.accent })
                    }
                    onClick={() => pick(option.id)}
                    onKeyDown={(event) => onTabKeyDown(event, index)}
                  >
                    <span
                      className={
                        isActive
                          ? 'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-black/15'
                          : 'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted'
                      }
                      style={isActive ? undefined : { color: option.accent }}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold leading-tight">{option.name}</span>
                      <span
                        className={
                          isActive
                            ? 'block text-[10px] font-bold uppercase tracking-[0.14em] opacity-70'
                            : 'block text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground'
                        }
                      >
                        {option.tag}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-1">
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">{activeView.name}</span>
              <span aria-hidden="true" className="mx-1.5 opacity-40">
                ·
              </span>
              {activeView.blurb}
            </p>
            <p className="text-xs text-muted-foreground">Select a project to read a note below.</p>
          </div>

          <div
            key={view}
            id="hub-panel"
            role="tabpanel"
            aria-labelledby={`hub-tab-${view}`}
            className="view-enter mt-3"
          >
            {view === 'office-tower' ? (
              <OfficeTowerView depts={depts} openId={openId} onSelect={setOpenId} />
            ) : null}
            {view === 'pixel-train' ? (
              <PixelTrainView depts={depts} openId={openId} onSelect={setOpenId} />
            ) : null}
            {view === 'neon-street' ? (
              <NeonStreetView depts={depts} openId={openId} onSelect={setOpenId} />
            ) : null}
            {view === 'orbital-station' ? (
              <OrbitalStationView depts={depts} openId={openId} onSelect={setOpenId} />
            ) : null}
            {view === 'modular-grid' ? (
              <ModularGridView depts={depts} openId={openId} onSelect={setOpenId} />
            ) : null}
          </div>

          {open ? (
            <HubDetailPanel
              key={open.item.id}
              item={open.item}
              dept={open.dept}
              onClose={() => setOpenId(null)}
              panelRef={panelRef}
            />
          ) : null}
        </div>

        {/* phones and tablets get the views that fit, plus the plain list */}
        <div className="mt-8 lg:hidden">
          <div className="rounded-2xl border bg-card/70 p-3 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                Choose a view
              </p>
              <p className="text-[11px] text-muted-foreground">Tap a project to read its note.</p>
            </div>
            <div role="tablist" aria-label="Hub views on a phone" className="grid grid-cols-3 gap-2">
              {PHONE_TABS.map((tab, index) => {
                const Icon = tab.Icon;
                const isActive = tab.id === phoneView;
                return (
                  <button
                    key={tab.id}
                    ref={(element) => {
                      phoneTabRefs.current[tab.id] = element;
                    }}
                    type="button"
                    role="tab"
                    id={`hub-phone-tab-${tab.id}`}
                    aria-selected={isActive}
                    aria-controls="hub-phone-panel"
                    tabIndex={isActive ? 0 : -1}
                    className="hub-tab flex flex-col items-center justify-center gap-1 rounded-xl border px-1.5 py-2 text-xs font-semibold"
                    style={
                      isActive
                        ? {
                            background: `linear-gradient(135deg, ${tab.accent}, ${tab.accent2})`,
                            borderColor: tab.accent,
                            color: '#07101c',
                            boxShadow: `0 10px 24px -14px ${tab.accent}`,
                          }
                        : cssVars({ '--c': tab.accent })
                    }
                    onClick={() => pickPhone(tab.id)}
                    onKeyDown={(event) => onPhoneTabKeyDown(event, index)}
                  >
                    <Icon
                      className="h-4 w-4"
                      aria-hidden="true"
                      style={isActive ? undefined : { color: tab.accent }}
                    />
                    <span className="leading-none">{tab.name}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 px-1 text-[11px] text-muted-foreground">
              Office Tower, Neon Street and Orbital Station need a wider screen.
            </p>
          </div>

          <p className="mt-3 px-1 text-sm text-muted-foreground">
            {phoneActiveView ? (
              <>
                <span className="font-semibold text-foreground">{phoneActiveView.name}</span>
                <span aria-hidden="true" className="mx-1.5 opacity-40">
                  ·
                </span>
                {phoneActiveView.blurb}
              </>
            ) : (
              'Every project by department, with links to the full entry.'
            )}
          </p>

          <div
            key={phoneView}
            id="hub-phone-panel"
            role="tabpanel"
            aria-labelledby={`hub-phone-tab-${phoneView}`}
            className="view-enter mt-3"
          >
            {phoneView === 'pixel-train' ? (
              <PixelTrainView depts={depts} openId={openId} onSelect={selectFromPhone} compact />
            ) : null}
            {phoneView === 'modular-grid' ? (
              <ModularGridView depts={depts} openId={openId} onSelect={selectFromPhone} />
            ) : null}
            {phoneView === 'list' ? (
              <div className="space-y-6">
                <div className="flex flex-wrap justify-center gap-2">
                  {depts.map((dept) => (
                    <a
                      key={dept.id}
                      href={`#office-${dept.id}`}
                      className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wider"
                      style={{ borderColor: `${dept.accent}66`, color: dept.accent }}
                    >
                      <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: dept.accent }} />
                      {dept.label}
                    </a>
                  ))}
                </div>
                {depts.map((dept) => (
                  <div key={dept.id} id={`office-${dept.id}`} className="scroll-mt-24">
                    <h3
                      className="flex flex-wrap items-center gap-2 text-sm tracking-wider"
                      style={{ color: dept.accent }}
                    >
                      <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ background: dept.accent }} />
                      {dept.label}
                      <span className="text-xs font-normal tracking-normal text-muted-foreground">
                        {`${dept.items.length} projects`}
                      </span>
                    </h3>
                    <ul className="mt-3 grid gap-2">
                      {dept.items.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-start justify-between gap-3 rounded-md border bg-card px-3 py-2"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium">{item.label}</p>
                            <p className="truncate text-xs text-muted-foreground">{item.fullName}</p>
                          </div>
                          <div className="flex shrink-0 gap-3 text-xs">
                            <a href={`#project=${encodeURIComponent(projectSlug(item.project.title))}`} className="underline underline-offset-2">
                              Details
                            </a>
                            {item.project.liveUrl ? (
                              <a
                                href={item.project.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="underline underline-offset-2"
                              >
                                Open
                              </a>
                            ) : null}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        {/* a phone note opens as a sheet, so the view stays where it was */}
        <Dialog
          open={sheet !== null}
          onOpenChange={(next) => {
            if (!next) setOpenId(null);
          }}
        >
          {sheet ? (
            <DialogContent
              hideClose
              onCloseAutoFocus={(event) => {
                // Return focus to the tile that opened the sheet.
                event.preventDefault();
                const id = lastSheetId.current;
                if (id) {
                  document.querySelector<HTMLElement>(`#hub-phone-panel [data-hub-id="${id}"]`)?.focus();
                }
              }}
              className="hub-sheet fixed inset-x-0 bottom-0 left-0 top-auto w-full max-w-none translate-x-0 translate-y-0 gap-0 max-h-[85vh] overflow-y-auto rounded-t-2xl rounded-b-none border-x-0 border-b-0 bg-card p-0 shadow-2xl focus:outline-none sm:rounded-t-2xl sm:rounded-b-none data-[state=open]:animate-none data-[state=closed]:animate-none"
            >
              <DialogTitle className="sr-only">{sheet.item.project.title}</DialogTitle>
              <DialogDescription className="sr-only">Project details from the Hub.</DialogDescription>
              <HubDetailPanel
                key={sheet.item.id}
                item={sheet.item}
                dept={sheet.dept}
                onClose={() => setOpenId(null)}
                className="mt-0 rounded-none border-0 shadow-none"
              />
            </DialogContent>
          ) : null}
        </Dialog>
      </div>
    </section>
  );
}
