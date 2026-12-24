"""Quản lý tiến trình: liệt kê, kết thúc có kiểm soát. Không bao giờ kết thúc tiến trình hệ thống.

Chống nhầm lẫn PID: trước khi kết thúc, đối chiếu lại tên tiến trình với tên người dùng đã thấy.
Windows tái sử dụng PID, nên không kiểm tra lại có thể kết thúc nhầm tiến trình khác.
"""

from __future__ import annotations

import os
from typing import Iterable, List, Optional, Tuple

try:
    import psutil  # type: ignore
except ImportError:  # pragma: no cover - môi trường không có psutil
    psutil = None  # type: ignore

# Tiến trình thiết yếu: kết thúc sẽ làm sập Windows hoặc mất giao diện.
CRITICAL_PROCESSES = {
    "system", "system idle process", "registry", "memory compression", "memcompression",
    "smss.exe", "csrss.exe", "wininit.exe", "winlogon.exe", "services.exe", "lsass.exe",
    "lsaiso.exe", "fontdrvhost.exe", "dwm.exe", "sihost.exe", "explorer.exe",
    "svchost.exe", "taskhostw.exe", "ctfmon.exe", "shellexperiencehost.exe",
    "startmenuexperiencehost.exe", "searchhost.exe", "runtimebroker.exe", "audiodg.exe",
    "securityhealthservice.exe", "msmpeng.exe", "nissrv.exe",
}
SELF_NAMES = {"ravishton.exe"}


def classify(name: str, pid: int, own_pid: Optional[int] = None) -> Tuple[bool, str]:
    """Trả về (được_bảo_vệ, lý_do)."""
    low = (name or "").lower()
    if pid in (0, 4):
        return True, "Tiến trình nhân hệ thống"
    if own_pid is not None and pid == own_pid:
        return True, "Chính Ravishton"
    if low in SELF_NAMES:
        return True, "Chính Ravishton"
    if low in CRITICAL_PROCESSES:
        return True, "Thành phần hệ thống thiết yếu"
    return False, ""


def _cpu_prime(procs: Iterable) -> None:
    for p in procs:
        try:
            p.cpu_percent(None)
        except Exception:
            pass


def list_processes(limit: int = 300) -> List[dict]:
    """Danh sách tiến trình sắp theo RAM giảm dần. Trả [] nếu không có psutil."""
    if psutil is None:
        return []
    own = os.getpid()
    procs = list(psutil.process_iter(["pid", "name", "memory_info", "status", "num_threads", "exe"]))
    _cpu_prime(procs)
    rows = []
    for p in procs:
        try:
            info = p.info
            name = info.get("name") or ""
            pid = int(info["pid"])
            protected, reason = classify(name, pid, own)
            rss = (info.get("memory_info").rss if info.get("memory_info") else 0)
            rows.append({
                "pid": pid,
                "name": name,
                "rss": int(rss),
                "threads": int(info.get("num_threads") or 0),
                "status": info.get("status") or "",
                "exe": info.get("exe") or "",
                "protected": protected,
                "protected_reason": reason,
            })
        except (psutil.NoSuchProcess, psutil.AccessDenied, psutil.ZombieProcess):
            continue
    # CPU đo bằng khoảng lấy mẫu ngắn sau khi đã "mồi"
    for row, p in zip(rows, procs):
        try:
            row["cpu"] = round(p.cpu_percent(None), 1)
        except Exception:
            row["cpu"] = 0.0
    rows.sort(key=lambda r: r["rss"], reverse=True)
    return rows[:limit]


def end_process(pid: int, expected_name: str, *, force: bool = False, own_pid: Optional[int] = None) -> dict:
    """Kết thúc một tiến trình có kiểm soát. Từ chối nếu được bảo vệ hoặc tên không khớp (PID đã đổi)."""
    if psutil is None:
        return {"ok": False, "msg": "Thiếu thư viện psutil."}
    own = own_pid if own_pid is not None else os.getpid()
    protected, reason = classify(expected_name, pid, own)
    if protected:
        return {"ok": False, "msg": f"Từ chối: {reason}."}
    try:
        p = psutil.Process(pid)
    except psutil.NoSuchProcess:
        return {"ok": False, "msg": "Tiến trình đã kết thúc."}
    except psutil.AccessDenied:
        return {"ok": False, "msg": "Không đủ quyền. Hãy chạy Ravishton với quyền Administrator."}
    if p.name().lower() != (expected_name or "").lower():
        return {"ok": False, "msg": "PID đã được tiến trình khác sử dụng. Hủy thao tác để an toàn."}
    try:
        p.terminate()
        try:
            p.wait(timeout=3)
        except psutil.TimeoutExpired:
            if not force:
                return {"ok": False, "msg": "Tiến trình chưa thoát. Chọn 'Buộc dừng' nếu chắc chắn."}
            p.kill()
            p.wait(timeout=3)
        return {"ok": True, "msg": f"Đã kết thúc {expected_name} (PID {pid})."}
    except psutil.AccessDenied:
        return {"ok": False, "msg": "Không đủ quyền để kết thúc tiến trình này."}
    except psutil.NoSuchProcess:
        return {"ok": True, "msg": "Tiến trình đã thoát."}
