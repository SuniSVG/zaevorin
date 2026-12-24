"""Kiểm thử Quyền riêng tư: áp dụng, nhận biết trạng thái, hoàn tác về đúng giá trị gốc (registry giả)."""

import pytest

from core.manager import privacy as pv


@pytest.fixture
def reg():
    return pv.MemoryRegistry()


@pytest.fixture
def hist(tmp_path):
    return pv.PrivacyHistory(str(tmp_path / "priv.json"))


def test_apply_then_detected_as_applied(reg, hist):
    t = pv.TWEAK_BY_ID["advertising_id"]
    assert pv.is_applied(t, reg) is False
    res = pv.apply_tweak("advertising_id", reg, hist)
    assert res["ok"] and res["changed"]
    assert pv.is_applied(t, reg) is True


def test_undo_restores_absent_value_by_deleting(reg, hist):
    t = pv.TWEAK_BY_ID["advertising_id"]
    pv.apply_tweak("advertising_id", reg, hist)
    assert pv.undo_tweak("advertising_id", reg, hist)["ok"]
    assert pv.is_applied(t, reg) is False
    assert reg.get(*t.changes[0][:3]) is None, "Giá trị không tồn tại ban đầu phải bị xóa lại"
    assert hist.get("advertising_id") is None


def test_undo_restores_original_existing_value(reg, hist):
    t = pv.TWEAK_BY_ID["telemetry"]
    key = t.changes[0]
    reg.set(key[0], key[1], key[2], 3)  # người dùng đã đặt sẵn giá trị khác
    pv.apply_tweak("telemetry", reg, hist)
    assert reg.get(key[0], key[1], key[2]) == 0
    pv.undo_tweak("telemetry", reg, hist)
    assert reg.get(key[0], key[1], key[2]) == 3, "Phải khôi phục đúng giá trị gốc (3), không phải mặc định"


def test_second_apply_does_not_overwrite_original_backup(reg, hist):
    t = pv.TWEAK_BY_ID["telemetry"]
    key = t.changes[0]
    reg.set(key[0], key[1], key[2], 2)
    pv.apply_tweak("telemetry", reg, hist)
    pv.apply_tweak("telemetry", reg, hist)  # lần 2: đã áp dụng, không được ghi đè bản gốc
    assert hist.get("telemetry")["originals"][0]["value"] == 2


def test_apply_noop_when_already_private(reg, hist):
    t = pv.TWEAK_BY_ID["copilot"]
    reg.set(t.changes[0][0], t.changes[0][1], t.changes[0][2], 1)
    res = pv.apply_tweak("copilot", reg, hist)
    assert res["ok"] and res["changed"] is False
    assert hist.get("copilot") is None


def test_hklm_denied_without_admin_reports_clearly(reg, hist):
    reg.deny_hklm = True
    res = pv.apply_tweak("telemetry", reg, hist)
    assert res["ok"] is False and "Administrator" in res["msg"]
    assert hist.get("telemetry") is None


def test_undo_without_record_is_refused(reg, hist):
    res = pv.undo_tweak("location", reg, hist)
    assert res["ok"] is False


def test_unknown_tweak_refused(reg, hist):
    assert pv.apply_tweak("nope", reg, hist)["ok"] is False


def test_catalog_integrity():
    ids = [t.id for t in pv.TWEAKS]
    assert len(ids) == len(set(ids))
    for t in pv.TWEAKS:
        assert t.changes, f"{t.id} không có thay đổi nào"
        assert t.risk in {"safe", "cosmetic", "moderate"}
        for hive, key, name, want in t.changes:
            assert hive in {"HKLM", "HKCU"}
            assert not key.startswith("\\") and name
            assert want in (0, 1)
