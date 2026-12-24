"""Bộ điều phối quét: một lần duyệt cây thư mục, chạy đồng thời các module, gom kết quả thành báo cáo."""

from __future__ import annotations

import os
import time
from dataclasses import dataclass, field
from typing import Callable, Dict, List, Optional

from .allowlist import Allowlist
from .defender import defender_status, scan_with_defender
from .findings import Finding, severity_rank
from .fsutil import BINARY_EXTS, DEFAULT_SKIP_DIRS, EXEC_EXTS, walk_files
from .hidden_scan import inspect_entry
from .secrets_scan import scan_secrets_in_file, sensitive_file_finding
from .signature import has_valid_authenticode
from .threat_scan import inspect_threat

REPORT_VERSION = 1
MAX_FINDINGS_RETURNED = 2000
_ONE_LEVEL_LOWER = {"high": "medium", "medium": "low"}


@dataclass
class ScanOptions:
    targets: List[str]
    threats: bool = True
    hidden: bool = True
    secrets: bool = True
    defender: bool = False
    max_files: int = 300_000
    max_depth: int = 12
    allowlist: Optional[Allowlist] = None
    # Thư mục của chính Ravishton (cài đặt + dữ liệu): không tự báo động về file của mình.
    self_dirs: List[str] = field(default_factory=list)


def _under(path: str, roots: List[str]) -> bool:
    p = os.path.normcase(os.path.abspath(path))
    for r in roots:
        rr = os.path.normcase(os.path.abspath(r))
        try:
            if os.path.commonpath([p, rr]) == rr:
                return True
        except ValueError:
            continue
    return False


def _post_filter(findings: List[Finding], opts: "ScanOptions") -> List[Finding]:
    """Áp dụng ba quy tắc sau khi gom kết quả: loại file của chính app, bỏ qua theo allowlist, hạ mức theo chữ ký.

    Allowlist và hạ mức chỉ áp dụng cho nhóm heuristic (kind="threat"); các nhóm khác luôn được giữ lại.
    """
    out: List[Finding] = []
    for f in findings:
        if f.kind == "threat":
            if _under(f.path, opts.self_dirs):
                continue
            if opts.allowlist is not None and opts.allowlist.contains_file(f.path):
                continue
            if f.severity in _ONE_LEVEL_LOWER and has_valid_authenticode(f.path):
                f.severity = _ONE_LEVEL_LOWER[f.severity]
                f.extra["signed"] = True
                f.advice += " Tệp có chữ ký Authenticode hợp lệ nên mức độ đã được hạ một bậc; vẫn nên kiểm tra nguồn."
        out.append(f)
    return out


@dataclass
class _Stats:
    files: int = 0
    dirs: int = 0
    skipped_binary: int = 0
    errors: int = 0
    error_samples: List[str] = field(default_factory=list)

    def error(self, where: str, exc: Exception) -> None:
        self.errors += 1
        if len(self.error_samples) < 8:
            self.error_samples.append(f"{where}: {exc}")


def default_targets() -> Dict[str, List[str]]:
    """Các vị trí nhạy cảm nhất trên Windows, đề xuất sẵn cho người dùng chọn."""
    home = os.path.expanduser("~")
    local = os.environ.get("LOCALAPPDATA", os.path.join(home, "AppData", "Local"))
    roaming = os.environ.get("APPDATA", os.path.join(home, "AppData", "Roaming"))
    prog = os.environ.get("PROGRAMDATA", r"C:\ProgramData")
    return {
        "downloads": [os.path.join(home, "Downloads")],
        "desktop": [os.path.join(home, "Desktop")],
        "temp": [os.environ.get("TEMP", os.path.join(local, "Temp"))],
        "startup": [
            os.path.join(roaming, "Microsoft", "Windows", "Start Menu", "Programs", "Startup"),
            os.path.join(prog, "Microsoft", "Windows", "Start Menu", "Programs", "StartUp"),
        ],
    }


def _severity_counts(findings: List[Finding]) -> Dict[str, int]:
    counts = {s: 0 for s in ("critical", "high", "medium", "low", "info")}
    for f in findings:
        counts[f.severity] = counts.get(f.severity, 0) + 1
    return counts


class ScanEngine:
    def __init__(
        self,
        *,
        progress: Optional[Callable[[str, int], None]] = None,
        cancelled: Optional[Callable[[], bool]] = None,
        log: Optional[Callable[[str], None]] = None,
    ):
        self._progress = progress or (lambda _p, _n: None)
        self._cancelled = cancelled or (lambda: False)
        self._log = log or (lambda _m: None)

    def run(self, opts: ScanOptions) -> dict:
        t0 = time.perf_counter()
        stats = _Stats()
        findings: List[Finding] = []
        seen: set = set()
        valid_targets = [t for t in opts.targets if t and os.path.isdir(t)]
        missing = [t for t in opts.targets if t and not os.path.isdir(t)]
        if missing:
            stats.errors += len(missing)
            stats.error_samples.append("Không tồn tại: " + ", ".join(missing[:4]))

        def add(items: List[Finding], st=None) -> None:
            for f in items:
                if st is not None:
                    # Ghi lại kích thước/mtime lúc quét để bước cách ly so lại: tệp đổi giữa chừng sẽ bị từ chối.
                    f.extra.setdefault("size", st.st_size)
                    f.extra.setdefault("mtime_ns", st.st_mtime_ns)
                key = (f.kind, f.rule, f.path, f.line or 0, f.evidence)
                if key not in seen:
                    seen.add(key)
                    findings.append(f)

        cancelled = False
        for root in valid_targets:
            self._log(f"Bắt đầu quét: {root}")
            for path, st in walk_files(root, max_depth=opts.max_depth, skip_dirs=DEFAULT_SKIP_DIRS,
                                       on_error=stats.error):
                if self._cancelled():
                    cancelled = True
                    break
                if stats.files >= opts.max_files:
                    break
                stats.files += 1
                if stats.files % 200 == 0:
                    self._progress(path, stats.files)
                ext = os.path.splitext(path)[1].lower()
                try:
                    if opts.hidden:
                        add(inspect_entry(path, st), st)
                    if opts.threats:
                        add(inspect_threat(path, st.st_size, ext=ext), st)
                    sf = sensitive_file_finding(path) if opts.secrets else None
                    if sf:
                        add([sf], st)
                    if opts.secrets and ext not in BINARY_EXTS and ext not in EXEC_EXTS:
                        add(scan_secrets_in_file(path, st.st_size), st)
                except OSError as exc:
                    stats.error(path, exc)
                except Exception as exc:  # một tệp lỗi không được làm hỏng cả lần quét, nhưng vẫn được ghi nhận
                    stats.error(path, exc)
            if cancelled:
                break

        defender_info = {"requested": opts.defender, "status": "not_requested", "findings": 0}
        if opts.defender and not cancelled:
            ok, msg = defender_status()
            defender_info["status"] = "available" if ok else "unavailable"
            defender_info["message"] = msg
            if ok:
                for root in valid_targets:
                    st_name, dfind = scan_with_defender(root, cancelled=self._cancelled)
                    defender_info.setdefault("results", []).append({"path": root, "status": st_name})
                    defender_info["findings"] += len(dfind)
                    add(dfind)

        findings = _post_filter(findings, opts)
        findings.sort(key=lambda f: (-severity_rank(f.severity), f.kind, f.path, f.line or 0))
        total = len(findings)
        by_kind: Dict[str, int] = {}
        for f in findings:
            by_kind[f.kind] = by_kind.get(f.kind, 0) + 1

        return {
            "version": REPORT_VERSION,
            "finished_at": int(time.time()),
            "duration": round(time.perf_counter() - t0, 2),
            "targets": valid_targets,
            "files_scanned": stats.files,
            "cancelled": cancelled,
            "errors": stats.errors,
            "error_samples": stats.error_samples,
            "counts": _severity_counts(findings),
            "by_kind": by_kind,
            "total": total,
            "truncated": total > MAX_FINDINGS_RETURNED,
            "findings": [f.to_dict() for f in findings[:MAX_FINDINGS_RETURNED]],
            "defender": defender_info,
        }
