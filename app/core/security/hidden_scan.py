"""Phát hiện tệp ẩn đáng ngờ, tệp thực thi giả dạng tài liệu, đuôi kép và luồng ADS giấu mã."""

from __future__ import annotations

import os
from typing import List, Optional

from .findings import Finding
from .fsutil import (
    IS_WIN,
    COMMON_DOC_EXTS,
    EXEC_EXTS,
    MEDIA_DOC_EXTS,
    file_attributes,
    is_hidden_attr,
    list_alternate_streams,
    location_flags,
    read_ads,
)

PE_MAGIC = b"MZ"
BENIGN_STREAMS = {"::$DATA", ":Zone.Identifier:$DATA"}  # Zone.Identifier = dấu "tải từ Internet", bình thường


def double_extension(name: str) -> Optional[str]:
    """invoice.pdf.exe, photo.jpg.scr ... Windows ẩn đuôi nên người dùng thấy 'invoice.pdf'."""
    clean = name.rstrip(" .")
    parts = [p.strip().lower() for p in clean.split(".")]
    if len(parts) < 3:
        return None
    last, prev = "." + parts[-1], "." + parts[-2]
    if last in EXEC_EXTS and prev in COMMON_DOC_EXTS:
        return last
    return None


def is_pe_executable(head: bytes) -> bool:
    return head[:2] == PE_MAGIC


def inspect_entry(path: str, st) -> List[Finding]:
    """Kiểm tra một tệp. Gọi với stat đã có để tránh đọc đĩa thừa."""
    out: List[Finding] = []
    name = os.path.basename(path)
    ext = os.path.splitext(name)[1].lower()
    loc = location_flags(path)
    attrs = int(getattr(st, "st_file_attributes", 0) or 0)

    # 1) Đuôi kép giả mạo tài liệu
    dbl = double_extension(name)
    if dbl:
        out.append(Finding(
            kind="hidden", severity="high", rule="double_extension",
            title=f"Đuôi kép nguy hiểm ({dbl})", path=path,
            advice="Tệp này có thể giả là tài liệu. Đừng mở; đưa vào cách ly.",
            quarantinable=True,
        ))

    # 2) Thực thi giả dạng tài liệu/ảnh (đọc 2 byte đầu)
    if ext in MEDIA_DOC_EXTS or ext in {".zip", ".rar", ".7z"}:
        try:
            with open(path, "rb") as fh:
                head = fh.read(2)
        except OSError:
            head = b""
        if is_pe_executable(head):
            out.append(Finding(
                kind="threat", severity="critical", rule="disguised_executable",
                title="Tệp thực thi Windows giả dạng tài liệu", path=path,
                advice="Nội dung là chương trình (MZ) nhưng đuôi là tài liệu. Cách ly ngay.",
                quarantinable=True,
            ))

    # 3) Tệp ẩn (thuộc tính Hidden)
    if is_hidden_attr(attrs):
        is_exec = ext in EXEC_EXTS
        if is_exec and ("downloads" in loc or "temp" in loc or "public" in loc or "roaming" in loc):
            out.append(Finding(
                kind="hidden", severity="high", rule="hidden_executable",
                title="Chương trình ẩn trong thư mục người dùng", path=path,
                advice="Tệp thực thi bị đặt thuộc tính ẩn ở nơi thường bị mã độc lợi dụng.",
                quarantinable=True,
            ))
        elif is_exec:
            out.append(Finding(
                kind="hidden", severity="low", rule="hidden_executable_other",
                title="Chương trình có thuộc tính ẩn", path=path,
                advice="Có thể là phần mềm hợp lệ; kiểm tra nguồn gốc nếu bạn không nhớ đã cài.",
            ))

    # 4) Tệp dotfile (Unix-style) — chỉ thông tin, không phải dấu hiệu mã độc
    if name.startswith(".") and not is_hidden_attr(attrs) and ext in EXEC_EXTS:
        out.append(Finding(
            kind="hidden", severity="low", rule="dot_executable",
            title="Tệp thực thi có tên bắt đầu bằng dấu chấm", path=path,
            advice="Kiểm tra nguồn gốc tệp.",
        ))

    # 5) Alternate Data Streams: luồng ẩn chứa chương trình (chỉ NTFS/Windows)
    if IS_WIN:
        for stream_name, size in list_alternate_streams(path):
            if stream_name in BENIGN_STREAMS or stream_name.lower().endswith(":zone.identifier:$data"):
                continue
            try:
                head = read_ads(path, stream_name, 2)
            except OSError:
                head = b""
            if is_pe_executable(head):
                out.append(Finding(
                    kind="hidden", severity="critical", rule="ads_executable",
                    title="Chương trình giấu trong luồng ADS (NTFS)", path=path,
                    advice="Mã độc hay dùng Alternate Data Streams để ẩn. Cách ly tệp gốc.",
                    quarantinable=True, extra={"stream": stream_name, "stream_size": size},
                ))
            else:
                out.append(Finding(
                    kind="hidden", severity="low", rule="ads_unknown",
                    title="Luồng dữ liệu ẩn không rõ nguồn (ADS)", path=path,
                    advice=f"Luồng {stream_name} ({size} B). Thường vô hại, nhưng hãy kiểm tra nếu lạ.",
                    extra={"stream": stream_name, "stream_size": size},
                ))

    # 6) autorun.inf: cơ chế tự chạy USB phổ biến của mã độc cũ
    if name.lower() == "autorun.inf":
        out.append(Finding(
            kind="threat", severity="high", rule="autorun_inf",
            title="Tệp autorun.inf (tự chạy khi cắm USB)", path=path,
            advice="Windows hiện đã tắt tự chạy; tệp này gần như chắc chắn là dấu hiệu lây nhiễm.",
            quarantinable=True,
        ))
    return out
