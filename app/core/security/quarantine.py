"""Cách ly an toàn: tệp bị nghi ngờ được chuyển vào kho riêng, đổi đuôi, kèm manifest để khôi phục.

Nguyên tắc: KHÔNG xóa vĩnh viễn khi chỉ mới nghi ngờ. Việc xóa hẳn chỉ xảy ra khi người dùng yêu cầu rõ.

Thư mục kho nằm trong vùng người dùng có thể ghi, nên manifest KHÔNG được tin tưởng: mọi trường
(stored_as, original_path, sha256) đều được kiểm lại trước khi đọc, và đích khôi phục phải qua
cùng bộ lọc an toàn như lúc cách ly.
"""

from __future__ import annotations

import hashlib
import json
import os
import re
import shutil
import time
import uuid
from typing import Callable, List, Optional

from .fsutil import location_flags as _location_flags

QUARANTINED_SUFFIX = ".quarantined"  # đuôi không thực thi được
MANIFEST_SUFFIX = ".manifest.json"

_HEX32 = re.compile(r"^[0-9a-f]{32}$")  # uuid4().hex
_HEX64 = re.compile(r"^[0-9a-f]{64}$")

# Không bao giờ cách ly: hệ điều hành, phần mềm hệ thống, kho thông tin đăng nhập/trình duyệt/khóa SSH.
NEVER_QUARANTINE_RE = re.compile(
    r"\\(windows|program files(?: \(x86\))?|\.ssh|\.gnupg|cookies|login data|web data|local storage|indexeddb)(\\|$)",
    re.IGNORECASE,
)
# Vùng người dùng được phép cách ly mã độc (nơi mã độc thường xuất hiện)
QUARANTINE_ZONES = {"downloads", "desktop", "temp", "startup", "public", "roaming"}


class QuarantineError(Exception):
    pass


def _sha256(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as fh:
        for chunk in iter(lambda: fh.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def _move_in(src: str, dest: str, digest: str) -> None:
    """Di chuyển tệp và bảo đảm nội dung không đổi.

    Cùng ổ: os.replace (nguyên tử). Khác ổ: sao chép, băm lại bản sao, chỉ xóa bản gốc khi bản sao khớp.
    Ném OSError nếu không hoàn tất; bản gốc còn nguyên trong mọi trường hợp lỗi.
    """
    try:
        os.replace(src, dest)
        return
    except OSError:
        pass
    shutil.copyfile(src, dest)
    try:
        if _sha256(dest) != digest:
            raise OSError("bản sao không khớp SHA-256")
        os.remove(src)
    except OSError:
        try:
            os.remove(dest)
        except OSError:
            pass
        raise


def _is_within(path: str, root: str) -> bool:
    p = os.path.normcase(os.path.abspath(path))
    r = os.path.normcase(os.path.abspath(root))
    try:
        return os.path.commonpath([p, r]) == r
    except ValueError:  # khác ổ đĩa trên Windows
        return False


def _validate_manifest(qid: str, m) -> dict:
    """Kiểm tra manifest đọc từ đĩa. Ném QuarantineError nếu bất kỳ trường nào không đúng định dạng."""
    if not isinstance(m, dict):
        raise QuarantineError("Manifest cách ly không hợp lệ.")
    if m.get("id") != qid or m.get("stored_as") != qid + QUARANTINED_SUFFIX:
        raise QuarantineError("Manifest cách ly không hợp lệ (mã không khớp tên tệp trong kho).")
    orig = m.get("original_path")
    if not isinstance(orig, str) or not orig or "\x00" in orig or not os.path.isabs(orig):
        raise QuarantineError("Manifest cách ly không hợp lệ (đường dẫn gốc).")
    digest = m.get("sha256")
    if not isinstance(digest, str) or not _HEX64.match(digest):
        raise QuarantineError("Manifest cách ly không hợp lệ (SHA-256).")
    return m


def _restore_target_problem(target: str, root: str) -> Optional[str]:
    """Trả về lý do từ chối đích khôi phục, hoặc None nếu được phép. Dùng lại bộ lọc của lúc cách ly."""
    if NEVER_QUARANTINE_RE.search(target):
        return "Vị trí gốc nằm trong thư mục hệ thống hoặc kho nhạy cảm, không khôi phục vào đó."
    if "startup" in _location_flags(target):
        return "Không khôi phục vào thư mục Khởi động. Hãy chuyển tệp ra nơi khác rồi tự xem xét."
    if _is_within(target, root):
        return "Không khôi phục vào chính kho cách ly."
    return None


class Quarantine:
    def __init__(self, root: str, is_protected: Optional[Callable[[str], bool]] = None):
        self.root = root
        self._is_protected = is_protected or (lambda _p: False)
        os.makedirs(self.root, exist_ok=True)

    def _manifest_path(self, qid: str) -> str:
        if not qid or not _HEX32.match(qid):
            raise QuarantineError("Mã cách ly không hợp lệ.")
        return os.path.join(self.root, qid + MANIFEST_SUFFIX)

    def _write_manifest(self, qid: str, data: dict) -> None:
        final = self._manifest_path(qid)
        tmp = final + ".tmp"
        with open(tmp, "w", encoding="utf-8") as fh:
            json.dump(data, fh, ensure_ascii=False, indent=2)
        os.replace(tmp, final)

    def quarantine(
        self,
        path: str,
        *,
        reason: str,
        rule: str = "",
        severity: str = "",
        expected_size: Optional[int] = None,
        expected_mtime_ns: Optional[int] = None,
    ) -> dict:
        if not os.path.isfile(path) or os.path.islink(path):
            raise QuarantineError("Chỉ có thể cách ly tệp thường (không phải thư mục hoặc liên kết).")
        if self._is_protected(path):
            raise QuarantineError("Đường dẫn này được Khiên bảo vệ khóa, không được cách ly.")
        st = os.stat(path)
        if (expected_size is not None and st.st_size != expected_size) or (
            expected_mtime_ns is not None and st.st_mtime_ns != expected_mtime_ns
        ):
            raise QuarantineError("Tệp đã thay đổi kể từ khi quét. Hãy quét lại trước khi cách ly.")
        digest = _sha256(path)
        qid = uuid.uuid4().hex
        dest = os.path.join(self.root, qid + QUARANTINED_SUFFIX)
        try:
            _move_in(path, dest, digest)
        except OSError as exc:
            raise QuarantineError(f"Không chuyển được tệp (có thể đang được sử dụng): {exc}") from exc

        # Băm lại tệp ĐÃ nằm trong kho: đó mới là nội dung thật được giữ lại.
        actual = _sha256(dest)
        manifest = {
            "id": qid,
            "original_path": os.path.abspath(path),
            "stored_as": os.path.basename(dest),
            "sha256": actual,
            "size": os.path.getsize(dest),
            "reason": reason,
            "rule": rule,
            "severity": severity,
            "quarantined_at": int(time.time()),
        }
        self._write_manifest(qid, manifest)
        if actual != digest:
            raise QuarantineError(
                "Tệp đã thay đổi trong lúc cách ly. Bản hiện tại đã được giữ trong kho để xem lại."
            )
        return manifest

    def list(self) -> List[dict]:
        items: List[dict] = []
        for name in os.listdir(self.root):
            if not name.endswith(MANIFEST_SUFFIX):
                continue
            try:
                with open(os.path.join(self.root, name), "r", encoding="utf-8") as fh:
                    raw = json.load(fh)
                qid = name[: -len(MANIFEST_SUFFIX)]
                m = _validate_manifest(qid, raw)
            except (OSError, ValueError, QuarantineError):
                continue
            m["present"] = os.path.isfile(os.path.join(self.root, m["stored_as"]))
            items.append(m)
        items.sort(key=lambda m: m.get("quarantined_at", 0), reverse=True)
        return items

    def _get(self, qid: str) -> dict:
        mp = self._manifest_path(qid)
        if not os.path.isfile(mp):
            raise QuarantineError("Không tìm thấy mục cách ly này.")
        try:
            with open(mp, "r", encoding="utf-8") as fh:
                raw = json.load(fh)
        except ValueError as exc:
            raise QuarantineError("Manifest cách ly bị hỏng.") from exc
        return _validate_manifest(qid, raw)

    def restore(self, qid: str) -> dict:
        m = self._get(qid)
        stored = os.path.join(self.root, m["stored_as"])
        if not os.path.isfile(stored) or os.path.islink(stored):
            raise QuarantineError("Tệp cách ly đã bị mất khỏi kho.")
        if _sha256(stored) != m["sha256"]:
            raise QuarantineError("Tệp cách ly đã bị thay đổi (sai SHA-256). Từ chối khôi phục.")
        target = os.path.normpath(m["original_path"])
        problem = _restore_target_problem(target, self.root)
        if problem:
            raise QuarantineError(problem)
        os.makedirs(os.path.dirname(target), exist_ok=True)
        base, ext = os.path.splitext(target)
        n = 1
        while os.path.exists(target):  # không ghi đè tệp đang có
            target = f"{base} (khôi phục {n}){ext}"
            n += 1
        try:
            _move_in(stored, target, m["sha256"])
        except OSError as exc:
            raise QuarantineError(f"Không khôi phục được tệp: {exc}") from exc
        os.remove(self._manifest_path(qid))
        return {"id": qid, "restored_to": target}

    def delete(self, qid: str) -> dict:
        m = self._get(qid)
        stored = os.path.join(self.root, m["stored_as"])
        if os.path.isfile(stored) and not os.path.islink(stored):
            os.remove(stored)
        os.remove(self._manifest_path(qid))
        return {"id": qid, "deleted": True}


# ---- Bộ lọc cách ly dùng chung cho ứng dụng ----

def make_quarantine_guard(shield_is_protected: Callable[[str], bool]) -> Callable[[str], bool]:
    """Khiên bảo vệ 'Downloads/Desktop' khỏi việc DỌN DẸP, nhưng không được cản việc CÁCH LY mã độc
    nằm trong các thư mục đó. Hàm này chặn hệ thống + kho thông tin nhạy cảm, còn lại theo vùng quét."""

    def guard(path: str) -> bool:
        if NEVER_QUARANTINE_RE.search(path):
            return True
        if shield_is_protected(path) and not (_location_flags(path) & QUARANTINE_ZONES):
            return True
        return False

    return guard
