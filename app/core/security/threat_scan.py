"""Phát hiện virus bằng heuristic: chấm điểm hành vi/vị trí/nội dung, không cần cơ sở dữ liệu mã độc.

Đây KHÔNG thay thế phần mềm diệt virus. Mục tiêu: đánh dấu sớm các tệp đáng ngờ để người dùng
xem xét, và chuyển sang Microsoft Defender (nếu có) để quét đầy đủ.
"""

from __future__ import annotations

import os
import re
from typing import List, Optional

from .findings import Finding
from .fsutil import (
    EXEC_EXTS,
    MACRO_EXTS,
    SCRIPT_EXTS,
    is_binary_sample,
    location_flags,
    read_head,
    shannon_entropy,
)

# Chuỗi EICAR: tệp kiểm thử chuẩn của ngành, vô hại, dùng để xác nhận bộ quét hoạt động.
# Được ghép từ ba đoạn để chính mã nguồn này không bị Defender đánh dấu.
EICAR_SIGNATURE = (
    "X5O!P%@AP[4\\PZX54(P^)7CC)7}$"
    + "EICAR-STANDARD-ANTIVIRUS-TEST-FILE!"
    + "$H+H*"
)
EICAR_MAX_SIZE = 1024
MAX_CONTENT_SCAN = 512 * 1024

ENCODED_PS_RE = re.compile(r"(?i)(?:-e|-enc|-encodedcommand)\s+[A-Za-z0-9+/=]{200,}")
B64_DECODE_RE = re.compile(r"(?i)frombase64string")
IEX_RE = re.compile(r"(?i)\b(?:iex|invoke-expression)\b")
DOWNLOAD_CRADLE_RE = re.compile(r"(?i)(?:downloadstring|downloadfile|invoke-webrequest|iwr\s|bitsadmin|certutil\s+-urlcache)")


def _is_eicar(sample: bytes, size: int) -> bool:
    if size > EICAR_MAX_SIZE or size == 0:
        return False
    try:
        text = sample.decode("ascii", "ignore")
    except Exception:
        return False
    return EICAR_SIGNATURE in text


def inspect_threat(path: str, size: int, *, ext: Optional[str] = None) -> List[Finding]:
    out: List[Finding] = []
    name = os.path.basename(path)
    ext = (ext or os.path.splitext(name)[1]).lower()
    loc = location_flags(path)

    try:
        head = read_head(path, 4096)
    except OSError:
        return out

    # EICAR: tệp kiểm thử, báo để người dùng biết bộ quét đang hoạt động
    if _is_eicar(head, size):
        out.append(Finding(
            kind="threat", severity="info", rule="eicar_test",
            title="Tệp kiểm thử EICAR (vô hại)", path=path,
            advice="Đây là tệp kiểm thử chuẩn của ngành để xác nhận phần mềm diệt virus. Có thể xóa an toàn.",
            quarantinable=True,
        ))
        return out

    is_exec = ext in EXEC_EXTS
    is_script = ext in SCRIPT_EXTS

    # Chương trình hoặc script chạy từ nơi tạm / công cộng
    if is_exec and ("temp" in loc or "public" in loc):
        out.append(Finding(
            kind="threat", severity="medium", rule="exec_in_temp_or_public",
            title="Chương trình nằm ở thư mục tạm / công cộng", path=path,
            advice="Phần mềm hợp lệ hiếm khi chạy từ Temp hoặc Public. Quét lại bằng Defender trước khi mở.",
            quarantinable=True,
        ))

    # Tệp trong thư mục Startup: chạy mỗi lần khởi động máy
    if "startup" in loc and not name.lower().endswith(".ini") and name.lower() != "desktop.ini":
        out.append(Finding(
            kind="threat", severity="medium", rule="startup_item",
            title="Tệp trong thư mục Khởi động tự động", path=path,
            advice="Kiểm tra bạn có nhớ đã thêm mục này không. Có thể tắt trong trang Khởi động.",
        ))

    # Macro trong tài liệu Office tải về hoặc ở nơi tạm
    if ext in MACRO_EXTS and ("downloads" in loc or "temp" in loc):
        out.append(Finding(
            kind="threat", severity="medium", rule="office_macro",
            title="Tài liệu Office có macro từ nguồn không rõ", path=path,
            advice="Macro là đường lây nhiễm phổ biến. Chỉ bật macro nếu bạn tin tưởng nguồn.",
            quarantinable=True,
        ))

    # Nội dung script: mã hóa Base64 + thực thi động là dấu hiệu rất mạnh
    if is_script and size <= MAX_CONTENT_SCAN and not is_binary_sample(head):
        try:
            with open(path, "r", encoding="utf-8", errors="replace") as fh:
                text = fh.read(MAX_CONTENT_SCAN)
        except OSError:
            text = ""
        has_enc = bool(ENCODED_PS_RE.search(text))
        has_b64_exec = bool(B64_DECODE_RE.search(text) and IEX_RE.search(text))
        has_cradle = bool(DOWNLOAD_CRADLE_RE.search(text))
        if has_enc or has_b64_exec:
            out.append(Finding(
                kind="threat", severity="high", rule="obfuscated_script",
                title="Script có mã hóa Base64 và thực thi động", path=path,
                advice="Kỹ thuật thường gặp trong mã độc. Không chạy; đưa vào cách ly và kiểm tra nguồn.",
                quarantinable=True,
            ))
        elif has_cradle and ("downloads" in loc or "temp" in loc):
            out.append(Finding(
                kind="threat", severity="medium", rule="download_cradle",
                title="Script tải dữ liệu từ Internet", path=path,
                advice="Script có lệnh tải về. Kiểm tra mục đích trước khi chạy.",
            ))

    # Chương trình được đóng gói / mã hóa (entropy rất cao) ở nơi đáng ngờ
    if is_exec and head[:2] == b"MZ" and ("temp" in loc or "public" in loc or "downloads" in loc):
        try:
            with open(path, "rb") as fh:
                sample = fh.read(256 * 1024)
            ent = shannon_entropy(sample)
        except OSError:
            ent = 0.0
        if ent >= 7.2:
            out.append(Finding(
                kind="threat", severity="medium", rule="packed_executable",
                title=f"Chương trình có dấu hiệu bị đóng gói/mã hóa (entropy {ent:.2f})", path=path,
                advice="Phần mềm đóng gói có thể hợp lệ, nhưng mã độc cũng thường như vậy. Quét bằng Defender.",
                quarantinable=True, extra={"entropy": round(ent, 2)},
            ))
    return out
