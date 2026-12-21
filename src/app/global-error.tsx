'use client';

// The last line of defence: shown when the root layout itself fails.
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui, sans-serif', padding: '2rem' }}>
        <h1 style={{ color: '#b91c1c' }}>This page did not load.</h1>
        <p>The site hit an error. Nothing was changed.</p>
        <pre
          style={{
            background: '#f5f5f5',
            border: '1px solid #ddd',
            padding: '1rem',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
          }}
        >
          {error.message || 'Unknown error'}
          {error.digest ? ` (${error.digest})` : ''}
        </pre>
        <button
          type="button"
          onClick={reset}
          style={{ marginTop: '1rem', padding: '0.5rem 1rem', cursor: 'pointer' }}
        >
          Try again
        </button>
      </body>
    </html>
  );
}
