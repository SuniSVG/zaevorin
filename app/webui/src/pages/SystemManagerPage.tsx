import { useEffect, useMemo, useState } from "react";
import { ArrowCounterClockwise, CheckSquare, Lock, MagnifyingGlass, Square, Stop } from "@phosphor-icons/react";
import {
  api,
  fmtBytes,
  fmtNum,
  type ProcRow,
  type StartMode,
  type SvcHistoryRow,
  type SvcRow,
} from "../api";
import { askConfirm } from "../components/ConfirmModal";
import Button from "../components/Button";

type Tab = "processes" | "services";

const MODE_OPTIONS: { value: "auto" | "manual" | "disabled"; label: string }[] = [
  { value: "auto", label: "Tự động" },
  { value: "manual", label: "Thủ công" },
  { value: "disabled", label: "Tắt" },
];

const MODE_LABEL: Record<StartMode, string> = {
  auto: "Tự động",
  manual: "Thủ công",
  disabled: "Tắt",
  boot: "Khi khởi động",
  system: "Hệ thống",
  unknown: "Không rõ",
};

export default function SystemManagerPage() {
  const [tab, setTab] = useState<Tab>("processes");
  const [q, setQ] = useState("");
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  return (
    <div className="vx-page flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3 px-1">
        <div className="min-w-0">
          <div className="text-[12.5px] text-foreground/50">Quản lý hệ thống</div>
          <h1 className="mt-0.5 text-[22px] font-semibold tracking-tight text-foreground sm:text-[24px]">Tiến trình & Dịch vụ</h1>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-xl border border-ink/10 bg-background/60 p-1">
            {(["processes", "services"] as Tab[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setTab(t);
                  setNotice(null);
                }}
                className={`h-7 cursor-pointer rounded-lg px-3 text-xs font-medium transition-colors ${
                  tab === t ? "bg-surface text-foreground" : "text-foreground/60 hover:text-foreground"
                }`}
              >
                {t === "processes" ? "Tiến trình" : "Dịch vụ"}
              </button>
            ))}
          </div>
          <div className="relative">
            <MagnifyingGlass size={14} className="absolute top-1/2 left-2.5 -translate-y-1/2 text-foreground/40" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Tìm theo tên…"
              className="h-8 w-52 rounded-lg border border-ink/10 bg-background/60 pr-2.5 pl-8 text-[12.5px] text-foreground outline-none focus:border-accent/50"
            />
          </div>
        </div>
      </div>

      {notice && (
        <div className={`rounded-xl border px-4 py-2.5 text-[12.5px] ${notice.ok ? "border-emerald-500/25 bg-emerald-500/[0.07] text-foreground/80" : "border-rose-500/25 bg-rose-500/[0.07] text-foreground/85"}`}>
          {notice.text}
        </div>
      )}

      {tab === "processes" ? (
        <ProcessesPanel q={q} onNotice={setNotice} />
      ) : (
        <ServicesPanel q={q} onNotice={setNotice} />
      )}
    </div>
  );
}

function ProcessesPanel({ q, onNotice }: { q: string; onNotice: (n: { ok: boolean; text: string } | null) => void }) {
  const [rows, setRows] = useState<ProcRow[] | null>(null);

  const load = () => api.proc_list().then(setRows);

  useEffect(() => {
    load();
    const id = window.setInterval(load, 3000);
    return () => window.clearInterval(id);
  }, []);

  const visible = useMemo(
    () => (rows ?? []).filter((r) => r.name.toLowerCase().includes(q.toLowerCase()) || String(r.pid).includes(q)),
    [rows, q]
  );

  const endProcess = async (r: ProcRow) => {
    const ok = await askConfirm({
      title: `Kết thúc ${r.name}?`,
      body: "Dữ liệu chưa lưu trong ứng dụng này có thể bị mất.",
      okLabel: "Kết thúc",
      danger: true,
    });
    if (!ok) return;
    let res = await api.proc_end(r.pid, r.name, false);
    if (!res.ok && res.msg.includes("Buộc dừng")) {
      const force = await askConfirm({
        title: "Buộc dừng?",
        body: "Tiến trình không tự thoát. Buộc dừng có thể làm mất dữ liệu chưa ghi.",
        okLabel: "Buộc dừng",
        danger: true,
      });
      if (force) res = await api.proc_end(r.pid, r.name, true);
    }
    onNotice({ ok: res.ok, text: res.msg });
    load();
  };

  if (!rows) return <div className="py-16 text-center text-sm text-foreground/50">Đang đọc tiến trình…</div>;

  return (
    <section className="vx-card flex flex-col rounded-2xl">
      <div className="grid grid-cols-[1fr_72px_96px_80px_70px_110px] gap-3 border-b border-ink/8 px-4 py-2.5 text-[11.5px] font-semibold tracking-wide text-foreground/45 uppercase">
        <span>Tiến trình</span>
        <span className="text-right">PID</span>
        <span className="text-right">RAM</span>
        <span className="text-right">CPU</span>
        <span className="text-right">Luồng</span>
        <span />
      </div>
      <ul className="max-h-[560px] divide-y divide-ink/7 overflow-y-auto">
        {visible.map((r) => (
          <li key={r.pid} className="grid grid-cols-[1fr_72px_96px_80px_70px_110px] items-center gap-3 px-4 py-2 text-[13px]">
            <div className="min-w-0">
              <div className="flex items-center gap-2 truncate font-medium text-foreground">
                {r.protected && <Lock size={13} weight="fill" className="shrink-0 text-foreground/45" aria-label="Được bảo vệ" />}
                <span className="truncate" title={r.exe || r.name}>{r.name}</span>
              </div>
              {r.protected_reason && <div className="truncate text-[11px] text-foreground/45">{r.protected_reason}</div>}
            </div>
            <span className="text-right font-mono text-[12px] text-foreground/60 tabular-nums">{r.pid}</span>
            <span className="text-right tabular-nums">{fmtBytes(r.rss)}</span>
            <span className={`text-right tabular-nums ${r.cpu > 25 ? "vx-text-warn font-semibold" : "text-foreground/70"}`}>{r.cpu.toFixed(1)}%</span>
            <span className="text-right tabular-nums text-foreground/60">{fmtNum(r.threads)}</span>
            <div className="flex justify-end">
              <Button size="sm" variant="ghost" icon={<Stop size={13} weight="fill" />} disabled={r.protected} onClick={() => endProcess(r)}>
                Kết thúc
              </Button>
            </div>
          </li>
        ))}
      </ul>
      <div className="border-t border-ink/8 px-4 py-2 text-[11.5px] text-foreground/45">
        {visible.length} tiến trình · tự làm mới mỗi 3 giây · biểu tượng ổ khóa = được Ravishton bảo vệ
      </div>
    </section>
  );
}

function ServicesPanel({ q, onNotice }: { q: string; onNotice: (n: { ok: boolean; text: string } | null) => void }) {
  const [data, setData] = useState<{ rows: SvcRow[]; undoable: string[]; history: SvcHistoryRow[]; is_admin: boolean } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [onlyChanged, setOnlyChanged] = useState(false);

  const load = () => api.svc_list().then(setData);
  useEffect(() => {
    load();
  }, []);

  const visible = useMemo(
    () =>
      (data?.rows ?? []).filter(
        (r) =>
          (r.name.toLowerCase().includes(q.toLowerCase()) || r.display.toLowerCase().includes(q.toLowerCase())) &&
          (!onlyChanged || data?.undoable.includes(r.name))
      ),
    [data, q, onlyChanged]
  );

  const changeMode = async (r: SvcRow, mode: "auto" | "manual" | "disabled") => {
    if (mode === r.start_mode) return;
    const ok = await askConfirm({
      title: `Đổi "${r.display}"?`,
      body: `Chế độ khởi động: ${MODE_LABEL[r.start_mode]} → ${MODE_LABEL[mode]}. Bạn có thể hoàn tác sau này.`,
      okLabel: "Áp dụng",
      danger: mode === "disabled",
    });
    if (!ok) return;
    setBusy(r.name);
    const res = await api.svc_set_mode(r.name, mode);
    setBusy(null);
    onNotice({ ok: res.ok, text: res.msg });
    load();
  };

  const undo = async (r: SvcRow) => {
    setBusy(r.name);
    const res = await api.svc_undo(r.name);
    setBusy(null);
    onNotice({ ok: res.ok, text: res.msg });
    load();
  };

  if (!data) return <div className="py-16 text-center text-sm text-foreground/50">Đang đọc dịch vụ…</div>;

  return (
    <section className="flex flex-col gap-3">
      {!data.is_admin && (
        <div className="rounded-xl border border-amber-500/25 bg-amber-500/[0.07] px-4 py-2.5 text-[12.5px] text-foreground/80">
          Đổi kiểu khởi động cần quyền Administrator. Hãy mở lại Ravishton với quyền quản trị.
        </div>
      )}
      <div className="vx-card flex flex-col rounded-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-ink/8 px-4 py-2.5">
          <span className="text-[12px] text-foreground/55">{visible.length} dịch vụ · {data.undoable.length} thay đổi có thể hoàn tác</span>
          <button
            type="button"
            onClick={() => setOnlyChanged((v) => !v)}
            className={`cursor-pointer rounded-lg px-2.5 py-1 text-[12px] font-medium ${onlyChanged ? "bg-accent/12 text-foreground" : "text-foreground/55 hover:text-foreground"}`}
          >
            {onlyChanged ? "Đang xem: đã thay đổi" : "Chỉ xem đã thay đổi"}
          </button>
        </div>
        <ul className="max-h-[560px] divide-y divide-ink/7 overflow-y-auto">
          {visible.map((r) => {
            const canUndo = data.undoable.includes(r.name);
            return (
              <li key={r.name} className="grid grid-cols-[1fr_120px_150px_110px] items-center gap-3 px-4 py-2.5 text-[13px]">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 truncate font-medium text-foreground">
                    {r.protected ? (
                      <Lock size={13} weight="fill" className="shrink-0 text-foreground/45" />
                    ) : r.state === "Running" ? (
                      <CheckSquare size={13} weight="fill" className="shrink-0 text-accent" />
                    ) : (
                      <Square size={13} className="shrink-0 text-foreground/35" />
                    )}
                    <span className="truncate" title={r.description}>{r.display}</span>
                  </div>
                  <div className="truncate pl-5 font-mono text-[11px] text-foreground/45">
                    {r.name} · {r.state === "Running" ? "Đang chạy" : "Đã dừng"}
                    {r.protected_reason ? ` · ${r.protected_reason}` : ""}
                  </div>
                </div>
                <span className="text-[12px] text-foreground/65">{MODE_LABEL[r.start_mode]}</span>
                <select
                  aria-label={`Kiểu khởi động của ${r.display}`}
                  value={r.start_mode === "auto" || r.start_mode === "manual" || r.start_mode === "disabled" ? r.start_mode : ""}
                  disabled={r.protected || busy === r.name || !data.is_admin}
                  onChange={(e) => changeMode(r, e.target.value as "auto" | "manual" | "disabled")}
                  className="h-8 rounded-lg border border-ink/10 bg-background/60 px-2 text-[12.5px] text-foreground outline-none focus:border-accent/50 disabled:opacity-45"
                >
                  {!MODE_OPTIONS.some((o) => o.value === r.start_mode) && <option value="">{MODE_LABEL[r.start_mode]}</option>}
                  {MODE_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
                <div className="flex justify-end">
                  {canUndo && (
                    <Button size="sm" variant="secondary" loading={busy === r.name} icon={<ArrowCounterClockwise size={13} weight="bold" />} onClick={() => undo(r)}>
                      Hoàn tác
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      {data.history.length > 0 && (
        <div className="vx-card rounded-2xl p-4">
          <div className="mb-2 text-[13px] font-semibold text-foreground">Nhật ký thay đổi gần đây</div>
          <ul className="flex flex-col gap-1 text-[12px] text-foreground/65">
            {data.history.slice(0, 8).map((h, i) => (
              <li key={`${h.name}-${h.ts}-${i}`} className="flex justify-between gap-3">
                <span className="truncate font-mono">{h.name}: {h.previous} → {h.new}{h.reverted ? " (đã hoàn tác)" : ""}</span>
                <span className="shrink-0 tabular-nums text-foreground/45">{new Date(h.ts * 1000).toLocaleString("vi-VN")}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
