"""Kiểm tra chữ ký Authenticode (chỉ Windows).

Dùng để HẠ MỨC cảnh báo heuristic, không bao giờ để bỏ qua tệp. Lưu ý: "Valid" chỉ có nghĩa là chữ ký
toán học khớp và chứng chỉ chưa bị thu hồi trong phạm vi kiểm tra; mã độc có thể mang chữ ký hợp lệ
nếu kẻ tấn công lấy được chứng chỉ. Vì vậy mức độ chỉ hạ một bậc và tệp vẫn hiện trong kết quả.
"""

from __future__ import annotations

import os
import subprocess
import threading
from typing import Dict, Tuple

# Chỉ các định dạng có thể ký Authenticode; .bat không ký được nên không bao giờ được hạ mức.
SIGNABLE_EXTS = {".exe", ".dll", ".msi", ".ps1", ".sys", ".cab"}

_cache: Dict[Tuple[str, int, int], bool] = {}
_cache_lock = threading.Lock()
_CREATE_NO_WINDOW = getattr(subprocess, "CREATE_NO_WINDOW", 0)


def has_valid_authenticode(path: str) -> bool:
    if os.name != "nt":
        return False
    if os.path.splitext(path)[1].lower() not in SIGNABLE_EXTS:
        return False
    try:
        st = os.stat(path)
    except OSError:
        return False
    key = (os.path.normcase(os.path.abspath(path)), st.st_size, st.st_mtime_ns)
    with _cache_lock:
        if key in _cache:
            return _cache[key]

    # Đường dẫn đi qua biến môi trường, không ghép vào chuỗi lệnh (tránh tiêm lệnh qua tên tệp).
    env = {**os.environ, "RAV_SIG_PATH": path}
    cmd = [
        "powershell", "-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-Command",
        "(Get-AuthenticodeSignature -LiteralPath $env:RAV_SIG_PATH).Status",
    ]
    try:
        out = subprocess.run(
            cmd, env=env, capture_output=True, text=True, timeout=15,
            creationflags=_CREATE_NO_WINDOW, check=False,
        )
        valid = out.stdout.strip() == "Valid"
    except (OSError, subprocess.SubprocessError):
        valid = False

    with _cache_lock:
        _cache[key] = valid
    return valid
