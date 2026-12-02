/** Small festive props: a twinkling tree and a snowman, sitting on a snow ledge. */

function Tree() {
  const ornaments = [
    { cx: 40, cy: 34, c: '#ef4444' },
    { cx: 32, cy: 50, c: '#60a5fa' },
    { cx: 49, cy: 54, c: '#f472b6' },
    { cx: 24, cy: 68, c: '#facc15' },
    { cx: 56, cy: 70, c: '#ef4444' },
    { cx: 40, cy: 64, c: '#60a5fa' },
  ];
  return (
    <svg viewBox="0 -8 80 104" className="h-16 w-[3.25rem] overflow-visible" aria-hidden="true">
      <polygon
        points="40,-2 42.4,2.7 47.7,3.1 43.5,6.2 45,11.5 40,8.5 35,11.5 36.5,6.2 32.3,3.1 37.6,2.7"
        fill="#facc15"
        className="fx-twinkle"
      />
      <polygon points="40,8 50,30 44,30 58,52 50,52 68,76 12,76 30,52 22,52 36,30 30,30" fill="#15803d" />
      <rect x="35" y="76" width="10" height="14" rx="1" fill="#78350f" />
      {ornaments.map((o, i) => (
        <circle
          key={i}
          cx={o.cx}
          cy={o.cy}
          r="2.6"
          fill={o.c}
          className="fx-twinkle"
          style={{ animationDelay: `${i * 0.3}s` }}
        />
      ))}
    </svg>
  );
}

function Snowman() {
  return (
    <svg viewBox="0 0 64 80" className="h-14 w-[2.8rem] overflow-visible" aria-hidden="true">
      <circle cx="32" cy="58" r="18" fill="#f8fafc" />
      <circle cx="32" cy="32" r="13" fill="#f8fafc" />
      <circle cx="32" cy="16" r="10" fill="#f8fafc" />
      <rect x="18" y="14" width="28" height="4" rx="2" fill="#0f172a" />
      <rect x="24" y="0" width="16" height="14" rx="2" fill="#0f172a" />
      <rect x="20" y="41" width="24" height="5" rx="2" fill="#2563eb" />
      <circle cx="28" cy="16" r="1.3" fill="#0f172a" />
      <circle cx="36" cy="16" r="1.3" fill="#0f172a" />
      <polygon points="32,18 42,20 32,21" fill="#f97316" />
      <circle cx="32" cy="38" r="1.6" fill="#0f172a" />
      <circle cx="32" cy="48" r="1.6" fill="#0f172a" />
    </svg>
  );
}

export default function ChristmasDecor() {
  return (
    <div aria-hidden="true" className="pointer-events-none flex items-end gap-0.5">
      <Tree />
      <Snowman />
    </div>
  );
}

/** Snow cap that sits on the top edge of a card. Bumps are generated deterministically. */
export function SnowLedge() {
  const W = 400;
  const step = 32;
  let d = 'M0 12';
  for (let x0 = 0; x0 < W; x0 += step) {
    const i = x0 / step;
    const cy = 2 + (i % 3) * 2;
    const ey = 10 + (i % 2) * 2;
    d += ` Q ${x0 + step / 2} ${cy} ${x0 + step} ${ey}`;
  }
  d += ' L400 20 L0 20 Z';
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 20"
      preserveAspectRatio="none"
      className="pointer-events-none absolute -top-2.5 inset-x-0 h-5 w-full text-slate-50 dark:text-slate-200 drop-shadow-sm"
    >
      <path d={d} fill="currentColor" />
    </svg>
  );
}
