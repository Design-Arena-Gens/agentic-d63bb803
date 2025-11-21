'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';

const ChocolateVideoStudio = dynamic(() => import('../components/ChocolateVideoStudio'), {
  ssr: false,
  loading: () => (
    <div className="panel" style={{ minHeight: 420 }}>
      <p>Loading studio…</p>
    </div>
  )
});

export default function Page() {
  return (
    <div className="app-shell">
      <div className="grid-background" />
      <section className="hero">
        <span className="status-chip success">Chocolate UGC Studio</span>
        <h1>Blend a cinematic chocolate UGC video in seconds.</h1>
        <p>
          Craft a delectable multi-scene storyboard, animate molten chocolate ribbons, add
          voice-over cues, and export a shareable WebM clip ready for influencer drops or paid UGC
          campaigns.
        </p>
      </section>

      <Suspense fallback={<div className="panel">Loading tools…</div>}>
        <ChocolateVideoStudio />
      </Suspense>
    </div>
  );
}
