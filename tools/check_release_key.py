"""Kiểm tra trước khi phát hành: khóa công khai nhúng trong app/core/trust.py có khớp với khóa riêng để ký không.

Lý do: nếu hai khóa lệch nhau, bản đã ký sẽ bị chính ứng dụng từ chối (OTA fail-closed), tức là phát hành
một bản mà người dùng không cài tự động được. Script này dừng quy trình trước khi điều đó xảy ra.

Cách dùng (CI, trước bước ký):
    RAVISHTON_RELEASE_KEY=<seed base64> python tools/check_release_key.py
"""

import base64
import os
import re
import sys

from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TRUST_PY = os.path.join(ROOT, "app", "core", "trust.py")


def declared_public_key() -> str:
    with open(TRUST_PY, "r", encoding="utf-8") as fh:
        src = fh.read()
    m = re.search(r'^RELEASE_PUBLIC_KEY_B64\s*=\s*"([^"]*)"', src, re.M)
    if not m:
        sys.exit("Không tìm thấy RELEASE_PUBLIC_KEY_B64 trong app/core/trust.py")
    return m.group(1)


def main() -> None:
    declared = declared_public_key()
    if not declared:
        sys.exit("RELEASE_PUBLIC_KEY_B64 đang trống: OTA sẽ tắt. Điền khóa công khai trước khi phát hành.")
    try:
        declared_raw = base64.b64decode(declared, validate=True)
    except ValueError:
        sys.exit("RELEASE_PUBLIC_KEY_B64 không phải base64 hợp lệ.")
    if len(declared_raw) != 32:
        sys.exit("RELEASE_PUBLIC_KEY_B64 phải là 32 byte sau khi giải mã.")

    raw = os.environ.get("RAVISHTON_RELEASE_KEY", "").strip()
    if not raw:
        sys.exit("Thiếu RAVISHTON_RELEASE_KEY: không kiểm tra được khóa ký.")
    sk = Ed25519PrivateKey.from_private_bytes(base64.b64decode(raw, validate=True))
    actual = sk.public_key().public_bytes(serialization.Encoding.Raw, serialization.PublicFormat.Raw)

    if actual != declared_raw:
        sys.exit("Khóa công khai trong trust.py KHÔNG khớp với khóa riêng đang dùng để ký. Dừng phát hành.")
    print("[OK] Khóa công khai trong trust.py khớp với khóa ký.")


if __name__ == "__main__":
    main()
