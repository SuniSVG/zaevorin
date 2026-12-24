"""Quản lý dịch vụ Windows: xem trạng thái, đổi kiểu khởi động, hoàn tác từng thay đổi.

Mọi thay đổi được ghi vào nhật ký (trạng thái trước/sau). Dịch vụ thiết yếu bị khóa, không thể tắt.
Lệnh được truyền dưới dạng danh sách tham số (không qua shell), tên dịch vụ được kiểm tra regex.
"""

from __future__ import annotations

import json
import os
import re
import subprocess
import time
from typing import Callable, List, Optional

IS_WIN = os.name == "nt"
NO_WINDOW = {"creationflags": getattr(subprocess, "CREATE_NO_WINDOW", 0x08000000)} if IS_WIN else {}

SERVICE_NAME_RE = re.compile(r"^[A-Za-z0-9_\-\.]{1,256}$")

# Chế độ khởi động hợp lệ -> cú pháp của sc.exe
START_MODES = {"auto": "auto", "manual": "demand", "disabled": "disabled"}
# Cú pháp Win32_Service.StartMode -> khóa chuẩn
CIM_START_MODE = {"Auto": "auto", "Manual": "manual", "Disabled": "disabled", "Boot": "boot", "System": "system"}

# Dịch vụ thiết yếu: đổi kiểu khởi động có thể làm mất mạng, đăng nhập, bảo mật hoặc khiến Windows không khởi động.
CRITICAL_SERVICES = {
    "rpcss", "dcomlaunch", "lsm", "samss", "eventlog", "bfe", "mpssvc", "windefend", "winmgmt",
    "plugplay", "power", "profsvc", "usermanager", "nsi", "cryptsvc", "trustedinstaller",
    "lanmanserver", "lanmanworkstation", "dhcp", "dnscache", "wdiservicehost", "schedule",
    "themes", "audiosrv", "displayenhancementservice", "appinfo", "brokerinfrastructure",
    "coremessagingregistrar", "staterepository", "gpsvc", "wuauserv", "seclogon",
}


class ServiceError(Exception):
    pass


def parse_services_json(text: str) -> List[dict]:
    """Đọc đầu ra JSON của PowerShell (Get-CimInstance Win32_Service). Chịu được một đối tượng hoặc danh sách."""
    text = (text or "").strip()
    if not text:
        return []
    data = json.loads(text)
    if isinstance(data, dict):
        data = [data]
    rows = []
    for d in data:
        name = str(d.get("Name") or "")
        if not SERVICE_NAME_RE.match(name):
            continue
        mode_raw = str(d.get("StartMode") or "")
        mode = CIM_START_MODE.get(mode_raw, mode_raw.lower() or "unknown")
        critical = name.lower() in CRITICAL_SERVICES
        rows.append({
            "name": name,
            "display": str(d.get("DisplayName") or name),
            "state": str(d.get("State") or ""),
            "start_mode": mode,
            "description": str(d.get("Description") or "")[:300],
            "protected": critical,
            "protected_reason": "Dịch vụ thiết yếu của Windows" if critical else "",
        })
    rows.sort(key=lambda r: (r["state"] != "Running", r["display"].lower()))
    return rows


def validate_change(name: str, mode: str) -> Optional[str]:
    """Trả về thông báo lỗi nếu thay đổi không hợp lệ, None nếu hợp lệ."""
    if not SERVICE_NAME_RE.match(name or ""):
        return "Tên dịch vụ không hợp lệ."
    if mode not in START_MODES:
        return "Chế độ khởi động không hợp lệ (chỉ auto, manual, disabled)."
    if name.lower() in CRITICAL_SERVICES and mode == "disabled":
        return "Không được tắt dịch vụ thiết yếu của Windows."
    if name.lower() in CRITICAL_SERVICES:
        return "Dịch vụ thiết yếu của Windows được khóa, không thay đổi từ Ravishton."
    return None


class ServiceHistory:
    """Nhật ký thay đổi (JSON) để hoàn tác. Mỗi bản ghi lưu trạng thái trước khi đổi."""

    def __init__(self, path: str):
        self.path = path

    def _load(self) -> List[dict]:
        if not os.path.isfile(self.path):
            return []
        try:
            with open(self.path, "r", encoding="utf-8") as fh:
                data = json.load(fh)
            return data if isinstance(data, list) else []
        except (OSError, ValueError):
            return []

    def _save(self, items: List[dict]) -> None:
        os.makedirs(os.path.dirname(self.path), exist_ok=True)
        tmp = self.path + ".tmp"
        with open(tmp, "w", encoding="utf-8") as fh:
            json.dump(items, fh, ensure_ascii=False, indent=2)
        os.replace(tmp, self.path)

    def record(self, name: str, previous: str, new: str) -> None:
        items = self._load()
        items.append({"name": name, "previous": previous, "new": new, "ts": int(time.time()), "reverted": False})
        self._save(items)

    def active(self) -> List[dict]:
        """Với mỗi dịch vụ, bản ghi mới nhất chưa hoàn tác."""
        latest = {}
        for i, rec in enumerate(self._load()):
            latest[rec["name"]] = (i, rec)
        return [rec for _, rec in sorted(latest.values(), key=lambda t: t[0]) if not rec.get("reverted")]

    def mark_reverted(self, name: str) -> None:
        items = self._load()
        for rec in items:
            if rec["name"] == name and not rec.get("reverted"):
                rec["reverted"] = True
        self._save(items)

    def all(self) -> List[dict]:
        return list(reversed(self._load()))[:200]


Runner = Callable[[List[str]], subprocess.CompletedProcess]


def _default_runner(args: List[str]) -> subprocess.CompletedProcess:
    return subprocess.run(args, capture_output=True, timeout=30, **NO_WINDOW)


def list_services(runner: Runner = None) -> List[dict]:
    if not IS_WIN:
        return []
    run = runner or _default_runner
    ps = ("Get-CimInstance Win32_Service | Select-Object Name,DisplayName,State,StartMode,Description "
          "| ConvertTo-Json -Compress")
    proc = run(["powershell", "-NoProfile", "-Command", ps])
    return parse_services_json(proc.stdout.decode("utf-8", "replace"))


def current_start_mode(name: str, rows: List[dict]) -> Optional[str]:
    for r in rows:
        if r["name"].lower() == name.lower():
            return r["start_mode"]
    return None


def set_start_mode(name: str, mode: str, history: ServiceHistory, *, runner: Runner = None,
                   rows: Optional[List[dict]] = None) -> dict:
    err = validate_change(name, mode)
    if err:
        return {"ok": False, "msg": err}
    run = runner or _default_runner
    rows = rows if rows is not None else list_services(run)
    previous = current_start_mode(name, rows)
    if previous is None:
        return {"ok": False, "msg": "Không tìm thấy dịch vụ này trên máy."}
    if previous == mode:
        return {"ok": True, "msg": "Dịch vụ đã ở chế độ này.", "changed": False}
    proc = run(["sc.exe", "config", name, "start=", START_MODES[mode]])
    if proc.returncode != 0:
        out = (proc.stdout or proc.stderr or b"").decode("utf-8", "replace").strip()
        hint = " Cần quyền Administrator." if "5" in out or "Access" in out else ""
        return {"ok": False, "msg": f"sc.exe lỗi (mã {proc.returncode}).{hint}"}
    history.record(name, previous, mode)
    return {"ok": True, "msg": f"{name}: {previous} → {mode}", "changed": True}


def undo_last(name: str, history: ServiceHistory, *, runner: Runner = None) -> dict:
    run = runner or _default_runner
    active = [r for r in history.active() if r["name"].lower() == name.lower()]
    if not active:
        return {"ok": False, "msg": "Không có thay đổi nào để hoàn tác cho dịch vụ này."}
    rec = active[-1]
    proc = run(["sc.exe", "config", rec["name"], "start=", START_MODES.get(rec["previous"], "demand")])
    if proc.returncode != 0:
        return {"ok": False, "msg": f"Không hoàn tác được (mã {proc.returncode})."}
    history.mark_reverted(rec["name"])
    return {"ok": True, "msg": f"Đã khôi phục {rec['name']} về {rec['previous']}."}
