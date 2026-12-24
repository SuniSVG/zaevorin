"""Kiểm thử Quản lý Tiến trình & Dịch vụ (logic bảo vệ, phân tích, đổi/hoàn tác). Không thay đổi hệ thống thật."""

import json
import subprocess

import pytest

from core.manager import process_manager as pm
from core.manager import service_manager as sm


def cp(rc=0, out=b"", err=b""):
    return subprocess.CompletedProcess(args=[], returncode=rc, stdout=out, stderr=err)


# ---------- Tiến trình ----------

@pytest.mark.parametrize("name,pid", [("csrss.exe", 500), ("System", 4), ("Registry", 88), ("lsass.exe", 700)])
def test_critical_processes_protected(name, pid):
    protected, reason = pm.classify(name, pid, own_pid=1)
    assert protected and reason


def test_own_process_protected():
    assert pm.classify("python.exe", 4242, own_pid=4242)[0] is True
    assert pm.classify("Ravishton.exe", 9, own_pid=1)[0] is True


def test_ordinary_app_not_protected():
    assert pm.classify("chrome.exe", 1234, own_pid=1) == (False, "")


def test_end_process_refuses_protected_without_touching_system():
    res = pm.end_process(500, "csrss.exe", own_pid=1)
    assert res["ok"] is False and "Từ chối" in res["msg"]


def test_end_process_refuses_own_pid():
    res = pm.end_process(4242, "python.exe", own_pid=4242)
    assert res["ok"] is False


# ---------- Dịch vụ: phân tích ----------

SAMPLE = json.dumps([
    {"Name": "Spooler", "DisplayName": "Print Spooler", "State": "Running", "StartMode": "Auto", "Description": "In"},
    {"Name": "RpcSs", "DisplayName": "RPC", "State": "Running", "StartMode": "Auto", "Description": "x"},
    {"Name": "WSearch", "DisplayName": "Windows Search", "State": "Stopped", "StartMode": "Disabled", "Description": "y"},
    {"Name": "bad name;rm", "DisplayName": "evil", "State": "Stopped", "StartMode": "Manual"},
])


def test_parse_services_protects_critical_and_skips_invalid_names():
    rows = sm.parse_services_json(SAMPLE)
    names = [r["name"] for r in rows]
    assert "bad name;rm" not in names
    rpc = next(r for r in rows if r["name"] == "RpcSs")
    assert rpc["protected"] is True
    spooler = next(r for r in rows if r["name"] == "Spooler")
    assert spooler["start_mode"] == "auto" and spooler["protected"] is False


def test_parse_single_object_and_empty():
    assert sm.parse_services_json(json.dumps({"Name": "A1", "StartMode": "Manual"}))[0]["start_mode"] == "manual"
    assert sm.parse_services_json("") == []


# ---------- Dịch vụ: kiểm tra đầu vào ----------

def test_validate_change_rules():
    assert sm.validate_change("Spooler", "manual") is None
    assert "không hợp lệ" in sm.validate_change("x;y", "manual")
    assert "chỉ auto" in sm.validate_change("Spooler", "boot")
    assert "Không được tắt" in sm.validate_change("RpcSs", "disabled")
    assert "khóa" in sm.validate_change("RpcSs", "manual")


# ---------- Dịch vụ: đổi và hoàn tác (runner giả) ----------

class FakeSc:
    def __init__(self, fail=False):
        self.calls = []
        self.fail = fail

    def __call__(self, args):
        self.calls.append(args)
        if self.fail:
            return cp(5, out=b"Access is denied.")
        return cp(0)


ROWS = sm.parse_services_json(SAMPLE)


def test_set_mode_records_previous_and_undo_restores(tmp_path):
    hist = sm.ServiceHistory(str(tmp_path / "h.json"))
    fake = FakeSc()
    r = sm.set_start_mode("Spooler", "manual", hist, runner=fake, rows=ROWS)
    assert r["ok"] and r["changed"]
    assert fake.calls[-1] == ["sc.exe", "config", "Spooler", "start=", "demand"]
    active = hist.active()
    assert active[0]["previous"] == "auto" and active[0]["new"] == "manual"

    u = sm.undo_last("Spooler", hist, runner=fake)
    assert u["ok"]
    assert fake.calls[-1] == ["sc.exe", "config", "Spooler", "start=", "auto"]
    assert hist.active() == []


def test_set_mode_noop_when_already_same(tmp_path):
    hist = sm.ServiceHistory(str(tmp_path / "h.json"))
    fake = FakeSc()
    r = sm.set_start_mode("Spooler", "auto", hist, runner=fake, rows=ROWS)
    assert r["ok"] and r["changed"] is False
    assert fake.calls == []


def test_set_mode_failure_is_reported_and_not_recorded(tmp_path):
    hist = sm.ServiceHistory(str(tmp_path / "h.json"))
    r = sm.set_start_mode("Spooler", "manual", hist, runner=FakeSc(fail=True), rows=ROWS)
    assert r["ok"] is False and "Administrator" in r["msg"]
    assert hist.all() == []


def test_protected_service_never_reaches_runner(tmp_path):
    hist = sm.ServiceHistory(str(tmp_path / "h.json"))
    fake = FakeSc()
    r = sm.set_start_mode("RpcSs", "manual", hist, runner=fake, rows=ROWS)
    assert r["ok"] is False and fake.calls == []


def test_unknown_service_rejected(tmp_path):
    hist = sm.ServiceHistory(str(tmp_path / "h.json"))
    r = sm.set_start_mode("NoSuch", "manual", hist, runner=FakeSc(), rows=ROWS)
    assert r["ok"] is False


def test_history_keeps_latest_active_per_service(tmp_path):
    hist = sm.ServiceHistory(str(tmp_path / "h.json"))
    hist.record("Spooler", "auto", "manual")
    hist.record("Spooler", "manual", "disabled")
    assert len(hist.active()) == 1 and hist.active()[0]["new"] == "disabled"
