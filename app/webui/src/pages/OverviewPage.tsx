import { useEffect, useState } from "react";
import {
  ArrowRight,
  Broom,
  CheckCircle,
  ChartPieSlice,
  FirstAidKit,
  HardDrives,
  Lightning,
  Shield,
  ShieldCheck,
  Trash,
  Warning,
  Bug,
  Eye,
  Key,
  Archive,
  type Icon,
} from "@phosphor-icons/react";
import { api, fmtBytes, fmtNum, type AppMeta, type FindingKind, type SecDefaults, type SecOverview } from "../api";
import Button from "../components/Button";
import StatCard from "../components/StatCard";
import { safetyScore, scoreLabel } from "../components/SeverityBadge";
import type { PageKey } from "../nav";

const KIND_ROWS: { key: FindingKind; label: string; icon: Icon; tone: string }[] = [
  { key: "threat", label: "Nghi ngờ virus", icon: Bug, tone: "bg-rose-500" },
  { key: "hidden", label: "Tệp ẩn / giả mạo", icon: Eye, tone: "bg-amber-400" },
  { key: "secret", label: "Khóa bí mật bị lộ", icon: Key, tone: "bg-rose-400" },
  { key: "sensitive_file", label: "Tệp nhạy cảm", icon: Archive, tone: "bg-cyan-400" },
];

const QUICK_ACTIONS: { page: PageKey; label: string; hint: string; icon: Icon; security?: boolean }[] = [
  { page: "security", label: "Quét bảo mật nhanh", hint: "Downloads, Desktop, Temp, Startup", icon: ShieldCheck, security: true },
  { page: "quick", label: "Dọn dẹp nhanh", hint: "Rác, cache, tệp tạm an toàn", icon: Broom },
  { page: "deep", label: "Phân tích dung lượng", hint: "Tìm tệp chiếm chỗ trên ổ", icon: ChartPieSlice },
  { page: "uninst", label: "Gỡ ứng dụng triệt để", hint: "Xóa cả tàn dư registry", icon: Trash },
  { page: "lag", label: "Tối ưu RAM & mạng", hint: "Giảm lag khi chơi và làm việc", icon: Lightning },
  { page: "health", label: "Tình trạng phần cứng", hint: "S.M.A.R.T, nhiệt độ, dung lượng", icon: HardDrives },
];

function greeting(): string {
  const h = new Date().getHours();
  if (h < 11) return "Chào buổi sáng";
  if (h < 18) return "Chào buổi chiều";
  return "Chào buổi tối";
}

function timeAgo(ts: number): string {
  const s = Math.max(0, Math.floor(Date.now() / 1000 - ts));
  if (s < 60) return "vừa xong";
  if (s < 3600) return `${Math.floor(s / 60)} phút trước`;
  if (s < 86400) return `${Math.floor(s / 3600)} giờ trước`;
  return `${Math.floor(s / 86400)} ngày trước`;
}

export default function OverviewPage({
  meta,
  onNavigate,
}: {
  meta: AppMeta;
  onNavigate: (page: PageKey, opts?: { autoScan?: boolean }) => void;
}) {
  const [ov, setOv] = useState<SecOverview | null>(null);
  const [defaults, setDefaults] = useState<SecDefaults | null>(null);

  useEffect(() => {
    api.security_overview().then(setOv);
    api.security_defaults().then(setDefaults);
  }, []);

  const last = ov?.last ?? null;
  const counts = last?.counts ?? { critical: 0, high: 0, medium: 0, low: 0, info: 0 };
  const score = last ? safetyScore(counts) : null;
  const label = score !== null ? scoreLabel(score) : null;
  const disk = ov?.disk ?? null;
  const usedPct = disk && disk.total > 0 ? Math.round((disk.used / disk.total) * 100) : 0;
  const serious = counts.critical + counts.high;
  const kindTotal = last ? Object.values(last.by_kind).reduce((a, b) => a + (b ?? 0), 0) : 0;

  return (
    <div className="vx-page flex flex-col gap-5">
      {/* HEADER */}
      <div className="flex flex-wrap items-end justify-between gap-3 px-1">
        <div className="min-w-0">
          <div className="text-[12.5px] text-foreground/50">
            {greeting()}, <span className="font-medium text-foreground/75">{meta.user || "bạn"}</span>
          </div>
          <h1 className="mt-0.5 text-[22px] font-semibold tracking-tight text-foreground sm:text-[24px]">Tổng quan</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-ink/[0.06] px-2.5 py-1 font-mono text-foreground/70">{meta.pc}</span>
          <span className={`rounded-full px-2.5 py-1 font-semibold ${meta.admin ? "vx-pill-ok" : "vx-pill-warn"}`}>
            {meta.admin ? "Quyền Administrator" : "Quyền người dùng"}
          </span>
        </div>
      </div>

      {/* KPI STRIP */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard
          label="Điểm an toàn"
          icon={Shield}
          tone={label ? label.tone : "muted"}
          value={score !== null ? `${score}/100` : "—"}
          note={label ? `${label.text} · quét ${timeAgo(last!.finished_at)}` : "Chưa có lần quét nào"}
        />
        <StatCard
          label="Cần xử lý ngay"
          icon={Warning}
          tone={serious > 0 ? "bad" : "ok"}
          value={last ? fmtNum(serious) : "—"}
          note={serious > 0 ? "Mức Nghiêm trọng & Cao" : last ? "Không có mục nghiêm trọng" : "Chạy quét để kiểm tra"}
        />
        <StatCard
          label="Ổ hệ thống còn trống"
          icon={HardDrives}
          tone={usedPct > 90 ? "bad" : usedPct > 75 ? "warn" : "info"}
          value={disk ? fmtBytes(disk.free) : "—"}
          note={disk ? `${disk.drive} · đã dùng ${usedPct}%` : "Không đọc được ổ"}
          footer={
            disk ? (
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink/[0.08]">
                <div
                  className={`h-full rounded-full ${usedPct > 90 ? "bg-rose-500" : usedPct > 75 ? "bg-amber-400" : "bg-accent"}`}
                  style={{ width: `${Math.min(100, usedPct)}%` }}
                />
              </div>
            ) : null
          }
        />
        <StatCard
          label="Trong cách ly"
          icon={Archive}
          tone={ov && ov.quarantine_count > 0 ? "warn" : "muted"}
          value={ov ? fmtNum(ov.quarantine_count) : "—"}
          note="Có thể khôi phục bất cứ lúc nào"
        />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">
        {/* LAST SCAN BREAKDOWN */}
        <section className="vx-card vx-rise flex flex-col gap-4 rounded-2xl p-5 xl:col-span-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-semibold text-foreground">Kết quả quét gần nhất</h2>
              <p className="mt-0.5 text-xs text-foreground/50">
                {last
                  ? `${fmtNum(last.files_scanned)} tệp · ${last.duration.toFixed(1)} giây · ${fmtNum(kindTotal)} phát hiện`
                  : "Quét Downloads, Desktop, Temp và Startup để bắt đầu."}
              </p>
            </div>
            <Button size="sm" variant="secondary" icon={<ShieldCheck size={15} weight="bold" />} onClick={() => onNavigate("security", { autoScan: true })}>
              Quét ngay
            </Button>
          </div>

          {last ? (
            <div className="flex flex-col gap-3">
              {KIND_ROWS.map(({ key, label: lbl, icon: IconComp, tone }) => {
                const n = last.by_kind[key] ?? 0;
                const pct = kindTotal ? Math.round((n / kindTotal) * 100) : 0;
                return (
                  <div key={key} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2 text-[13px]">
                      <span className="flex items-center gap-2 text-foreground/80">
                        <IconComp size={15} weight="fill" className="text-foreground/50" />
                        {lbl}
                      </span>
                      <span className="font-semibold text-foreground tabular-nums">{fmtNum(n)}</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-ink/[0.07]">
                      <div className={`h-full rounded-full ${tone}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
              <div className="mt-1 flex flex-wrap gap-2 text-[11.5px]">
                <span className="vx-pill-bad rounded-md px-2 py-0.5 font-semibold">Nghiêm trọng {counts.critical}</span>
                <span className="vx-pill-bad rounded-md px-2 py-0.5 font-semibold">Cao {counts.high}</span>
                <span className="vx-pill-warn rounded-md px-2 py-0.5 font-semibold">Trung bình {counts.medium}</span>
                <span className="vx-pill-info rounded-md px-2 py-0.5 font-semibold">Thấp {counts.low}</span>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-start gap-2 rounded-xl border border-dashed border-ink/12 p-5 text-sm text-foreground/55">
              <CheckCircle size={22} className="text-foreground/35" />
              Chưa có dữ liệu. Bấm “Quét ngay” để kiểm tra virus, tệp ẩn và khóa bị lộ.
            </div>
          )}
        </section>

        {/* SYSTEM STATUS */}
        <section className="vx-card vx-rise flex flex-col gap-3 rounded-2xl p-5 xl:col-span-2">
          <h2 className="text-[15px] font-semibold text-foreground">Trạng thái bảo vệ</h2>
          <StatusRow
            ok={true}
            title="Khiên bảo vệ 8 lớp"
            detail={meta.md_count > 0 ? `Khóa ${fmtNum(meta.md_count)} tệp AI/IDE & dữ liệu` : "Đang hoạt động"}
          />
          <StatusRow
            ok={defaults?.defender.available ?? false}
            title="Microsoft Defender"
            detail={defaults ? (defaults.defender.available ? "Sẵn sàng để quét đầy đủ" : "Không khả dụng — chỉ dùng heuristic") : "Đang kiểm tra…"}
          />
          <StatusRow
            ok={meta.admin}
            title="Quyền Administrator"
            detail={meta.admin ? "Đọc được toàn bộ hệ thống" : "Một số vị trí có thể bị bỏ qua"}
          />
          <StatusRow
            ok={true}
            title="Cách ly an toàn"
            detail="Tệp nghi ngờ được chuyển đi, không xóa vĩnh viễn"
          />
          <div className="mt-auto flex items-center gap-2 rounded-xl bg-ink/[0.04] p-3 text-[11.5px] leading-snug text-foreground/55">
            <FirstAidKit size={15} className="shrink-0 text-accent-cyan" />
            Heuristic giúp phát hiện sớm, không thay thế phần mềm diệt virus đầy đủ.
          </div>
        </section>
      </div>

      {/* QUICK ACTIONS */}
      <section className="flex flex-col gap-2.5">
        <h2 className="px-1 text-[15px] font-semibold text-foreground">Tác vụ nhanh</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {QUICK_ACTIONS.map(({ page, label: lbl, hint, icon: IconComp, security }) => (
            <button
              key={page}
              type="button"
              onClick={() => onNavigate(page, security ? { autoScan: true } : undefined)}
              className="vx-card group flex cursor-pointer items-center gap-3.5 rounded-2xl p-4 text-left transition-[border-color,transform] duration-150 hover:border-accent/40 enabled:active:scale-[0.99]"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent/12 text-accent">
                <IconComp size={20} weight="fill" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-semibold text-foreground">{lbl}</span>
                <span className="block truncate text-[12px] text-foreground/55">{hint}</span>
              </span>
              <ArrowRight size={16} className="shrink-0 text-foreground/30 transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function StatusRow({ ok, title, detail }: { ok: boolean; title: string; detail: string }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-ink/7 bg-ink/[0.025] p-3">
      <span className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full ${ok ? "bg-emerald-500/15 text-accent" : "bg-amber-500/15 text-warn"}`}>
        {ok ? <CheckCircle size={15} weight="fill" /> : <Warning size={15} weight="fill" />}
      </span>
      <div className="min-w-0">
        <div className="text-[13px] font-semibold text-foreground">{title}</div>
        <div className="text-[12px] leading-snug text-foreground/55">{detail}</div>
      </div>
    </div>
  );
}
