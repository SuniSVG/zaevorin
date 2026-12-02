'use client';

import type { PointerEvent, ReactNode } from 'react';

/** Pulls its child slightly toward the pointer, for a magnetic hover feel (mouse only). */
export default function Magnetic({ children, strength = 0.25 }: { children: ReactNode; strength?: number }) {
  const onMove = (e: PointerEvent<HTMLSpanElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) * strength;
    const y = (e.clientY - (r.top + r.height / 2)) * strength;
    e.currentTarget.style.transform = `translate(${x}px, ${y}px)`;
  };
  const onLeave = (e: PointerEvent<HTMLSpanElement>) => {
    e.currentTarget.style.transform = '';
  };
  return (
    <span
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="inline-flex transition-transform duration-300 ease-out"
    >
      {children}
    </span>
  );
}
