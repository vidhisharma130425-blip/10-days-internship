'use client';

export default function ErrorState({ reset }: { reset: () => void }) {
  return <main className="center-page"><div className="state-card"><span className="eyebrow">Something went wrong</span><h1>We couldn’t load the directory.</h1><p>Check that the Express API is running, then try again.</p><button className="button button-dark" onClick={reset}>Try again</button></div></main>;
}
