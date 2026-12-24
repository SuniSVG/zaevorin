"""Ký bản phát hành Ravishton.

Cách dùng (trong CI, sau khi build):
    python tools/sign_release.py sign <thư_mục_dist>        # tạo SHA256SUMS + SHA256SUMS.sig
    python tools/sign_release.py keygen                      # tạo cặp khóa (chạy MỘT lần, trên máy an toàn)

Khóa riêng đọc từ biến môi trường RAVISHTON_RELEASE_KEY (base64 32 byte seed). KHÔNG commit khóa riêng.
"""

import base64
import hashlib
import os
import sys

from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey


def keygen() -> None:
    sk = Ed25519PrivateKey.generate()
    seed = sk.private_bytes(serialization.Encoding.Raw, serialization.PrivateFormat.Raw, serialization.NoEncryption())
    pub = sk.public_key().public_bytes(serialization.Encoding.Raw, serialization.PublicFormat.Raw)
    print("PUBLIC (dán vào app/core/trust.py -> RELEASE_PUBLIC_KEY_B64):")
    print(base64.b64encode(pub).decode())
    print("PRIVATE (lưu vào GitHub Secret RAVISHTON_RELEASE_KEY, KHÔNG lưu trong repo):")
    print(base64.b64encode(seed).decode())


def sign(dist: str) -> None:
    raw = os.environ.get("RAVISHTON_RELEASE_KEY", "").strip()
    if not raw:
        sys.exit("Thiếu RAVISHTON_RELEASE_KEY")
    sk = Ed25519PrivateKey.from_private_bytes(base64.b64decode(raw, validate=True))
    files = sorted(f for f in os.listdir(dist) if f.lower().endswith((".exe", ".bat")))
    if not files:
        sys.exit("Không có tệp .exe/.bat để ký trong " + dist)
    lines = []
    for name in files:
        h = hashlib.sha256()
        with open(os.path.join(dist, name), "rb") as fh:
            for chunk in iter(lambda: fh.read(1024 * 1024), b""):
                h.update(chunk)
        lines.append(f"{h.hexdigest()}  {name}")
    body = ("\n".join(lines) + "\n").encode("utf-8")
    with open(os.path.join(dist, "SHA256SUMS"), "wb") as fh:
        fh.write(body)
    sig = base64.b64encode(sk.sign(body)).decode()
    with open(os.path.join(dist, "SHA256SUMS.sig"), "w", encoding="utf-8") as fh:
        fh.write(sig + "\n")
    print("Đã ký", len(files), "tệp.")


if __name__ == "__main__":
    if len(sys.argv) >= 2 and sys.argv[1] == "keygen":
        keygen()
    elif len(sys.argv) == 3 and sys.argv[1] == "sign":
        sign(sys.argv[2])
    else:
        sys.exit(__doc__)
