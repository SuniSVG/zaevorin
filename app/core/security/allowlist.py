"""Danh sách tệp người dùng đã tin, theo SHA-256.

Chỉ áp dụng cho cảnh báo heuristic (kind="threat"). Bỏ qua theo mã băm nên tệp bị sửa dù chỉ một byte
sẽ lại được quét bình thường. File này nằm trong thư mục dữ liệu người dùng: ai có quyền ghi vào đó đều
sửa được, đó là mô hình đe dọa đã chấp nhận cho danh sách bỏ qua của người dùng.
"""

from __future__ import annotations

import hashlib
import json
import os
import re
import threading
from typing import List, Optional

_HEX64 = re.compile(r"^[0-9a-f]{64}$")


def sha256_file(path: str) -> Optional[str]:
    try:
        h = hashlib.sha256()
        with open(path, "rb") as fh:
            for chunk in iter(lambda: fh.read(1024 * 1024), b""):
                h.update(chunk)
        return h.hexdigest()
    except OSError:
        return None


class Allowlist:
    def __init__(self, path: str):
        self.path = path
        self._lock = threading.Lock()
        self._hashes = self._load()

    def _load(self) -> set:
        try:
            with open(self.path, "r", encoding="utf-8") as fh:
                data = json.load(fh)
        except (OSError, ValueError):
            return set()
        items = data.get("sha256", []) if isinstance(data, dict) else []
        return {x for x in items if isinstance(x, str) and _HEX64.match(x)}

    def _save(self) -> None:
        os.makedirs(os.path.dirname(self.path) or ".", exist_ok=True)
        tmp = self.path + ".tmp"
        with open(tmp, "w", encoding="utf-8") as fh:
            json.dump({"sha256": sorted(self._hashes)}, fh, ensure_ascii=False, indent=2)
        os.replace(tmp, self.path)

    def contains_file(self, path: str) -> bool:
        if not self._hashes:
            return False
        digest = sha256_file(path)
        return digest is not None and digest in self._hashes

    def add_file(self, path: str) -> str:
        digest = sha256_file(path)
        if digest is None:
            raise OSError("Không đọc được tệp để tính SHA-256.")
        with self._lock:
            self._hashes.add(digest)
            self._save()
        return digest

    def remove(self, digest: str) -> bool:
        if not _HEX64.match(digest or ""):
            return False
        with self._lock:
            if digest not in self._hashes:
                return False
            self._hashes.discard(digest)
            self._save()
        return True

    def list(self) -> List[str]:
        return sorted(self._hashes)
