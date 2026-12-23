'use client';

import { cssVars, type ViewProps } from './data';

// Clean blocks built from tiles. This view uses normal page elements,
// so it follows the page theme and reflows on any screen width.
const MODULE_SPAN: Record<string, string> = {
  energy: 'md:col-span-5',
  games: 'md:col-span-7 md:row-span-2',
  product: 'md:col-span-5',
  studio: 'md:col-span-12',
};

const TILE_GRID: Record<string, string> = {
  energy: 'grid-cols-2 sm:grid-cols-3',
  games: 'grid-cols-2 sm:grid-cols-3 xl:grid-cols-4',
  product: 'grid-cols-2 sm:grid-cols-3',
  studio: 'grid-cols-2 sm:grid-cols-4',
};

export function ModularGridView({ depts, openId, onSelect }: ViewProps) {
  return (
    <div className="grid gap-4 md:grid-cols-12">
      {depts.map((dept, deptIndex) => {
        const isOpen = (id: string) => openId === id;
        return (
          <section
            key={dept.id}
            aria-label={dept.label}
            className={`modular-module relative overflow-hidden rounded-2xl border bg-card p-4 ${MODULE_SPAN[dept.id] ?? 'md:col-span-6'}`}
            style={cssVars({ '--c': dept.accent })}
          >
            {/* soft colour wash from the department accent */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.13]"
              style={{ background: `radial-gradient(120% 90% at 0% 0%, ${dept.accent}, transparent 62%)` }}
            />
            <div className="relative flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm" style={{ color: dept.accent }}>
                <span className="font-mono text-[11px] font-medium tracking-normal text-muted-foreground">
                  {`0${deptIndex + 1}`}
                </span>
                {dept.label}
              </h3>
              <span className="rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {`${dept.items.length} projects`}
              </span>
            </div>

            <div className={`relative mt-3 grid gap-2 ${TILE_GRID[dept.id] ?? 'grid-cols-2'}`}>
              {dept.items.map((item, index) => {
                const open = isOpen(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={open ? 'modular-tile is-open group relative flex w-full flex-col items-start gap-1 rounded-xl border bg-background/70 p-2.5 text-left' : 'modular-tile group relative flex w-full flex-col items-start gap-1 rounded-xl border bg-background/70 p-2.5 text-left'}
                    style={cssVars({ '--c': dept.accent, animationDelay: `${Math.min(index * 18, 220)}ms` })}
                    data-hub-id={item.id}
                    aria-pressed={open}
                    aria-label={`${open ? 'Hide' : 'Show'} details for ${item.project.title}`}
                    onClick={() => onSelect(open ? null : item.id)}
                  >
                    <span className="flex w-full items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 shrink-0 rounded-[3px]"
                        style={{ background: dept.accent }}
                      />
                      <span className="truncate text-[10px] uppercase tracking-wider text-muted-foreground">
                        {item.fullName}
                      </span>
                    </span>
                    <span className="text-[13px] font-semibold leading-tight">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
