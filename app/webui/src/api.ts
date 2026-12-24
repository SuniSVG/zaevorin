export interface QuickCat {
  id: string;
  name: string;
  group: string;
  description: string;
  def: boolean;
  size: number;
  logical_size: number;
  phantom_bytes: number;
  count: number;
  items: number;
  shield: number;
  done: boolean;
  error: string;
}

export interface QuickDetailItem {
  key?: string;
  path: string;
  name: string;
  source?: string;
  size: number;
  logical_size?: number;
  is_dir?: boolean;
  n: number;
  mtime?: number;
  openable?: boolean;
}

export interface QuickFolderBreakdown {
  label: string;
  path: string;
  size: number;
  logical_size: number;
  files: number;
}

export interface QuickCategoryDetail {
  id: string;
  total_size: number;
  logical_size: number;
  phantom_bytes: number;
  total_items: number;
  total_files: number;
  shown_size: number;
  files: QuickDetailItem[];
  folders: QuickFolderBreakdown[];
}

export interface CleanSummary {
  freed_bytes: number;
  deleted_files: number;
  skipped_files: number;
  kept_by_user?: number;
  disk_free_before?: number;
  disk_free_after?: number;
  disk_free_delta?: number;
}

export interface DriveVol {
  root: string;
  total: number;
  free: number;
  used: number;
  sys: boolean;
}

export interface DiskRow {
  path: string;
  name: string;
  size: number;
  logical_size?: number;
  note: string;
  deletable: boolean;
  default?: boolean;
  file?: boolean;
  kids?: boolean;
}

export interface DiskGroup {
  group: string;
  total: number;
  can: number;
  rows: DiskRow[];
}

export interface DiskDirNode {
  path: string;
  name: string;
  total: number;
  parent: string;
  rows: DiskRow[];
}

export interface DiskScanDone {
  root: string;
  engine: string;
  scanned: number;
  file_bytes?: number;
  logical_scanned?: number;
  ntfs_meta?: number;
  used: number;
  secs: number;
  stopped: boolean;
  sel: Record<string, number>;
}

export interface DiskDeleteResult {
  done: string[];
  failed: string[];
  stopped: boolean;
  freed_bytes?: number;
  disk_free_after?: number;
  disk_free_delta?: number;
  used_trash?: boolean;
}

export interface FolderInspectFile {
  path: string;
  name: string;
  rel: string;
  size: number;
  logical_size: number;
  mtime: number;
}

export interface FolderInspectResult {
  path: string;
  phys_total: number;
  logical_total: number;
  file_count: number;
  shown_bytes?: number;
  items: FolderInspectFile[];
}

export interface AppItem {
  id: string;
  name: string;
  version: string;
  publisher: string;
  status_tag: string;
  install_dir: string;
  size: number;
  size_estimated?: boolean;
  last_used: number | null;
  unused60: boolean;
  is_protected: boolean;
  is_orphaned: boolean;
  is_portable: boolean;
}

export interface RemnantRow {
  id: string;
  kind: string;
  scope: string;
  confidence: string;
  size: number;
  size_text: string;
  display_path: string;
  selected: boolean;
}

export interface StartupRow {
  id: string;
  name: string;
  command: string;
  scope: string;
  kind: string;
  enabled: boolean;
  is_protected: boolean;
  impact: string;
}

export interface DiskHealthItem {
  name: string;
  media: string;
  bus: string;
  size: number;
  health: string;
  pct: number | null;
  temp: number | null;
  temp_max: number | null;
  hours: number | null;
  errors: number;
  smart: boolean;
  level: "ok" | "warn" | "bad" | "unknown";
  issues: string[];
}

export interface RamSnapshot {
  total: number;
  used: number;
  free: number;
  pct: number;
}

export interface PowerPlanInfo {
  mode: "balanced" | "high" | "ultimate" | "other";
  name: string;
  guid: string;
  has_backup: boolean;
}

export interface HardwareSnapshot {
  disks: DiskHealthItem[];
  vols: DriveVol[];
  ram: RamSnapshot;
  trim: boolean;
  admin: boolean;
  pc: string;
  user: string;
}

export interface ReqEntry {
  time: string;
  req: string;
  badge: string;
  label: string;
  metric: string;
  tone: "ok" | "info" | "warn" | "shield" | "danger" | "muted";
}

export interface ScreenFitInfo {
  mon_w: number;
  mon_h: number;
  dpi_pct: number;
  profile: "compact" | "standard" | "wide";
  win_w: number;
  win_h: number;
}

export interface AppMeta {
  version: string;
  repo: string;
  admin: boolean;
  md_count: number;
  docker_vhdx: boolean;
  pc: string;
  user: string;
  screen?: ScreenFitInfo;
}

export interface OtaInfo {
  ok: boolean;
  current: string;
  latest?: string;
  tag?: string;
  update_available?: boolean;
  release_url?: string;
  error?: string;
}

export const GROUP_COLORS: Record<string, string> = {
  "File trùng": "#f59e0b",
  "Bản cập nhật & Bộ cài cũ": "#06b6d4",
  "Trình duyệt": "#38bdf8",
  "Zalo PC": "#3b82f6",
  "Hệ thống Windows": "#10b981",
  "Lập trình & AI": "#14b8a6",
  "Build code": "#f97316",
  "Cache lập trình": "#10b981",
  "AI & model": "#06b6d4",
  "Docker / máy ảo": "#38bdf8",
  "Tải về & bộ cài": "#eab308",
  "Video": "#f43f5e",
  "Game": "#ec4899",
  "Hệ thống": "#64748b",
};

export function fmtBytes(b: number): string {
  const n = Math.max(0, Number(b) || 0);
  if (n < 1024) return `${Math.round(n)} B`;
  if (n < 1024 ** 2) return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1024 ** 3) return `${(n / 1024 ** 2).toFixed(1)} MB`;
  if (n < 1024 ** 4) return `${(n / 1024 ** 3).toFixed(2)} GB`;
  return `${(n / 1024 ** 4).toFixed(2)} TB`;
}

export function fmtExactBytes(b: number): string {
  const n = Math.max(0, Math.round(Number(b) || 0));
  return `${n.toLocaleString("en-US")} bytes`;
}

export function fmtNum(n: number): string {
  return Math.round(n).toLocaleString("en-US");
}

export function topLevel(paths: string[]): string[] {
  const sorted = [...new Set(paths)].sort((a, b) => a.length - b.length);
  const out: string[] = [];
  for (const p of sorted) {
    const low = p.toLowerCase();
    if (!out.some((q) => low === q.toLowerCase() || low.startsWith(q.toLowerCase() + "\\"))) out.push(p);
  }
  return out;
}

// --- Quyền riêng tư ---
export interface PrivRow {
  id: string;
  title: string;
  description: string;
  risk: "safe" | "cosmetic" | "moderate";
  needs_admin: boolean;
  applied: boolean | null;
  undoable: boolean;
}

export interface PrivListResult {
  rows: PrivRow[];
  is_admin: boolean;
  supported: boolean;
}

// --- Quản lý Tiến trình & Dịch vụ ---
export interface ProcRow {
  pid: number;
  name: string;
  rss: number;
  threads: number;
  status: string;
  exe: string;
  cpu: number;
  protected: boolean;
  protected_reason: string;
}

export type StartMode = "auto" | "manual" | "disabled" | "boot" | "system" | "unknown";

export interface SvcRow {
  name: string;
  display: string;
  state: string;
  start_mode: StartMode;
  description: string;
  protected: boolean;
  protected_reason: string;
}

export interface SvcHistoryRow {
  name: string;
  previous: string;
  new: string;
  ts: number;
  reverted: boolean;
}

export interface SvcListResult {
  rows: SvcRow[];
  undoable: string[];
  history: SvcHistoryRow[];
  is_admin: boolean;
}

// --- Ravishton Security Center ---
export type Severity = "critical" | "high" | "medium" | "low" | "info";
export type FindingKind = "threat" | "hidden" | "secret" | "sensitive_file" | "defender";

export interface SecFinding {
  id: string;
  kind: FindingKind;
  kind_label: string;
  severity: Severity;
  rule: string;
  title: string;
  path: string;
  line: number | null;
  evidence: string;
  advice: string;
  quarantinable: boolean;
}

export interface SecCounts {
  critical: number;
  high: number;
  medium: number;
  low: number;
  info: number;
}

export interface SecReport {
  version: number;
  finished_at: number;
  duration: number;
  elapsed?: number;
  targets: string[];
  files_scanned: number;
  cancelled: boolean;
  errors: number;
  error_samples: string[];
  counts: SecCounts;
  by_kind: Partial<Record<FindingKind, number>>;
  total: number;
  truncated: boolean;
  findings: SecFinding[];
  defender: { requested: boolean; status: string; message?: string; findings: number };
}

export interface SecOptions {
  targets: string[];
  threats: boolean;
  hidden: boolean;
  secrets: boolean;
  defender: boolean;
}

export interface SecDefaults {
  targets: Record<string, string[]>;
  defender: { available: boolean; message: string };
  is_admin: boolean;
}

export interface QuarantineItem {
  id: string;
  original_path: string;
  stored_as: string;
  sha256: string;
  size: number;
  reason: string;
  rule: string;
  severity: string;
  quarantined_at: number;
  present: boolean;
}

export interface SecOverview {
  last: null | {
    finished_at: number;
    files_scanned: number;
    total: number;
    counts: SecCounts;
    by_kind: Partial<Record<FindingKind, number>>;
    duration: number;
  };
  quarantine_count: number;
  disk: null | { total: number; free: number; used: number; drive: string };
  admin: boolean;
}

type VxEvent =
  | { t: "q_cat"; cat: QuickCat }
  | { t: "q_status"; text: string }
  | { t: "q_prog"; ratio: number; text: string }
  | { t: "d_status"; text: string }
  | { t: "s_status"; text: string }
  | { t: "req"; entry: ReqEntry };

const listeners = new Set<(e: VxEvent) => void>();
(window as unknown as { __vxEmit?: (e: VxEvent) => void }).__vxEmit = (e: VxEvent) => {
  listeners.forEach((fn) => fn(e));
};

export function onVxEvent(fn: (e: VxEvent) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// Dữ liệu minh họa cho chế độ xem trước trình duyệt (?demo=1). Mọi giá trị bí mật đều đã được che.
const DEMO_SEC_FINDINGS: SecFinding[] = [
  { id: "d1", kind: "threat", kind_label: "Nghi ngờ virus", severity: "critical", rule: "disguised_executable", title: "Tệp thực thi Windows giả dạng tài liệu", path: "C:\\Users\\Demo\\Downloads\\Hoa don 2026.pdf", line: null, evidence: "", advice: "Nội dung là chương trình (MZ) nhưng đuôi là tài liệu. Cách ly ngay.", quarantinable: true },
  { id: "d2", kind: "hidden", kind_label: "Tệp ẩn / giả mạo", severity: "high", rule: "double_extension", title: "Đuôi kép nguy hiểm (.exe)", path: "C:\\Users\\Demo\\Downloads\\invoice.pdf.exe", line: null, evidence: "", advice: "Tệp này có thể giả là tài liệu. Đừng mở; đưa vào cách ly.", quarantinable: true },
  { id: "d3", kind: "secret", kind_label: "Khóa bí mật bị lộ", severity: "critical", rule: "github_token", title: "GitHub token", path: "C:\\Projects\\shop\\src\\config.ts", line: 14, evidence: "ghp_••••••••••••ab (40 ký tự)", advice: "Thu hồi token tại github.com/settings/tokens và kiểm tra nhật ký truy cập.", quarantinable: false },
  { id: "d4", kind: "secret", kind_label: "Khóa bí mật bị lộ", severity: "high", rule: "openai_key", title: "OpenAI API key", path: "C:\\Projects\\bot\\app.py", line: 3, evidence: "sk-p••••••••••x9 (51 ký tự)", advice: "Thu hồi khóa tại platform.openai.com và tạo khóa mới.", quarantinable: false },
  { id: "d5", kind: "sensitive_file", kind_label: "Tệp nhạy cảm", severity: "medium", rule: "dotenv_file", title: "Tệp .env có thể chứa bí mật", path: "C:\\Projects\\shop\\.env", line: null, evidence: "", advice: "Không commit .env lên git; thêm vào .gitignore.", quarantinable: false },
  { id: "d6", kind: "hidden", kind_label: "Tệp ẩn / giả mạo", severity: "low", rule: "ads_unknown", title: "Luồng dữ liệu ẩn không rõ nguồn (ADS)", path: "C:\\Users\\Demo\\Downloads\\photo.jpg", line: null, evidence: "", advice: "Thường vô hại, nhưng hãy kiểm tra nếu lạ.", quarantinable: false },
  { id: "d7", kind: "threat", kind_label: "Nghi ngờ virus", severity: "high", rule: "obfuscated_script", title: "Script có mã hóa Base64 và thực thi động", path: "C:\\Users\\Demo\\Downloads\\setup-helper.ps1", line: null, evidence: "", advice: "Kỹ thuật thường gặp trong mã độc. Không chạy; đưa vào cách ly.", quarantinable: true },
  { id: "d8", kind: "threat", kind_label: "Nghi ngờ virus", severity: "medium", rule: "startup_item", title: "Tệp trong thư mục Khởi động tự động", path: "C:\\Users\\Demo\\AppData\\Roaming\\Microsoft\\Windows\\Start Menu\\Programs\\Startup\\updater.lnk", line: null, evidence: "", advice: "Kiểm tra bạn có nhớ đã thêm mục này không.", quarantinable: false },
];

// --- Demo fallback (only used in standalone ?demo=1 browser preview when PyWebView is absent) ---
const DEMO_CATS: QuickCat[] = [
  { id: "delivery_opt", name: "Bộ đệm Windows Update & Delivery Optimization (đo thực chiếm Sparse)", group: "Hệ thống Windows", description: "Khử sạch dung lượng ảo của tệp tải dở Sparse content.bin", def: true, size: 2.2 * 1024 ** 3, logical_size: 2.52 * 1024 ** 3, phantom_bytes: 328 * 1024 ** 2, count: 19, items: 19, shield: 0, done: true, error: "" },
  { id: "browser_cache", name: "Cache trình duyệt & CRX/Dawn (giữ 100% Cookie, mật khẩu, lịch sử)", group: "Trình duyệt", description: "", def: true, size: 486 * 1024 ** 2, logical_size: 486 * 1024 ** 2, phantom_bytes: 0, count: 1840, items: 1840, shield: 10, done: true, error: "" },
  { id: "user_temp", name: "Tệp tạm người dùng (%TEMP%, lọc AI/DB/*.md & > 6 giờ)", group: "Hệ thống Windows", description: "", def: true, size: 128 * 1024 ** 2, logical_size: 128 * 1024 ** 2, phantom_bytes: 0, count: 693, items: 693, shield: 289, done: true, error: "" },
];

const DEMO_APPS: AppItem[] = [
  { id: "demo1", name: "Mullvad VPN", version: "2026.3.0", publisher: "Mullvad VPN AB", status_tag: "TÀN DƯ MỒ CÔI", install_dir: "(Đã mất) C:\\Program Files\\Mullvad VPN", size: 0, size_estimated: false, last_used: Date.now() / 1000 - 94 * 86400, unused60: true, is_protected: false, is_orphaned: true, is_portable: false },
  { id: "demo2", name: "CPU-Z Portable", version: "2.11.0", publisher: "CPUID", status_tag: "PORTABLE", install_dir: "D:\\Tools\\CPU-Z", size: 14 * 1024 ** 2, size_estimated: false, last_used: Date.now() / 1000 - 12 * 86400, unused60: false, is_protected: false, is_orphaned: false, is_portable: true },
];

const DEMO_REMS: RemnantRow[] = [
  { id: "R0", kind: "Shortcut", scope: "4. Lối tắt (.LNK)", confidence: "99% ĐÍCH TRỎ", size: 2048, size_text: "2.0 KB", display_path: "C:\\ProgramData\\Microsoft\\Windows\\Start Menu\\Programs\\Mullvad VPN.lnk", selected: true },
  { id: "R1", kind: "RegKey", scope: "9. Khóa Uninstall", confidence: "99% GỐC", size: 0, size_text: "Registry/OS", display_path: "HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Mullvad VPN", selected: true },
];

const demoApi = {
  app_info: async (): Promise<AppMeta> => ({
    version: "6.2.0",
    repo: "0xdatprofile/ravishton",
    admin: true,
    md_count: 5112,
    docker_vhdx: false,
    pc: "WORKSTATION",
    user: "0xDAT",
    screen: { mon_w: window.screen.width, mon_h: window.screen.height, dpi_pct: Math.round(window.devicePixelRatio * 100), profile: "standard", win_w: window.innerWidth, win_h: window.innerHeight },
  }),
  window_auto_fit: async (): Promise<ScreenFitInfo & { ok: boolean }> => ({
    ok: true,
    mon_w: window.screen.width,
    mon_h: window.screen.height,
    dpi_pct: Math.round(window.devicePixelRatio * 100),
    profile: window.innerWidth >= 1360 ? "wide" : window.innerWidth < 1040 ? "compact" : "standard",
    win_w: window.innerWidth,
    win_h: window.innerHeight,
  }),
  theme: async (v?: string): Promise<string> => v || (document.documentElement.dataset.theme || "dark"),
  logs_recent: async (): Promise<ReqEntry[]> => [],
  logs_clear: async (): Promise<boolean> => true,
  open_path: async (_path: string, _select?: boolean): Promise<void> => {},
  open_url: async (u: string): Promise<void> => { window.open(u, "_blank"); },
  elevate_self: async (): Promise<boolean> => true,
  quick_rules: async (): Promise<QuickCat[]> => DEMO_CATS,
  quick_scan: async (): Promise<boolean> => {
    for (const c of DEMO_CATS) (window as unknown as { __vxEmit?: (e: VxEvent) => void }).__vxEmit?.({ t: "q_cat", cat: c });
    return false;
  },
  quick_items: async (_ruleId: string): Promise<QuickDetailItem[]> => [],
  quick_detail: async (ruleId: string): Promise<QuickCategoryDetail> => ({
    id: ruleId,
    total_size: 0,
    logical_size: 0,
    phantom_bytes: 0,
    total_items: 0,
    total_files: 0,
    shown_size: 0,
    files: [],
    folders: [],
  }),
  quick_clean: async (_ids: string[], _excludedPaths?: string[]): Promise<CleanSummary> => ({ freed_bytes: 0, deleted_files: 0, skipped_files: 0 }),
  quick_cancel: async (): Promise<void> => {},
  disk_drives: async (): Promise<DriveVol[]> => [{ root: "C:\\", total: 470.7 * 1024 ** 3, free: 331.3 * 1024 ** 3, used: 139.4 * 1024 ** 3, sys: true }],
  disk_scan: async (root: string): Promise<DiskScanDone | null> => ({ root, engine: "NTFS $MFT (Physical Clusters)", scanned: 138.4 * 1024 ** 3, file_bytes: 136.9 * 1024 ** 3, logical_scanned: 150.8 * 1024 ** 3, ntfs_meta: 1.5 * 1024 ** 3, used: 139.4 * 1024 ** 3, secs: 8.9, stopped: false, sel: {} }),
  disk_cancel: async (): Promise<void> => {},
  disk_suggestions: async (): Promise<DiskGroup[]> => [],
  disk_dir: async (path: string): Promise<DiskDirNode | null> => ({ path, name: path, total: 0, parent: "", rows: [] }),
  disk_big_files: async (): Promise<DiskRow[]> => [],
  disk_inspect_folder: async (folderPath: string): Promise<FolderInspectResult> => ({ path: folderPath, phys_total: 0, logical_total: 0, file_count: 0, shown_bytes: 0, items: [] }),
  disk_empty_recycle_bin: async (): Promise<{ ok: boolean; freed: number }> => ({ ok: true, freed: 0 }),
  disk_risk: async (_sizeMap: Record<string, number>, _useTrash: boolean): Promise<Record<string, string>> => ({}),
  disk_delete: async (paths: string[], _manual: boolean, useTrash: boolean): Promise<DiskDeleteResult> => ({ done: paths, failed: [], stopped: false, used_trash: useTrash }),
  apps_catalog: async (_hideNoise?: boolean): Promise<AppItem[]> => DEMO_APPS,
  apps_icons: async (_ids: string[]): Promise<Record<string, string>> => ({}),
  apps_pick_file_trace: async (): Promise<{ app: AppItem; icon: string; remnants: RemnantRow[] } | null> => null,
  apps_pick_folder_trace: async (): Promise<{ app: AppItem; icon: string; remnants: RemnantRow[] } | null> => null,
  apps_scan_remnants: async (_appId: string): Promise<RemnantRow[]> => DEMO_REMS,
  apps_uninstall_full: async (_appId: string): Promise<{ ok: boolean; msg: string; remnants: RemnantRow[] }> => ({ ok: true, msg: "", remnants: [] }),
  apps_wipe_remnants: async (_appId: string, _remnantIds: string[]): Promise<{ ok: boolean; freed: number; deleted: number; backup: string }> => ({ ok: true, freed: 0, deleted: 0, backup: "" }),
  ram_live: async (): Promise<RamSnapshot> => ({ total: 63.84 * 1024 ** 3, used: 19.2 * 1024 ** 3, free: 44.64 * 1024 ** 3, pct: 30.1 }),
  lag_power_active: async (): Promise<PowerPlanInfo> => ({ mode: "balanced", name: "Balanced (Cân đối)", guid: "", has_backup: false }),
  lag_ram_trim: async (): Promise<{ ok: boolean; trimmed_procs: number; freed: number; ram: RamSnapshot }> => ({ ok: true, trimmed_procs: 0, freed: 0, ram: { total: 63.84 * 1024 ** 3, used: 19.2 * 1024 ** 3, free: 44.64 * 1024 ** 3, pct: 30.1 } }),
  lag_net_boost: async (): Promise<{ ok: boolean; ping_ms: number | null; msg: string }> => ({ ok: true, ping_ms: 4, msg: "Ping 1.1.1.1: 4ms" }),
  lag_boost_all: async (): Promise<{ ok: boolean; freed_ram: number; ping_ms: number | null; ram: RamSnapshot; msg: string }> => ({ ok: true, freed_ram: 0, ping_ms: 4, ram: { total: 63.84 * 1024 ** 3, used: 19.2 * 1024 ** 3, free: 44.64 * 1024 ** 3, pct: 30.1 }, msg: "Đã tối ưu." }),
  lag_power_plan: async (m: string): Promise<{ ok: boolean; mode: string; msg: string }> => ({ ok: true, mode: m, msg: `Đã kích hoạt ${m}.` }),
  lag_undo: async (): Promise<{ ok: boolean; msg: string }> => ({ ok: true, msg: "Đã khôi phục." }),
  startup_list: async (): Promise<StartupRow[]> => [],
  startup_toggle: async (_itemId: string, _enable: boolean): Promise<{ ok: boolean; msg: string }> => ({ ok: true, msg: "" }),
  startup_restore_all: async (): Promise<{ ok: boolean; restored: number; msg: string }> => ({ ok: true, restored: 0, msg: "" }),
  doctor_network: async (): Promise<{ ok: boolean; online: boolean; details: string[]; msg: string }> => ({ ok: true, online: true, details: [], msg: "Mạng ổn định." }),
  doctor_icon: async (): Promise<{ ok: boolean; msg: string }> => ({ ok: true, msg: "Đã tái tạo Icon Cache." }),
  doctor_wu: async (): Promise<{ ok: boolean; msg: string }> => ({ ok: true, msg: "Đã làm mới Windows Update." }),
  doctor_sfc: async (_fullRepair?: boolean): Promise<{ ok: boolean; msg: string }> => ({ ok: true, msg: "DISM CheckHealth OK." }),
  doctor_restore_point: async (): Promise<{ ok: boolean; msg: string }> => ({ ok: true, msg: "Đã tạo Restore Point." }),
  docker_compact: async (): Promise<{ ok: boolean; saved: number; msg: string }> => ({ ok: true, saved: 0, msg: "Không tìm thấy docker_data.vhdx." }),
  hardware_snapshot: async (): Promise<HardwareSnapshot> => ({ disks: [], vols: [], ram: { total: 0, used: 0, free: 0, pct: 0 }, trim: true, admin: true, pc: "WORKSTATION", user: "User" }),
  ota_check: async (): Promise<OtaInfo> => ({ ok: true, current: "6.2.0", latest: "6.2.0", tag: "v6.2.0", update_available: false, release_url: "https://github.com/0xdatprofile/ravishton/releases/latest" }),
  proc_list: async (): Promise<ProcRow[]> => [
    { pid: 4, name: "System", rss: 0, threads: 180, status: "running", exe: "", cpu: 0, protected: true, protected_reason: "Tiến trình nhân hệ thống" },
    { pid: 812, name: "explorer.exe", rss: 96 * 1024 ** 2, threads: 52, status: "running", exe: "C:\\Windows\\explorer.exe", cpu: 0.4, protected: true, protected_reason: "Thành phần hệ thống thiết yếu" },
    { pid: 3340, name: "chrome.exe", rss: 1.2 * 1024 ** 3, threads: 61, status: "running", exe: "C:\\Program Files\\Google\\Chrome\\chrome.exe", cpu: 3.1, protected: false, protected_reason: "" },
    { pid: 7120, name: "Code.exe", rss: 640 * 1024 ** 2, threads: 38, status: "running", exe: "C:\\Users\\Demo\\AppData\\Local\\Programs\\Microsoft VS Code\\Code.exe", cpu: 1.2, protected: false, protected_reason: "" },
  ],
  proc_end: async (_pid: number, _name: string, _force?: boolean): Promise<{ ok: boolean; msg: string }> => ({ ok: true, msg: "Chế độ xem trước: không kết thúc tiến trình thật." }),
  priv_list: async (): Promise<PrivListResult> => ({
    supported: false,
    is_admin: false,
    rows: [
      { id: "telemetry", title: "Giới hạn dữ liệu chẩn đoán", description: "Đặt mức thu thập dữ liệu chẩn đoán về tối thiểu.", risk: "safe", needs_admin: true, applied: null, undoable: false },
      { id: "advertising_id", title: "Tắt ID quảng cáo", description: "Ngăn ứng dụng dùng mã quảng cáo để cá nhân hóa.", risk: "safe", needs_admin: false, applied: null, undoable: false },
      { id: "copilot", title: "Tắt Copilot trong Windows", description: "Ẩn và vô hiệu hóa trợ lý Copilot tích hợp.", risk: "cosmetic", needs_admin: false, applied: null, undoable: false },
    ],
  }),
  priv_set: async (_id: string, _enable: boolean): Promise<{ ok: boolean; msg: string }> => ({ ok: true, msg: "Chế độ xem trước: không ghi registry thật." }),
  svc_list: async (): Promise<SvcListResult> => ({
    rows: [
      { name: "Spooler", display: "Print Spooler", state: "Running", start_mode: "auto", description: "Quản lý hàng đợi in.", protected: false, protected_reason: "" },
      { name: "RpcSs", display: "Remote Procedure Call (RPC)", state: "Running", start_mode: "auto", description: "Dịch vụ lõi.", protected: true, protected_reason: "Dịch vụ thiết yếu của Windows" },
      { name: "WSearch", display: "Windows Search", state: "Stopped", start_mode: "disabled", description: "Lập chỉ mục tìm kiếm.", protected: false, protected_reason: "" },
    ],
    undoable: [],
    history: [],
    is_admin: false,
  }),
  svc_set_mode: async (_name: string, _mode: string): Promise<{ ok: boolean; msg: string; changed?: boolean }> => ({ ok: true, msg: "Chế độ xem trước: không đổi dịch vụ thật.", changed: false }),
  svc_undo: async (_name: string): Promise<{ ok: boolean; msg: string }> => ({ ok: true, msg: "Chế độ xem trước." }),
  security_defaults: async (): Promise<SecDefaults> => ({
    targets: { downloads: ["C:\\Users\\Demo\\Downloads"], desktop: ["C:\\Users\\Demo\\Desktop"], temp: ["C:\\Users\\Demo\\AppData\\Local\\Temp"], startup: [] },
    defender: { available: false, message: "Chế độ xem trước: không có Microsoft Defender." },
    is_admin: false,
  }),
  security_pick_folder: async (): Promise<string | null> => null,
  security_scan: async (opts: SecOptions): Promise<SecReport> => {
    const findings: SecFinding[] = DEMO_SEC_FINDINGS;
    return {
      version: 1, finished_at: Math.floor(Date.now() / 1000), duration: 1.2, elapsed: 1.2,
      targets: opts.targets, files_scanned: 4812, cancelled: false, errors: 2,
      error_samples: ["Truy cập bị từ chối: C:\\Users\\Demo\\AppData\\Local\\Temp\\locked"],
      counts: { critical: 2, high: 3, medium: 2, low: 1, info: 0 },
      by_kind: { threat: 2, hidden: 2, secret: 2, sensitive_file: 1 },
      total: findings.length, truncated: false, findings,
      defender: { requested: opts.defender, status: opts.defender ? "unavailable" : "not_requested", findings: 0 },
    };
  },
  security_cancel: async (): Promise<boolean> => true,
  security_quarantine: async (ids: string[]): Promise<{ done: { id: string; path: string }[]; failed: { path: string; msg: string }[] }> => ({
    done: DEMO_SEC_FINDINGS.filter((f) => ids.includes(f.id) && f.quarantinable).map((f) => ({ id: f.id, path: f.path })),
    failed: [],
  }),
  security_quarantine_list: async (): Promise<QuarantineItem[]> => [],
  security_restore: async (_id: string): Promise<{ ok: boolean; msg?: string; restored_to?: string }> => ({ ok: true, restored_to: "" }),
  security_delete: async (_id: string): Promise<{ ok: boolean; msg?: string }> => ({ ok: true }),
  security_overview: async (): Promise<SecOverview> => ({
    last: null, quarantine_count: 0, disk: { total: 512 * 1024 ** 3, free: 146 * 1024 ** 3, used: 366 * 1024 ** 3, drive: "C:\\" }, admin: false,
  }),
};

type ApiShape = typeof demoApi;

function getPyApi(): ApiShape | null {
  const w = window as unknown as { pywebview?: { api?: ApiShape } };
  return w.pywebview?.api ?? null;
}

let apiReadyPromise: Promise<boolean> | null = null;

export function waitForApiReady(): Promise<boolean> {
  if (apiReadyPromise) return apiReadyPromise;
  const forceDemo = new URLSearchParams(window.location.search).get("demo") === "1";
  if (forceDemo) {
    apiReadyPromise = Promise.resolve(false);
    return apiReadyPromise;
  }
  if (getPyApi()) {
    apiReadyPromise = Promise.resolve(true);
    return apiReadyPromise;
  }
  apiReadyPromise = new Promise<boolean>((resolve) => {
    let settled = false;
    const finish = (hasReal: boolean) => {
      if (settled) return;
      settled = true;
      window.removeEventListener("pywebviewready", onReady);
      clearInterval(poller);
      clearTimeout(timer);
      resolve(hasReal);
    };
    const onReady = () => {
      if (getPyApi()) finish(true);
    };
    window.addEventListener("pywebviewready", onReady);
    const poller = window.setInterval(() => {
      if (getPyApi()) finish(true);
    }, 25);
    const timer = window.setTimeout(() => {
      finish(Boolean(getPyApi()));
    }, 3000);
  });
  return apiReadyPromise;
}

export const api: ApiShape = new Proxy(demoApi, {
  get(target, prop: keyof ApiShape) {
    if (prop === ("then" as unknown as keyof ApiShape)) return undefined;
    return async (...args: unknown[]) => {
      if (!getPyApi()) await waitForApiReady();
      const real = getPyApi();
      if (real && typeof real[prop] === "function") {
        return await (real[prop] as (...a: unknown[]) => unknown)(...args);
      }
      return await (target[prop] as (...a: unknown[]) => unknown)(...args);
    };
  },
});
