"""Mô hình kết quả quét dùng chung cho mọi module bảo mật."""

from __future__ import annotations

import hashlib
from dataclasses import asdict, dataclass, field
from typing import Optional

SEVERITY_ORDER = ("critical", "high", "medium", "low", "info")
_RANK = {s: len(SEVERITY_ORDER) - i for i, s in enumerate(SEVERITY_ORDER)}

KIND_LABELS = {
    "threat": "Nghi ngờ virus",
    "hidden": "Tệp ẩn / giả mạo",
    "secret": "Khóa bí mật bị lộ",
    "sensitive_file": "Tệp nhạy cảm",
    "defender": "Microsoft Defender",
}


def severity_rank(sev: str) -> int:
    return _RANK.get(sev, 0)


@dataclass
class Finding:
    kind: str
    severity: str
    rule: str
    title: str
    path: str
    advice: str = ""
    line: Optional[int] = None
    evidence: str = ""
    quarantinable: bool = False
    extra: dict = field(default_factory=dict)

    @property
    def id(self) -> str:
        raw = f"{self.kind}|{self.rule}|{self.path}|{self.line or 0}|{self.evidence}"
        return hashlib.sha256(raw.encode("utf-8", "replace")).hexdigest()[:16]

    def to_dict(self) -> dict:
        d = asdict(self)
        d["id"] = self.id
        d["kind_label"] = KIND_LABELS.get(self.kind, self.kind)
        return d


def mask_secret(value: str) -> str:
    """Không bao giờ hiển thị toàn bộ bí mật: chỉ 4 ký tự đầu, 2 ký tự cuối."""
    v = value or ""
    if len(v) <= 10:
        return "•" * max(4, len(v))
    return f"{v[:4]}{'•' * 6}{v[-2:]} ({len(v)} ký tự)"


def fingerprint(value: str) -> str:
    return hashlib.sha256(value.encode("utf-8", "replace")).hexdigest()[:12]
