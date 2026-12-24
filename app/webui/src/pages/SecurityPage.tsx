import { useEffect, useMemo, useState } from "react";
import {
  Archive,
  ArrowCounterClockwise,
  CheckSquare,
  CircleNotch,
  FolderOpen,
  FolderPlus,
  Key,
  Play,
  ShieldCheck,
  Square,
  Stop,
  Trash,
  X,
  type Icon,
} from "@phosphor-icons/react";
import {
  api,
  fmtBytes,
  fmtNum,
  onVxEvent,
  type FindingKind,
  type QuarantineItem,
  type SecFinding,
  type SecOptions,
  type SecReport,
  type Severity,
} from "../api";
import { askConfirm } from "../components/ConfirmModal";
import Button from "../components/Button";
import SeverityBadge, { SEVERITY_META } from "../components/SeverityBadge";

type Tab = "all" | FindingKind;

const TABS: { key: Tab; label: string; icon: Icon }[] = [
  { key: "all", label: "Tất cả", icon: ShieldCheck },
  { key: "threat", label: "Nghi ngờ virus", icon: ShieldCheck },
  { key: "hidden", label: "Tệp ẩn / giả mạo", icon: Archive },
  { key: "secret", label: "Khóa bị lộ", icon: Key },
  { key: "sensitive_file", label: "Tệp nhạy cảm", icon: Archive },
];

const SEV_ORDER: Severity[] = ["critical", "high", "medium", "low", "info"];

const TARGET_LABELS: Record<string, string> = {
  downloads: "Downloads",
  desktop: "Desktop",
  temp: "Thư mục tạm (Temp)",
  startup: "Khởi động tự động (Startup)",
};

export default function SecurityPage({ autoScan = false, onAutoScanConsumed }: { autoScan?: boolean; onAutoScanConsumed?: () => void }) {
  const [targetsByKey, setTargetsByKey] = useState<Record<string, string[]>>({});
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set(["downloads", "desktop", "temp", "startup"]));
  const [customTargets, setCustomTargets] = useState<string[]>([]);
  const [modules, setModules] = useState({ threats: true, hidden: true, secrets: true, defender: false });
  const [defender, setDefender] = useState<{ available: boolean; message: string }>({ available: false, message: "" });
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState("");
  const [report, setReport] = useState<SecReport | null>(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<Tab>("all");
  const [sevFilter, setSevFilter] = useState<Severity | "all">("all");
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [quarantine, setQuarantine] = useState<QuarantineItem[]>([]);
  const [busy, setBusy] = useState(false);

  const loadQuarantine = () => api.security_quarantine_list().then(setQuarantine);

  useEffect(() => {
    api.security_defaults().then((d) => {
      setTargetsByKey(d.targets);
      setDefender(d.defender);
    });
    loadQuarantine();
    return onVxEvent((e) => {
      if (e.t === "s_status") setProgress(e.text);
    });
  }, []);

  const runScan = async () => {
    const targets = [
      ...Object.entries(targetsByKey)
        .filter(([k]) => selectedKeys.has(k))
        .flatMap(([, paths]) => paths),
      ...customTargets,
    ].filter(Boolean);
    if (!targets.length) {
      setError("Chọn ít nhất một vị trí để quét.");
      return;
    }
    setError("");
    setScanning(true);
    setProgress("Đang khởi động bộ quét…");
    setPicked(new Set());
    const opts: SecOptions = { targets, ...modules };
    const res = await api.security_scan(opts);
    setScanning(false);
    setProgress("");
    if ((res as unknown as { ok?: boolean }).ok === false) {
      setError((res as unknown as { msg?: string }).msg ?? "Quét thất bại.");
      return;
    }
    setReport(res);
    setTab("all");
    setSevFilter("all");
  };

  // Tác vụ nhanh "Quét bảo mật" từ Tổng quan: tự quét đúng một lần khi đã có danh sách vị trí
  useEffect(() => {
    if (!autoScan || scanning || Object.keys(targetsByKey).length === 0) return;
    runScan().finally(() => onAutoScanConsumed?.());
  }, [autoScan, targetsByKey]);

  const stop = () => api.security_cancel();

  const pickFolder = async () => {
    const p = await api.security_pick_folder();
    if (p && !customTargets.includes(p)) setCustomTargets((c) => [...c, p]);
  };

  const findings = report?.findings ?? [];
  const visible = useMemo(
    () =>
      findings.filter(
        (f) =>
          (tab === "all" || f.kind === tab) &&
          (sevFilter === "all" || f.severity === sevFilter)
      ),
    [findings, tab, sevFilter]
  );
  const tabCount = (k: Tab) => (k === "all" ? findings.length : findings.filter((f) => f.kind === k).length);

  const togglePick = (f: SecFinding) => {
    if (!f.quarantinable) return;
    setPicked((prev) => {
      const next = new Set(prev);
      next.has(f.id) ? next.delete(f.id) : next.add(f.id);
      return next;
    });
  };

  const quarantinable = visible.filter((f) => f.quarantinable);
  const allVisiblePicked = quarantinable.length > 0 && quarantinable.every((f) => picked.has(f.id));

  const quarantinePicked = async () => {
    const ids = [...picked];
    if (!ids.length) return;
    const ok = await askConfirm({
      title: `Cách ly ${ids.length} mục?`,
      body: "Các tệp sẽ được chuyển vào kho cách ly, đổi đuôi để không thể chạy. Bạn có thể khôi phục bất cứ lúc nào.",
      okLabel: "Cách ly",
    });
    if (!ok) return;
    setBusy(true);
    const res = await api.security_quarantine(ids);
    setBusy(false);
    const doneIds = new Set(res.done.map((d) => d.id));
    const donePaths = new Set(res.done.map((d) => d.path));
    setPicked(new Set());
    setReport((r) =>
      r
        ? {
            ...r,
            findings: r.findings.map((f) => (donePaths.has(f.path) && f.quarantinable ? { ...f, quarantinable: false } : f)),
          }
        : r
    );
    if (res.failed.length) setError(`${res.failed.length} mục không cách ly được: ${res.failed[0].msg}`);
    if (doneIds.size) loadQuarantine();
  };

  const restore = async (it: QuarantineItem) => {
    const r = await api.security_restore(it.id);
    if (!r.ok) setError(r.msg ?? "Không khôi phục được.");
    loadQuarantine();
  };

  const deleteForever = async (it: QuarantineItem) => {
    const ok = await askConfirm({
      title: "Xóa vĩnh viễn?",
      body: <>Tệp <span className="font-mono">{it.original_path}</span> sẽ bị xóa khỏi máy và không thể khôi phục. Gõ <b>XÓA</b> để xác nhận.</>,
      okLabel: "Xóa vĩnh viễn",
      danger: true,
      requireText: "XÓA",
    });
    if (!ok) return;
    await api.security_delete(it.id);
    loadQuarantine();
  };

  return (
    <div className="vx-page flex flex-col gap-5">
      {/* HEADER */}
      <div className="flex flex-wrap items-end justify-between gap-3 px-1">
        <div className="min-w-0">
          <div className="text-[12.5px] text-foreground/50">Ravishton Security Center</div>
          <h1 className="mt-0.5 flex items-center gap-2 text-[22px] font-semibold tracking-tight text-foreground sm:text-[24px]">
            <ShieldCheck size={24} weight="fill" className="text-accent" />
            Trung tâm bảo mật
          </h1>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${defender.available ? "vx-pill-ok" : "vx-pill-muted"}`}
          title={defender.message}
        >
          {defender.available ? "Microsoft Defender sẵn sàng" : "Chỉ heuristic (không có Defender)"}
        </span>
      </div>

      {/* SCAN CONFIGURATION */}
      <section className="vx-card vx-rise flex flex-col gap-4 rounded-2xl p-5">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="flex flex-col gap-2.5">
            <h2 className="text-[13.5px] font-semibold text-foreground">Vị trí quét</h2>
            <div className="flex flex-wrap gap-2">
              {Object.keys(TARGET_LABELS).map((k) => {
                const on = selectedKeys.has(k);
                const paths = targetsByKey[k] ?? [];
                return (
                  <button
                    key={k}
                    type="button"
                    disabled={scanning}
                    onClick={() =>
                      setSelectedKeys((s) => {
                        const n = new Set(s);
                        n.has(k) ? n.delete(k) : n.add(k);
                        return n;
                      })
                    }
                    title={paths.join("\n")}
                    className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-[12.5px] font-medium transition-colors disabled:opacity-50 ${
                      on ? "border-accent/45 bg-accent/10 text-foreground" : "border-ink/10 text-foreground/60 hover:text-foreground"
                    }`}
                  >
                    {on ? <CheckSquare size={15} weight="fill" className="text-accent" /> : <Square size={15} />}
                    {TARGET_LABELS[k]}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={pickFolder}
                disabled={scanning}
                className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-ink/20 px-3 py-2 text-[12.5px] font-medium text-foreground/65 hover:border-accent/50 hover:text-foreground disabled:opacity-50"
              >
                <FolderPlus size={15} />
                Thêm thư mục…
              </button>
            </div>
            {customTargets.length > 0 && (
              <div className="flex flex-col gap-1.5">
                {customTargets.map((p) => (
                  <div key={p} className="flex items-center justify-between gap-2 rounded-lg bg-ink/[0.04] px-2.5 py-1.5 text-[12px]">
                    <span className="truncate font-mono text-foreground/70" title={p}>{p}</span>
                    <button
                      type="button"
                      onClick={() => setCustomTargets((c) => c.filter((x) => x !== p))}
                      className="shrink-0 cursor-pointer text-foreground/45 hover:text-foreground"
                      aria-label="Bỏ thư mục"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2.5">
            <h2 className="text-[13.5px] font-semibold text-foreground">Kiểm tra</h2>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {(
                [
                  ["threats", "Virus (heuristic)", "Vị trí, script, macro, đóng gói"],
                  ["hidden", "Tệp ẩn & giả mạo", "Đuôi kép, EXE trong tài liệu, ADS"],
                  ["secrets", "Khóa bị lộ", "API key, token, private key, .env"],
                  ["defender", "Microsoft Defender", defender.available ? "Quét bằng bộ quét của Windows" : "Không khả dụng trên máy này"],
                ] as const
              ).map(([k, title, desc]) => {
                const on = modules[k];
                const disabled = scanning || (k === "defender" && !defender.available);
                return (
                  <button
                    key={k}
                    type="button"
                    disabled={disabled}
                    onClick={() => setModules((m) => ({ ...m, [k]: !m[k] }))}
                    className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-left transition-colors disabled:cursor-default disabled:opacity-45 ${
                      on ? "border-accent/35 bg-accent/[0.06]" : "border-ink/10"
                    }`}
                  >
                    {on ? <CheckSquare size={16} weight="fill" className="mt-0.5 shrink-0 text-accent" /> : <Square size={16} className="mt-0.5 shrink-0 text-foreground/40" />}
                    <span className="min-w-0">
                      <span className="block text-[13px] font-semibold text-foreground">{title}</span>
                      <span className="block text-[11.5px] leading-snug text-foreground/55">{desc}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/8 pt-4">
          <div className="min-h-[18px] min-w-0 flex-1 text-[12.5px] text-foreground/60">
            {scanning ? (
              <span className="flex items-center gap-2">
                <CircleNotch size={14} className="shrink-0 animate-spin text-accent" />
                <span className="truncate">{progress}</span>
              </span>
            ) : error ? (
              <span className="vx-text-bad">{error}</span>
            ) : (
              "Quét không thay đổi hay xóa tệp nào; mọi hành động đều cần bạn xác nhận."
            )}
          </div>
          {scanning ? (
            <Button variant="danger" icon={<Stop size={16} weight="fill" />} onClick={stop}>
              Dừng quét
            </Button>
          ) : (
            <Button icon={<Play size={16} weight="fill" />} onClick={runScan}>
              Bắt đầu quét
            </Button>
          )}
        </div>
      </section>

      {/* RESULTS */}
      {report && (
        <section className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            {SEV_ORDER.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSevFilter(sevFilter === s ? "all" : s)}
                className={`vx-card cursor-pointer rounded-xl px-3.5 py-3 text-left transition-colors ${
                  sevFilter === s ? "border-accent/50" : ""
                }`}
              >
                <div className="flex items-center gap-2 text-[11.5px] text-foreground/60">
                  <span className={`size-1.5 rounded-full ${SEVERITY_META[s].dot}`} />
                  {SEVERITY_META[s].label}
                </div>
                <div className="mt-1 text-[22px] font-semibold tabular-nums text-foreground">{fmtNum(report.counts[s])}</div>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-foreground/55">
            <span>
              Đã kiểm {fmtNum(report.files_scanned)} tệp · {report.duration.toFixed(1)} giây
              {report.errors > 0 && (
                <span className="ml-2" title={report.error_samples.join("\n")}>
                  · {fmtNum(report.errors)} mục bỏ qua (không đủ quyền hoặc lỗi đọc)
                </span>
              )}
              {report.cancelled && <span className="vx-text-warn ml-2">· Đã dừng giữa chừng</span>}
              {report.truncated && <span className="vx-text-warn ml-2">· Chỉ hiển thị 2.000 mục đầu</span>}
            </span>
            <span>{report.defender.status === "unavailable" ? "Defender: không khả dụng" : ""}</span>
          </div>

          <div className="vx-card flex flex-col rounded-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/8 px-3 pt-3">
              <div className="flex flex-wrap gap-1">
                {TABS.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setTab(t.key)}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                      tab === t.key ? "bg-accent/12 text-foreground" : "text-foreground/55 hover:text-foreground"
                    }`}
                  >
                    {t.label}
                    <span className="ml-1.5 text-[11px] text-foreground/45 tabular-nums">{tabCount(t.key)}</span>
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 pb-2">
                {quarantinable.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setPicked((p) => {
                        const n = new Set(p);
                        if (allVisiblePicked) quarantinable.forEach((f) => n.delete(f.id));
                        else quarantinable.forEach((f) => n.add(f.id));
                        return n;
                      })
                    }
                    className="cursor-pointer text-[12px] text-foreground/60 hover:text-foreground"
                  >
                    {allVisiblePicked ? "Bỏ chọn" : "Chọn tất cả có thể cách ly"}
                  </button>
                )}
                <Button
                  size="sm"
                  variant="danger"
                  disabled={picked.size === 0 || busy}
                  loading={busy}
                  icon={<Archive size={15} weight="bold" />}
                  onClick={quarantinePicked}
                >
                  Cách ly {picked.size > 0 ? picked.size : ""}
                </Button>
              </div>
            </div>

            {visible.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
                <ShieldCheck size={34} weight="fill" className="text-accent" />
                <div className="text-[15px] font-semibold text-foreground">
                  {findings.length === 0 ? "Không phát hiện vấn đề" : "Không có mục nào trong bộ lọc này"}
                </div>
                <div className="max-w-md text-[12.5px] text-foreground/55">
                  {findings.length === 0
                    ? "Heuristic không thấy dấu hiệu đáng ngờ. Vẫn nên dùng Defender để quét đầy đủ định kỳ."
                    : "Thử chọn tab hoặc mức độ khác."}
                </div>
              </div>
            ) : (
              <ul className="flex max-h-[520px] flex-col divide-y divide-ink/7 overflow-y-auto">
                {visible.map((f) => (
                  <FindingRow
                    key={f.id}
                    f={f}
                    checked={picked.has(f.id)}
                    onToggle={() => togglePick(f)}
                  />
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {/* QUARANTINE VAULT */}
      <section className="vx-card vx-rise flex flex-col gap-3 rounded-2xl p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-[15px] font-semibold text-foreground">
            <Archive size={17} weight="fill" className="text-warn" />
            Kho cách ly ({quarantine.length})
          </h2>
          <span className="text-[11.5px] text-foreground/50">Tệp đã đổi đuôi, không thể chạy</span>
        </div>
        {quarantine.length === 0 ? (
          <div className="rounded-xl border border-dashed border-ink/12 px-4 py-6 text-center text-[12.5px] text-foreground/50">
            Kho trống. Tệp bạn cách ly sẽ xuất hiện ở đây.
          </div>
        ) : (
          <ul className="flex flex-col divide-y divide-ink/7">
            {quarantine.map((it) => (
              <li key={it.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <div className="truncate font-mono text-[12.5px] text-foreground/85" title={it.original_path}>{it.original_path}</div>
                  <div className="mt-0.5 truncate text-[11.5px] text-foreground/50">
                    {it.reason} · {fmtBytes(it.size)} · SHA-256 {it.sha256.slice(0, 12)}…
                    {!it.present && <span className="vx-text-bad ml-2">· Tệp đã mất khỏi kho</span>}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Button size="sm" variant="secondary" disabled={!it.present} icon={<ArrowCounterClockwise size={14} weight="bold" />} onClick={() => restore(it)}>
                    Khôi phục
                  </Button>
                  <Button size="sm" variant="ghost" icon={<Trash size={14} weight="bold" />} onClick={() => deleteForever(it)}>
                    Xóa
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function FindingRow({ f, checked, onToggle }: { f: SecFinding; checked: boolean; onToggle: () => void }) {
  return (
    <li className="flex items-start gap-3 px-3 py-3">
      <button
        type="button"
        onClick={onToggle}
        disabled={!f.quarantinable}
        aria-label={f.quarantinable ? "Chọn để cách ly" : "Không thể cách ly"}
        className="mt-0.5 shrink-0 cursor-pointer text-foreground/55 disabled:cursor-default disabled:opacity-25"
      >
        {checked ? <CheckSquare size={17} weight="fill" className="text-accent" /> : <Square size={17} />}
      </button>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <SeverityBadge sev={f.severity} />
          <span className="text-[11.5px] text-foreground/50">{f.kind_label}</span>
          <span className="text-[13.5px] font-semibold text-foreground">{f.title}</span>
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-foreground/60">
          <span className="min-w-0 max-w-full truncate font-mono" title={f.path}>
            {f.path}
            {f.line ? `:${f.line}` : ""}
          </span>
        </div>
        {f.evidence && (
          <div className="mt-1 font-mono text-[12px] text-foreground/75">
            {f.evidence}
          </div>
        )}
        {f.advice && <div className="mt-1 text-[12px] leading-snug text-foreground/55">{f.advice}</div>}
      </div>
      <button
        type="button"
        onClick={() => api.open_path(f.path, true)}
        title="Mở vị trí tệp"
        className="mt-0.5 shrink-0 cursor-pointer rounded-lg p-1.5 text-foreground/50 hover:bg-ink/[0.06] hover:text-foreground"
      >
        <FolderOpen size={16} />
      </button>
    </li>
  );
}
