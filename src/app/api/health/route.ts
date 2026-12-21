import { NextResponse } from 'next/server';
import { allTheProjects } from '@/data/projects';

export const runtime = 'nodejs';

// A quick check of the site itself. The project list comes from the code, so
// this reports how many entries the site has.
export async function GET() {
  const started = Date.now();

  return NextResponse.json({
    ok: true,
    source: 'code',
    entries: allTheProjects.length,
    ms: Date.now() - started,
  });
}
