import type { ReactNode } from "react";
import type { Icon } from "@phosphor-icons/react";

export type Tone = "ok" | "info" | "warn" | "bad" | "muted";

const ICON_TONE: Record<Tone, string> = {
  ok: "bg-emerald-500/14 text-accent",
  info: "bg-cyan-500/14 text-accent-cyan",
  warn: "bg-amber-500/14 text-warn",
  bad: "bg-rose-500/14 text-bad",
  muted: "bg-ink/[0.07] text-foreground/60",
};

/** Thẻ chỉ số KPI dùng cho dashboard: nhãn, giá trị lớn, ghi chú và biểu tượng. */
export default function StatCard({
  label,
  value,
  note,
  icon: IconComp,
  tone = "info",
  footer,
}: {
  label: string;
  value: ReactNode;
  note?: ReactNode;
  icon: Icon;
  tone?: Tone;
  footer?: ReactNode;
}) {
  return (
    <section className="vx-card vx-rise flex min-w-0 flex-col gap-3 rounded-2xl p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-[12.5px] font-medium text-foreground/60">{label}</span>
        <span className={`flex size-8 shrink-0 items-center justify-center rounded-xl ${ICON_TONE[tone]}`}>
          <IconComp size={17} weight="fill" />
        </span>
      </div>
      <div className="min-w-0">
        <div className="truncate text-[26px] leading-none font-semibold tracking-tight text-foreground tabular-nums sm:text-[28px]">
          {value}
        </div>
        {note && <div className="mt-1.5 truncate text-[12px] text-foreground/55">{note}</div>}
      </div>
      {footer}
    </section>
  );
}
