'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';

// Shown when a page hits an error. It says what happened, so the problem can be
// fixed, instead of the host's generic crash page.
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-md rounded-lg border-2 border-destructive bg-destructive/5 p-6">
        <h1 className="text-2xl font-bold text-destructive">This page did not load.</h1>
        <p className="mt-2 text-sm">The site hit an error. Nothing was changed.</p>
        <p className="mt-4 break-words rounded border bg-background p-3 font-mono text-xs">
          {error.message || 'Unknown error'}
          {error.digest ? ` (${error.digest})` : ''}
        </p>
        <div className="mt-5 flex gap-2">
          <Button onClick={reset}>Try again</Button>
          <Button variant="outline" onClick={() => window.location.assign('/')}>
            Go to the home page
          </Button>
        </div>
      </div>
    </div>
  );
}
