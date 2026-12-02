interface MarqueeProps {
  items: string[];
}

/** Endless product-name ticker. Pauses on hover. */
export default function Marquee({ items }: MarqueeProps) {
  const loop = [...items, ...items];
  return (
    <div className="group relative overflow-hidden border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 py-4">
      <div
        aria-hidden="true"
        className="fx-marquee flex w-max items-center gap-10 whitespace-nowrap font-display text-sm font-semibold uppercase tracking-[0.2em] text-neutral-500 dark:text-neutral-400 group-hover:[animation-play-state:paused]"
      >
        {loop.map((name, i) => (
          <span key={`${name}-${i}`} className="inline-flex items-center gap-10">
            {name}
            <span className="text-blue-600 dark:text-blue-400">✦</span>
          </span>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-28 bg-gradient-to-r from-white dark:from-neutral-900 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-28 bg-gradient-to-l from-white dark:from-neutral-900 to-transparent" />
    </div>
  );
}
