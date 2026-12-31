"use client";
export default function ErrorPage({ reset }: { reset: () => void }) { return <div className="narrow page"><h1>This page did not load</h1><p>Your saved comparisons are safe. Try again in a moment.</p><button className="btn" onClick={reset}>Try again</button></div>; }
