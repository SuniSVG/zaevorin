'use client';

import { useEffect, useRef } from 'react';

const INTERACTIVE_SELECTOR = 'a, button, [role="button"], input, select, textarea, label, [data-cursor]';

/**
 * Custom cursor: a precise dot, a lagging ring, and a name-tag chip that shows
 * the hovered element's label (read from `data-cursor`). Only active on fine
 * pointers (mouse/trackpad) and when the user has not requested reduced motion.
 */
export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const chipRef = useRef<HTMLDivElement>(null);
  const chipTextRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dot = dotRef.current;
    const ring = ringRef.current;
    const chip = chipRef.current;
    const chipText = chipTextRef.current;
    if (!fine || reduced || !dot || !ring || !chip || !chipText) return;

    const root = document.documentElement;
    root.classList.add('fx-cursor');

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let hovering = false;
    let pressed = false;
    let label = '';
    let visible = false;
    let raf = 0;

    const setVisible = (v: boolean) => {
      if (v === visible) return;
      visible = v;
      const o = v ? '1' : '0';
      dot.style.opacity = o;
      ring.style.opacity = o;
      if (!v) chip.style.opacity = '0';
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      setVisible(true);

      const target = (e.target as Element | null)?.closest?.(INTERACTIVE_SELECTOR) as HTMLElement | null;
      hovering = !!target;
      const text = target?.dataset.cursor ?? '';
      if (text !== label) {
        label = text;
        chipText.textContent = text;
      }
      chip.style.opacity = text ? '1' : '0';
    };

    const onDown = (e: PointerEvent) => {
      pressed = true;
      if (e.pointerType !== 'mouse') return;
      const ripple = document.createElement('span');
      ripple.className = 'fx-ripple';
      ripple.style.left = `${e.clientX}px`;
      ripple.style.top = `${e.clientY}px`;
      document.body.appendChild(ripple);
      window.setTimeout(() => ripple.remove(), 650);
    };
    const onUp = () => {
      pressed = false;
    };
    const onLeave = () => setVisible(false);
    const onEnter = () => setVisible(true);

    const loop = () => {
      ringX += (mouseX - ringX) * 0.2;
      ringY += (mouseY - ringY) * 0.2;
      const scale = pressed ? 0.8 : hovering ? 1.6 : 1;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${scale})`;
      chip.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(22px, 14px)`;
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    document.documentElement.addEventListener('mouseleave', onLeave);
    document.documentElement.addEventListener('mouseenter', onEnter);
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      document.documentElement.removeEventListener('mouseenter', onEnter);
      root.classList.remove('fx-cursor');
    };
  }, []);

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[100] h-9 w-9 rounded-full border border-neutral-900/50 dark:border-white/60 opacity-0 transition-[opacity,border-color,background-color] duration-200 will-change-transform hidden [.fx-cursor_&]:block"
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[101] h-1.5 w-1.5 rounded-full bg-blue-600 dark:bg-blue-400 opacity-0 transition-opacity duration-200 will-change-transform hidden [.fx-cursor_&]:block"
      />
      <div
        ref={chipRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[101] items-center gap-1.5 whitespace-nowrap rounded-full bg-neutral-900 dark:bg-neutral-100 px-2.5 py-1 font-mono text-[11px] font-medium text-white dark:text-neutral-900 shadow-lg opacity-0 transition-opacity duration-150 will-change-transform hidden [.fx-cursor_&]:flex"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
        <span ref={chipTextRef} />
      </div>
    </>
  );
}
