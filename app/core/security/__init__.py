"""Ravishton Security Center — phát hiện virus (heuristic + Microsoft Defender), tệp ẩn/giả mạo,
khóa bí mật bị lộ, và cách ly an toàn (không xóa thẳng).

Các module không phụ thuộc Win32 trực tiếp trong logic chính, nên có thể kiểm thử trên mọi nền tảng.
Các hàm đặc thù Windows (thuộc tính ẩn, Alternate Data Streams, Defender) đều được bảo vệ và tự lùi về
hành vi an toàn khi không khả dụng.
"""

from .findings import Finding, SEVERITY_ORDER, severity_rank
from .engine import ScanEngine, ScanOptions, default_targets

__all__ = ["Finding", "SEVERITY_ORDER", "severity_rank", "ScanEngine", "ScanOptions", "default_targets"]
