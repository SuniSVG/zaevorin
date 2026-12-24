"""Tích hợp Microsoft Defender (MpCmdRun.exe) — bộ quét virus thật của Windows.

Ravishton không tự mang cơ sở dữ liệu mã độc. Khi Defender khả dụng, chúng tôi gọi nó để quét
tệp/thư mục và đọc kết quả. Nếu không có, trả trạng thái rõ ràng thay vì báo "sạch".
"""

from __future__ import annotations

import glob
import os
import subprocess
from typing import Callable, List, Optional, Tuple

from .findings import Finding

NO_WINDOW = {"creationflags": getattr(subprocess, "CREATE_NO_WINDOW", 0x08000000)}


def find_mpcmdrun() -> Optional[str]:
    """Tìm MpCmdRun.exe. Defender đặt bản thật trong thư mục Platform có số phiên bản."""
    prog_data = os.environ.get("PROGRAMDATA", r"C:\ProgramData")
    candidates = glob.glob(os.path.join(prog_data, "Microsoft", "Windows Defender", "Platform", "*", "MpCmdRun.exe"))
    prog_files = os.environ.get("ProgramFiles", r"C:\Program Files")
    candidates.append(os.path.join(prog_files, "Windows Defender", "MpCmdRun.exe"))
    candidates = [c for c in candidates if os.path.isfile(c)]
    if not candidates:
        return None
    return sorted(candidates)[-1]  # phiên bản mới nhất theo thứ tự chuỗi


def defender_status() -> Tuple[bool, str]:
    exe = find_mpcmdrun()
    if not exe:
        return False, "Không tìm thấy Microsoft Defender (MpCmdRun.exe). Chỉ dùng heuristic."
    return True, f"Microsoft Defender sẵn sàng: {exe}"


def scan_with_defender(
    path: str,
    *,
    timeout: int = 900,
    cancelled: Optional[Callable[[], bool]] = None,
) -> Tuple[str, List[Finding]]:
    """Quét một tệp hoặc thư mục. Trả về (trạng thái, phát hiện).

    Mã thoát MpCmdRun: 0 = không có mối đe dọa, 2 = phát hiện mối đe dọa, khác = lỗi.
    Defender tự xử lý (cách ly/xóa) theo cài đặt của nó; Ravishton chỉ báo cáo.
    """
    exe = find_mpcmdrun()
    if not exe:
        return "unavailable", []
    if cancelled and cancelled():
        return "cancelled", []
    try:
        proc = subprocess.run(
            [exe, "-Scan", "-ScanType", "3", "-File", path],
            capture_output=True, timeout=timeout, **NO_WINDOW,
        )
    except subprocess.TimeoutExpired:
        return "timeout", []
    except OSError as exc:
        return f"error: {exc}", []

    out = proc.stdout.decode("utf-8", "replace") + proc.stderr.decode("utf-8", "replace")
    if proc.returncode == 0:
        return "clean", []
    if proc.returncode == 2:
        findings: List[Finding] = []
        names = [ln.strip() for ln in out.splitlines() if "threat" in ln.lower() and ":" in ln]
        detail = names[0][:240] if names else "Defender báo có mối đe dọa"
        findings.append(Finding(
            kind="defender", severity="critical", rule="defender_detection",
            title="Microsoft Defender phát hiện mối đe dọa", path=path,
            advice="Defender đã xử lý theo cài đặt của nó. Mở Windows Security để xem chi tiết và xác nhận.",
            evidence=detail,
        ))
        return "threat", findings
    return f"error_code_{proc.returncode}", []
