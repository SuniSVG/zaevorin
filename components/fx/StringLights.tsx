const BULB_COUNT = 16;
const COLORS = ['#f43f5e', '#facc15', '#34d399', '#60a5fa', '#c084fc'];
const VIEW_W = 1200;

// Deterministic sag curve so server and client render identical markup.
const sag = (x: number) => 10 + 22 * Math.sin((Math.PI * x) / VIEW_W);

/** Animated string of festive bulbs hanging across the top of a section. */
export default function StringLights() {
  const pts: string[] = [];
  for (let x = 0; x <= VIEW_W; x += 40) pts.push(`${x},${sag(x).toFixed(1)}`);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-14 overflow-hidden">
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1200 56" preserveAspectRatio="none">
        <polyline points={pts.join(' ')} fill="none" className="stroke-neutral-400 dark:stroke-neutral-600" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
      </svg>
      {Array.from({ length: BULB_COUNT }, (_, i) => {
        const x = (i / (BULB_COUNT - 1)) * VIEW_W;
        const y = sag(x);
        return (
          <span
            key={i}
            className="fx-bulb absolute h-3 w-2.5 -translate-x-1/2 rounded-b-full"
            style={{
              left: `${(x / VIEW_W) * 100}%`,
              top: `${y + 2}px`,
              color: COLORS[i % COLORS.length],
              background: COLORS[i % COLORS.length],
              animationDelay: `${(i % 5) * 0.4}s`,
            }}
          />
        );
      })}
    </div>
  );
}
