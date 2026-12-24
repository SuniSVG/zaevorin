import type { Severity } from "../api";

export const SEVERITY_META: Record<Severity, { label: string; cls: string; dot: string }> = {
  critical: { label: "Nghiêm trọng", cls: "vx-pill-bad", dot: "bg-rose-500" },
  high: { label: "Cao", cls: "vx-pill-bad", dot: "bg-rose-400" },
  medium: { label: "Trung bình", cls: "vx-pill-warn", dot: "bg-amber-400" },
  low: { label: "Thấp", cls: "vx-pill-info", dot: "bg-cyan-400" },
  info: { label: "Thông tin", cls: "vx-pill-muted", dot: "bg-slate-400" },
};

export default function SeverityBadge({ sev }: { sev: Severity }) {
  const m = SEVERITY_META[sev];
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${m.cls}`}>
      <span className={`size-1.5 rounded-full ${m.dot}`} />
      {m.label}
    </span>
  );
}

/** Điểm an toàn heuristic 0–100 từ số lượng phát hiện theo mức độ. Không phải chấm điểm chuẩn ngành. */
export function safetyScore(counts: Record<Severity, number>): number {
  const penalty = counts.critical * 25 + counts.high * 10 + counts.medium * 3 + counts.low * 1;
  return Math.max(0, 100 - penalty);
}

export function scoreLabel(score: number): { text: string; tone: "ok" | "warn" | "bad" } {
  if (score >= 90) return { text: "An toàn", tone: "ok" };
  if (score >= 70) return { text: "Cần chú ý", tone: "warn" };
  return { text: "Nguy hiểm", tone: "bad" };
}
