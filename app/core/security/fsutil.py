"""Tiện ích hệ thống tệp: đọc đầu tệp, entropy, quét thư mục an toàn, thuộc tính ẩn, ADS."""

from __future__ import annotations

import ctypes
import math
import os
import sys
from typing import Callable, Iterator, Optional, Set, Tuple

IS_WIN = sys.platform == "win32"

FILE_ATTRIBUTE_HIDDEN = 0x2
FILE_ATTRIBUTE_SYSTEM = 0x4
FILE_ATTRIBUTE_REPARSE_POINT = 0x400

# Không bao giờ đi sâu vào các thư mục này: rất lớn, không phải nơi người dùng lưu tài liệu,
# và quét chúng chỉ tạo nhiễu cảnh báo.
DEFAULT_SKIP_DIRS: Set[str] = {
    "node_modules", ".git", "__pycache__", ".venv", "venv", "dist", "build", ".next",
    "target", ".gradle", ".cache", "site-packages", ".tox", ".mypy_cache", ".pytest_cache",
}

EXEC_EXTS: Set[str] = {
    ".exe", ".dll", ".scr", ".com", ".pif", ".bat", ".cmd", ".ps1", ".vbs", ".vbe", ".js",
    ".jse", ".wsf", ".wsh", ".hta", ".msi", ".lnk", ".cpl", ".jar", ".reg",
}
SCRIPT_EXTS: Set[str] = {".bat", ".cmd", ".ps1", ".vbs", ".vbe", ".js", ".jse", ".wsf", ".wsh", ".hta"}
MACRO_EXTS: Set[str] = {".docm", ".xlsm", ".pptm", ".dotm", ".xltm"}
MEDIA_DOC_EXTS: Set[str] = {
    ".pdf", ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx", ".txt", ".jpg", ".jpeg",
    ".png", ".gif", ".bmp", ".mp3", ".mp4", ".avi", ".mov", ".rtf", ".csv",
}
# Các đuôi thường gặp trong đường ghép kép (ví dụ invoice.pdf.exe)
COMMON_DOC_EXTS: Set[str] = MEDIA_DOC_EXTS | {".zip", ".rar", ".7z", ".html", ".htm", ".xml", ".json"}
BINARY_EXTS: Set[str] = {
    ".png", ".jpg", ".jpeg", ".gif", ".bmp", ".webp", ".ico", ".mp3", ".mp4", ".avi", ".mov",
    ".zip", ".rar", ".7z", ".gz", ".tar", ".pdf", ".docx", ".xlsx", ".pptx", ".woff", ".woff2",
    ".ttf", ".otf", ".exe", ".dll", ".so", ".dylib", ".bin", ".iso", ".vhdx", ".db", ".sqlite",
    ".pyc", ".class", ".jar", ".wasm", ".pdb", ".obj", ".o", ".a", ".lib",
}


def read_head(path: str, n: int = 4096) -> bytes:
    with open(path, "rb") as fh:
        return fh.read(n)


def is_binary_sample(sample: bytes) -> bool:
    return b"\x00" in sample


def shannon_entropy(data: bytes) -> float:
    """Entropy Shannon (0–8). Mã đóng gói/mã hóa thường có entropy rất cao (> 7.2)."""
    if not data:
        return 0.0
    counts = [0] * 256
    for b in data:
        counts[b] += 1
    n = len(data)
    ent = 0.0
    for c in counts:
        if c:
            p = c / n
            ent -= p * math.log2(p)
    return ent


def file_attributes(path: str, st: Optional[os.stat_result] = None) -> int:
    st = st or os.stat(path, follow_symlinks=False)
    return int(getattr(st, "st_file_attributes", 0) or 0)


def is_hidden_attr(attrs: int) -> bool:
    return bool(attrs & FILE_ATTRIBUTE_HIDDEN)


def path_key(path: str) -> str:
    return os.path.normcase(os.path.abspath(path)).replace("/", "\\") if IS_WIN else os.path.abspath(path)


def location_flags(path: str) -> Set[str]:
    """Phân loại vị trí đáng ngờ để chấm điểm heuristic."""
    p = path.lower().replace("/", "\\")
    flags: Set[str] = set()
    if "\\temp\\" in p or p.endswith("\\temp") or "\\appdata\\local\\temp" in p:
        flags.add("temp")
    if "\\start menu\\programs\\startup" in p:
        flags.add("startup")
    if "\\users\\public\\" in p:
        flags.add("public")
    if "\\downloads\\" in p or p.endswith("\\downloads"):
        flags.add("downloads")
    if "\\appdata\\roaming\\" in p:
        flags.add("roaming")
    if "\\desktop\\" in p or p.endswith("\\desktop"):
        flags.add("desktop")
    if "\\recycle" in p or "\\$recycle.bin" in p:
        flags.add("recycle")
    return flags


def walk_files(
    root: str,
    *,
    max_depth: int = 12,
    skip_dirs: Set[str] = DEFAULT_SKIP_DIRS,
    on_error: Optional[Callable[[str, Exception], None]] = None,
) -> Iterator[Tuple[str, os.stat_result]]:
    """Duyệt tệp đệ quy an toàn: không theo liên kết/junction (tránh vòng lặp và thoát khỏi phạm vi)."""
    stack = [(root, 0)]
    while stack:
        current, depth = stack.pop()
        try:
            with os.scandir(current) as it:
                entries = list(it)
        except OSError as exc:
            if on_error:
                on_error(current, exc)
            continue
        for entry in entries:
            try:
                if entry.is_symlink():
                    continue
                st = entry.stat(follow_symlinks=False)
                if IS_WIN and (getattr(st, "st_file_attributes", 0) & FILE_ATTRIBUTE_REPARSE_POINT):
                    continue
                if entry.is_dir(follow_symlinks=False):
                    if depth < max_depth and entry.name.lower() not in {s.lower() for s in skip_dirs}:
                        stack.append((entry.path, depth + 1))
                elif entry.is_file(follow_symlinks=False):
                    yield entry.path, st
            except OSError as exc:
                if on_error:
                    on_error(entry.path, exc)


def list_alternate_streams(path: str) -> list:
    """Liệt kê Alternate Data Streams (NTFS) của tệp: [(tên_luồng, kích_thước)].

    Trả về danh sách rỗng trên hệ điều hành khác hoặc khi API không khả dụng.
    Mã kẻ tấn công thường giấu tệp thực thi trong ADS để tránh bị phát hiện.
    """
    if not IS_WIN:
        return []
    try:
        class WIN32_FIND_STREAM_DATA(ctypes.Structure):
            _fields_ = [("StreamSize", ctypes.c_longlong), ("cStreamName", ctypes.c_wchar * 296)]

        k32 = ctypes.WinDLL("kernel32", use_last_error=True)
        k32.FindFirstStreamW.argtypes = [ctypes.c_wchar_p, ctypes.c_int, ctypes.c_void_p, ctypes.c_uint32]
        k32.FindFirstStreamW.restype = ctypes.c_void_p
        k32.FindNextStreamW.argtypes = [ctypes.c_void_p, ctypes.c_void_p]
        k32.FindNextStreamW.restype = ctypes.c_int
        k32.FindClose.argtypes = [ctypes.c_void_p]

        data = WIN32_FIND_STREAM_DATA()
        handle = k32.FindFirstStreamW(os.path.abspath(path), 0, ctypes.byref(data), 0)
        invalid = ctypes.c_void_p(-1).value
        if handle is None or handle == invalid:
            return []
        out = []
        try:
            while True:
                out.append((data.cStreamName, int(data.StreamSize)))
                if not k32.FindNextStreamW(handle, ctypes.byref(data)):
                    break
        finally:
            k32.FindClose(handle)
        return out
    except Exception:
        return []


def read_ads(path: str, stream_name: str, n: int = 4) -> bytes:
    with open(path + stream_name, "rb") as fh:
        return fh.read(n)
