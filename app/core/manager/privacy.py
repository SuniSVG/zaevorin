"""Quyền riêng tư Windows: tắt thu thập dữ liệu, quảng cáo, gợi ý, AI, định vị.

Mỗi thay đổi lưu giá trị gốc trước khi ghi (hoặc "không tồn tại"), nên hoàn tác đưa registry về đúng
trạng thái ban đầu. Registry được truy cập qua một lớp trừu tượng để kiểm thử mà không chạm máy thật.
"""

from __future__ import annotations

import json
import os
import time
from dataclasses import dataclass, field
from typing import Dict, List, Optional, Tuple

HKLM = "HKLM"
HKCU = "HKCU"

# (hive, đường dẫn khóa, tên giá trị, bật_riêng_tư)
Change = Tuple[str, str, str, int]


@dataclass(frozen=True)
class Tweak:
    id: str
    title: str
    description: str
    risk: str  # "safe" | "cosmetic" | "moderate"
    changes: Tuple[Change, ...] = field(default_factory=tuple)
    needs_admin: bool = False


TWEAKS: Tuple[Tweak, ...] = (
    Tweak("telemetry", "Giới hạn dữ liệu chẩn đoán",
          "Đặt mức thu thập dữ liệu chẩn đoán về tối thiểu (Bản Pro/Home có thể vẫn gửi dữ liệu bắt buộc).",
          "safe", (("HKLM", r"SOFTWARE\Policies\Microsoft\Windows\DataCollection", "AllowTelemetry", 0),), True),
    Tweak("advertising_id", "Tắt ID quảng cáo",
          "Ngăn ứng dụng dùng mã quảng cáo để cá nhân hóa quảng cáo.",
          "safe", (("HKCU", r"Software\Microsoft\Windows\CurrentVersion\AdvertisingInfo", "Enabled", 0),)),
    Tweak("activity_history", "Tắt lịch sử hoạt động",
          "Không gửi lịch sử hoạt động và dòng thời gian lên đám mây.",
          "safe", (("HKLM", r"SOFTWARE\Policies\Microsoft\Windows\System", "PublishUserActivities", 0),), True),
    Tweak("location", "Tắt định vị hệ thống",
          "Chặn ứng dụng truy cập vị trí qua chính sách hệ thống.",
          "moderate", (("HKLM", r"SOFTWARE\Policies\Microsoft\Windows\LocationAndSensors", "DisableLocation", 1),), True),
    Tweak("tailored", "Tắt trải nghiệm cá nhân hóa",
          "Không dùng dữ liệu chẩn đoán để gợi ý mẹo và quảng cáo trong Windows.",
          "safe", (("HKCU", r"Software\Policies\Microsoft\Windows\CloudContent",
                    "DisableTailoredExperiencesWithDiagnosticData", 1),)),
    Tweak("search_web", "Tắt gợi ý web trong tìm kiếm",
          "Ô tìm kiếm Start không gửi truy vấn đến Bing để gợi ý.",
          "cosmetic", (("HKCU", r"Software\Policies\Microsoft\Windows\Explorer", "DisableSearchBoxSuggestions", 1),)),
    Tweak("copilot", "Tắt Copilot trong Windows",
          "Ẩn và vô hiệu hóa trợ lý Copilot tích hợp.",
          "cosmetic", (("HKCU", r"Software\Policies\Microsoft\Windows\WindowsCopilot", "TurnOffWindowsCopilot", 1),)),
    Tweak("recall", "Tắt phân tích AI (Recall)",
          "Ngăn tính năng phân tích màn hình bằng AI trên các máy hỗ trợ Recall.",
          "moderate", (("HKLM", r"SOFTWARE\Policies\Microsoft\Windows\WindowsAI", "DisableAIDataAnalysis", 1),), True),
)
TWEAK_BY_ID: Dict[str, Tweak] = {t.id: t for t in TWEAKS}


class MemoryRegistry:
    """Registry giả trong bộ nhớ, dùng cho kiểm thử."""

    def __init__(self):
        self.values: Dict[Tuple[str, str, str], int] = {}
        self.deny_hklm = False

    def get(self, hive, key, name):
        return self.values.get((hive, key.lower(), name.lower()))

    def set(self, hive, key, name, value):
        if self.deny_hklm and hive == HKLM:
            raise PermissionError("Access denied")
        self.values[(hive, key.lower(), name.lower())] = int(value)

    def delete(self, hive, key, name):
        if self.deny_hklm and hive == HKLM:
            raise PermissionError("Access denied")
        self.values.pop((hive, key.lower(), name.lower()), None)


class WinRegistry:
    """Đọc/ghi registry Windows thật qua winreg. Chỉ chạy trên Windows."""

    def __init__(self):
        import winreg  # noqa: WPS433 - chỉ có trên Windows
        self._w = winreg
        self._hives = {HKLM: winreg.HKEY_LOCAL_MACHINE, HKCU: winreg.HKEY_CURRENT_USER}

    def get(self, hive, key, name):
        try:
            with self._w.OpenKey(self._hives[hive], key, 0, self._w.KEY_READ) as k:
                val, _ = self._w.QueryValueEx(k, name)
                return int(val)
        except FileNotFoundError:
            return None
        except OSError:
            return None

    def set(self, hive, key, name, value):
        with self._w.CreateKeyEx(self._hives[hive], key, 0, self._w.KEY_SET_VALUE) as k:
            self._w.SetValueEx(k, name, 0, self._w.REG_DWORD, int(value))

    def delete(self, hive, key, name):
        try:
            with self._w.OpenKey(self._hives[hive], key, 0, self._w.KEY_SET_VALUE) as k:
                self._w.DeleteValue(k, name)
        except FileNotFoundError:
            pass


def is_applied(tweak: Tweak, reg) -> Optional[bool]:
    """True nếu mọi giá trị đã ở trạng thái riêng tư; False nếu chưa; None nếu không đọc được."""
    results = []
    for hive, key, name, want in tweak.changes:
        got = reg.get(hive, key, name)
        results.append(got == want)
    if not results:
        return None
    return all(results)


class PrivacyHistory:
    """Lưu giá trị gốc của từng tweak để hoàn tác. Mỗi tweak chỉ có một bản ghi đang áp dụng."""

    def __init__(self, path: str):
        self.path = path

    def _load(self) -> dict:
        if not os.path.isfile(self.path):
            return {}
        try:
            with open(self.path, "r", encoding="utf-8") as fh:
                data = json.load(fh)
            return data if isinstance(data, dict) else {}
        except (OSError, ValueError):
            return {}

    def _save(self, data: dict) -> None:
        os.makedirs(os.path.dirname(self.path), exist_ok=True)
        tmp = self.path + ".tmp"
        with open(tmp, "w", encoding="utf-8") as fh:
            json.dump(data, fh, ensure_ascii=False, indent=2)
        os.replace(tmp, self.path)

    def save_original(self, tweak_id: str, originals: List[dict]) -> None:
        data = self._load()
        data[tweak_id] = {"ts": int(time.time()), "originals": originals}
        self._save(data)

    def get(self, tweak_id: str) -> Optional[dict]:
        return self._load().get(tweak_id)

    def clear(self, tweak_id: str) -> None:
        data = self._load()
        data.pop(tweak_id, None)
        self._save(data)

    def applied_ids(self) -> List[str]:
        return sorted(self._load().keys())


def apply_tweak(tweak_id: str, reg, history: PrivacyHistory) -> dict:
    tweak = TWEAK_BY_ID.get(tweak_id)
    if not tweak:
        return {"ok": False, "msg": "Không tìm thấy mục này."}
    if is_applied(tweak, reg):
        return {"ok": True, "changed": False, "msg": "Đã ở trạng thái riêng tư."}
    originals = []
    for hive, key, name, _ in tweak.changes:
        originals.append({"hive": hive, "key": key, "name": name, "value": reg.get(hive, key, name)})
    try:
        for hive, key, name, want in tweak.changes:
            reg.set(hive, key, name, want)
    except PermissionError:
        return {"ok": False, "msg": "Cần quyền Administrator để thay đổi mục này."}
    except OSError as exc:
        return {"ok": False, "msg": f"Không ghi được registry: {exc}"}
    # Chỉ lưu bản gốc lần đầu, để hoàn tác luôn quay về trạng thái trước khi Ravishton can thiệp
    if history.get(tweak_id) is None:
        history.save_original(tweak_id, originals)
    return {"ok": True, "changed": True, "msg": f"Đã áp dụng: {tweak.title}."}


def undo_tweak(tweak_id: str, reg, history: PrivacyHistory) -> dict:
    rec = history.get(tweak_id)
    if not rec:
        return {"ok": False, "msg": "Không có thay đổi của Ravishton để hoàn tác."}
    try:
        for item in rec["originals"]:
            if item["value"] is None:
                reg.delete(item["hive"], item["key"], item["name"])
            else:
                reg.set(item["hive"], item["key"], item["name"], item["value"])
    except PermissionError:
        return {"ok": False, "msg": "Cần quyền Administrator để hoàn tác."}
    except OSError as exc:
        return {"ok": False, "msg": f"Không hoàn tác được: {exc}"}
    history.clear(tweak_id)
    return {"ok": True, "msg": "Đã khôi phục giá trị gốc."}
