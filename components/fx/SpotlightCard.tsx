'use client';

import type { PointerEvent, ReactNode } from 'react';

/** Wraps a card with a soft light that follows the pointer. */
export default function SpotlightCard({ children }: { children: ReactNode }) {
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
  return (
    <div onPointerMove={onMove} className="group relative h-full min-w-0 rounded-xl">
      {children}
      <div
        aria-hidden="true"
        className="fx-spot pointer-events-none absolute inset-0 rounded-xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />
    </div>
  );
}
