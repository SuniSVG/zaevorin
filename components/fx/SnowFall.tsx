'use client';

import { useEffect, useRef } from 'react';

interface Flake {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  phase: number;
}

/**
 * Canvas snowfall confined to its positioned parent (use inside a `relative`
 * section so the snow stays in that section rather than covering the whole page).
 */
export default function SnowFall({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0;
    let h = 0;
    let flakes: Flake[] = [];
    let raf = 0;
    let t = 0;

    const spawn = (randomY: boolean): Flake => ({
      x: Math.random() * w,
      y: randomY ? Math.random() * h : -4,
      r: Math.random() * 2 + 0.8,
      vy: Math.random() * 0.6 + 0.35,
      vx: (Math.random() - 0.5) * 0.3,
      phase: Math.random() * Math.PI * 2,
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = parent.clientWidth;
      h = parent.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(110, Math.floor((w * h) / 10000));
      flakes = Array.from({ length: count }, () => spawn(true));
    };

    const draw = () => {
      t += 0.01;
      ctx.clearRect(0, 0, w, h);
      // White flakes on dark, slate flakes on light, so they stay visible in both themes.
      const dark = document.documentElement.classList.contains('dark');
      ctx.fillStyle = dark ? 'rgba(255, 255, 255, 0.85)' : 'rgba(100, 116, 139, 0.75)';
      for (const f of flakes) {
        if (!reduced) {
          f.y += f.vy;
          f.x += f.vx + Math.sin(t + f.phase) * 0.3;
          if (f.y > h + 4) {
            f.y = -4;
            f.x = Math.random() * w;
          }
          if (f.x > w + 4) f.x = -4;
          else if (f.x < -4) f.x = w + 4;
        }
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduced) raf = requestAnimationFrame(draw);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(parent);
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 ${className}`}
    />
  );
}
