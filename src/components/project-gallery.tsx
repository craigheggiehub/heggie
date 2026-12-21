'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ProjectGalleryProps {
  title: string;
  shots: string[];
}

export function ProjectGallery({ title, shots }: ProjectGalleryProps) {
  const [index, setIndex] = useState(0);
  const count = shots.length;
  const current = shots[Math.min(index, count - 1)];

  const step = (delta: number) => setIndex((i) => (i + delta + count) % count);

  if (count === 0) return null;

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-md border bg-muted">
        <img
          src={current}
          alt={`${title}, view ${index + 1} of ${count}`}
          width={1280}
          height={800}
          className="aspect-[16/10] w-full object-cover object-top"
        />
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous image"
              className="absolute left-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-background/85 text-foreground shadow hover:bg-background"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next image"
              className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-background/85 text-foreground shadow hover:bg-background"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <span className="absolute bottom-2 right-2 rounded-full bg-background/85 px-2 py-0.5 text-xs">
              {index + 1} / {count}
            </span>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {shots.map((shot, i) => (
            <button
              key={shot}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show image ${i + 1}`}
              aria-current={i === index}
              className={
                'shrink-0 overflow-hidden rounded border-2 transition-colors ' +
                (i === index ? 'border-accent' : 'border-transparent hover:border-border')
              }
            >
              <img
                src={shot}
                alt=""
                width={160}
                height={100}
                className="h-12 w-20 object-cover object-top"
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
