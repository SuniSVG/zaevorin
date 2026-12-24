import { useEffect, useState } from "react";
import { ArrowCounterClockwise, CheckSquare, Square } from "@phosphor-icons/react";
import { api, type PrivListResult, type PrivRow } from "../api";
import { askConfirm } from "../components/ConfirmModal";
import Button from "../components/Button";

const RISK: Record<PrivRow["risk"], { label: string; cls: string }> = {
  safe: { label: "An toàn", cls: "vx-pill-ok" },
  cosmetic: { label: "Chỉ giao diện", cls: "vx-pill-info" },
  moderate: { label: "Ảnh hưởng tính năng", cls: "vx-pill-warn" },
};

export default function PrivacyPage() {
  const [data, setData] = useState<PrivListResult | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const load = () => api.priv_list().then(setData);
  useEffect(() => {
    load();
  }, []);

  const toggle = async (r: PrivRow) => {
    const enable = r.applied !== true;
    const ok = await askConfirm({
      title: enable ? `Áp dụng: ${r.title}?` : `Hoàn tác: ${r.title}?`,
      body: enable
        ? "Ravishton lưu giá trị gốc trước khi thay đổi, nên bạn có thể hoàn tác bất cứ lúc nào."
        : "Giá trị registry sẽ được khôi phục về trạng thái trước khi Ravishton can thiệp.",
      okLabel: enable ? "Áp dụng" : "Hoàn tác",
    });
    if (!ok) return;
    setBusy(r.id);
    const res = await api.priv_set(r.id, enable);
    setBusy(null);
    setNotice({ ok: res.ok, text: res.msg });
    load();
  };

  if (!data) return <div className="py-16 text-center text-sm text-foreground/50">Đang đọc cài đặt…</div>;

  return (
    <div className="vx-page flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3 px-1">
        <div className="min-w-0">
          <div className="text-[12.5px] text-foreground/50">Bảo mật</div>
          <h1 className="mt-0.5 text-[22px] font-semibold tracking-tight text-foreground sm:text-[24px]">Quyền riêng tư</h1>
        </div>
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${data.is_admin ? "vx-pill-ok" : "vx-pill-warn"}`}>
          {data.is_admin ? "Quyền Administrator" : "Cần quyền Administrator cho một số mục"}
        </span>
      </div>

      {!data.supported && (
        <div className="rounded-xl border border-amber-500/25 bg-amber-500/[0.07] px-4 py-2.5 text-[12.5px] text-foreground/80">
          Trang này chỉ thay đổi được trên Windows. Trên máy này bạn chỉ xem danh mục.
        </div>
      )}
      {notice && (
        <div className={`rounded-xl border px-4 py-2.5 text-[12.5px] ${notice.ok ? "border-emerald-500/25 bg-emerald-500/[0.07]" : "border-rose-500/25 bg-rose-500/[0.07]"} text-foreground/85`}>
          {notice.text}
        </div>
      )}

      <section className="vx-card flex flex-col divide-y divide-ink/7 rounded-2xl">
        {data.rows.map((r) => {
          const on = r.applied === true;
          const unknown = r.applied === null;
          const disabled = !data.supported || busy === r.id || (r.needs_admin && !data.is_admin);
          return (
            <div key={r.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[14px] font-semibold text-foreground">{r.title}</span>
                  <span className={`rounded-md px-2 py-0.5 text-[10.5px] font-semibold ${RISK[r.risk].cls}`}>{RISK[r.risk].label}</span>
                  {r.needs_admin && <span className="rounded-md bg-ink/[0.06] px-2 py-0.5 text-[10.5px] text-foreground/60">Cần Administrator</span>}
                </div>
                <div className="mt-1 text-[12.5px] leading-snug text-foreground/55">{r.description}</div>
              </div>
              <div className="flex items-center gap-2">
                {r.undoable && (
                  <Button size="sm" variant="ghost" loading={busy === r.id} icon={<ArrowCounterClockwise size={13} weight="bold" />} onClick={() => toggle({ ...r, applied: true })}>
                    Hoàn tác
                  </Button>
                )}
                <button
                  type="button"
                  disabled={disabled || unknown}
                  onClick={() => toggle(r)}
                  className={`flex h-9 min-w-[140px] cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 text-[12.5px] font-semibold transition-colors disabled:cursor-default disabled:opacity-45 ${
                    on ? "border-accent/45 bg-accent/12 text-foreground" : "border-ink/12 text-foreground/65 hover:text-foreground"
                  }`}
                >
                  {on ? <CheckSquare size={15} weight="fill" className="text-accent" /> : <Square size={15} />}
                  {unknown ? "Không đọc được" : on ? "Đã bật riêng tư" : "Chưa áp dụng"}
                </button>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
