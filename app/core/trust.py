"""Xác thực bản phát hành: chữ ký Ed25519 trên SHA256SUMS + hash của tệp tải về. FAIL-CLOSED.

Chuỗi tin cậy: khóa công khai nhúng trong ứng dụng -> chữ ký SHA256SUMS -> hash của tệp.
Hash lấy từ GitHub không đủ để chống kẻ chiếm release; chữ ký bằng khóa riêng do maintainer giữ mới đủ.
Nếu chưa cấu hình khóa công khai, OTA bị tắt hoàn toàn thay vì tin tưởng ngầm.
"""

from __future__ import annotations

import base64
import binascii
import hashlib
import re
from typing import Dict, Optional, Tuple

from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey

# Khóa công khai Ed25519 (32 byte, base64). Maintainer điền sau khi tạo cặp khóa; để trống = OTA tắt.
RELEASE_PUBLIC_KEY_B64 = ""

SUMS_NAME = "SHA256SUMS"
SIG_NAME = "SHA256SUMS.sig"
_HEX64 = re.compile(r"^[0-9a-fA-F]{64}$")


class TrustError(Exception):
    pass


def load_public_key(b64: str) -> Optional[Ed25519PublicKey]:
    if not b64:
        return None
    try:
        raw = base64.b64decode(b64, validate=True)
        if len(raw) != 32:
            return None
        return Ed25519PublicKey.from_public_bytes(raw)
    except (binascii.Error, ValueError):
        return None


def verify_signature(message: bytes, sig_b64: str, key: Optional[Ed25519PublicKey]) -> bool:
    if key is None or not sig_b64:
        return False
    try:
        sig = base64.b64decode(sig_b64.strip(), validate=True)
        key.verify(sig, message)
        return True
    except (binascii.Error, ValueError, InvalidSignature):
        return False


def parse_sha256sums(text: str) -> Dict[str, str]:
    """Đọc định dạng sha256sum: '<hash>  <tên>' hoặc '<hash> *<tên>'. Bỏ qua dòng sai."""
    out: Dict[str, str] = {}
    for line in text.splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        parts = re.split(r"\s+\*?", line, maxsplit=1)
        if len(parts) != 2:
            continue
        digest, name = parts[0], parts[1].strip()
        if _HEX64.match(digest) and name:
            out[name] = digest.lower()
    return out


def file_sha256(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as fh:
        for chunk in iter(lambda: fh.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def verify_release_bundle(
    asset_path: str,
    asset_name: str,
    sums_bytes: bytes,
    sig_b64: str,
    key: Optional[Ed25519PublicKey],
) -> Tuple[bool, str]:
    """Trả về (hợp_lệ, thông_báo). Chỉ True khi cả chữ ký và hash đều khớp."""
    if key is None:
        return False, "OTA đã tắt: chưa cấu hình khóa phát hành tin cậy."
    if not verify_signature(sums_bytes, sig_b64, key):
        return False, "Chữ ký SHA256SUMS không hợp lệ. Từ chối cập nhật."
    sums = parse_sha256sums(sums_bytes.decode("utf-8", "replace"))
    expected = sums.get(asset_name)
    if not expected:
        return False, f"Không có mã băm cho {asset_name} trong SHA256SUMS đã ký."
    if file_sha256(asset_path) != expected:
        return False, "Mã SHA-256 của tệp tải về không khớp bản đã ký. Đã từ chối."
    return True, "Đã xác thực chữ ký và mã băm."
