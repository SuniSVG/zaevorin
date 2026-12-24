"""Kiểm thử Ravishton Security Center. Chạy được trên Linux/macOS (các tính năng riêng Windows được bỏ qua)."""

import json
import os
import random
import string

import pytest

from core.security.findings import mask_secret
from core.security.engine import ScanEngine, ScanOptions
from core.security.hidden_scan import double_extension, inspect_entry
from core.security.quarantine import Quarantine, QuarantineError
from core.security.secrets_scan import scan_text_lines, sensitive_file_finding
from core.security.threat_scan import EICAR_SIGNATURE, inspect_threat
from core.security.defender import find_mpcmdrun, scan_with_defender


def rnd(alphabet, n):
    rng = random.Random()
    return "".join(rng.choice(alphabet) for _ in range(n))


ALNUM = string.ascii_letters + string.digits


def rules_of(findings):
    return {f.rule for f in findings}


# ---------- Khóa bí mật ----------

def test_github_token_detected_and_masked():
    token = "ghp_" + rnd(ALNUM, 36)
    f = scan_text_lines([f"TOKEN = '{token}'"], "x.py")
    hit = [x for x in f if x.rule == "github_token"]
    assert len(hit) == 1
    assert hit[0].severity == "critical"
    assert hit[0].line == 1
    assert token not in hit[0].evidence, "Không được hiển thị toàn bộ bí mật"
    assert hit[0].evidence.startswith(token[:4])


def test_private_key_header_detected():
    f = scan_text_lines(["-----BEGIN OPENSSH PRIVATE KEY-----"], "id")
    assert "private_key" in rules_of(f)


def test_generic_assignment_detected_but_placeholder_ignored():
    real = scan_text_lines(['password = "' + rnd(ALNUM, 16) + '"'], "a.env")
    assert "generic_assignment" in rules_of(real)
    fake = scan_text_lines(['api_key = "your_api_key_here"', 'secret = "changeme"'], "a.env")
    assert not rules_of(fake)


def test_env_placeholder_not_flagged():
    assert not scan_text_lines(['password = os.environ["PW"]'], "a.py")


def test_mask_never_reveals_full_value():
    v = "abcdefghijklmnop"
    assert v not in mask_secret(v)
    assert mask_secret("short") and "short" not in mask_secret("short")


def test_sensitive_file_names():
    assert sensitive_file_finding("/p/.env").rule == "dotenv_file"
    assert sensitive_file_finding("/p/.env.example") is None
    assert sensitive_file_finding("/home/u/.ssh/id_ed25519").rule == "ssh_private_key"
    assert sensitive_file_finding("/home/u/.ssh/id_ed25519.pub") is None
    assert sensitive_file_finding("/p/cert.pfx").rule == "keystore_file"
    assert sensitive_file_finding("/p/main.py") is None


# ---------- Tệp ẩn / giả mạo ----------

def test_double_extension():
    assert double_extension("invoice.pdf.exe") == ".exe"
    assert double_extension("photo.jpg.scr") == ".scr"
    assert double_extension("report.pdf") is None
    assert double_extension("setup.exe") is None
    assert double_extension("app.v2.exe") is None  # v2 không phải đuôi tài liệu


def test_disguised_executable_detected(tmp_path):
    p = tmp_path / "Hoa don.pdf"
    p.write_bytes(b"MZ" + b"\x00" * 200)
    f = inspect_entry(str(p), os.stat(p))
    assert "disguised_executable" in rules_of(f)
    assert any(x.severity == "critical" for x in f)


def test_real_pdf_not_flagged(tmp_path):
    p = tmp_path / "ok.pdf"
    p.write_bytes(b"%PDF-1.7\n...")
    assert not inspect_entry(str(p), os.stat(p))


def test_double_extension_file_flagged(tmp_path):
    p = tmp_path / "invoice.pdf.exe"
    p.write_bytes(b"MZ")
    assert "double_extension" in rules_of(inspect_entry(str(p), os.stat(p)))


def test_autorun_inf(tmp_path):
    p = tmp_path / "autorun.inf"
    p.write_text("[autorun]\nopen=virus.exe\n")
    assert "autorun_inf" in rules_of(inspect_entry(str(p), os.stat(p)))


# ---------- Phát hiện virus heuristic ----------

def test_eicar_test_file_detected(tmp_path):
    p = tmp_path / "eicar.com"
    p.write_text(EICAR_SIGNATURE)
    f = inspect_threat(str(p), p.stat().st_size)
    assert "eicar_test" in rules_of(f)
    assert all(x.severity == "info" for x in f)


def test_eicar_signature_not_stored_verbatim_in_source():
    # Chuỗi EICAR không được xuất hiện nguyên vẹn trong mã nguồn (tránh bị diệt virus đánh dấu repo)
    src = open(os.path.join(os.path.dirname(__file__), "..", "app", "core", "security", "threat_scan.py"),
               encoding="utf-8").read()
    assert "EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*" not in src


def test_obfuscated_powershell_in_downloads(tmp_path):
    d = tmp_path / "Downloads"
    d.mkdir()
    p = d / "update.ps1"
    blob = "A" * 260
    p.write_text(f"powershell -enc {blob}\n")
    f = inspect_threat(str(p), p.stat().st_size)
    assert "obfuscated_script" in rules_of(f)


def test_base64_plus_iex_detected(tmp_path):
    p = tmp_path / "x.ps1"
    p.write_text("$b = [Convert]::FromBase64String('aGk=')\nInvoke-Expression $b\n")
    assert "obfuscated_script" in rules_of(inspect_threat(str(p), p.stat().st_size))


def test_exe_in_temp_flagged(tmp_path):
    t = tmp_path / "Temp"
    t.mkdir()
    p = t / "helper.exe"
    p.write_bytes(b"MZ" + b"\x01" * 64)
    assert "exec_in_temp_or_public" in rules_of(inspect_threat(str(p), p.stat().st_size))


def test_clean_text_file_no_threat(tmp_path):
    p = tmp_path / "notes.txt"
    p.write_text("hôm nay trời đẹp")
    assert not inspect_threat(str(p), p.stat().st_size)


# ---------- Cách ly ----------

def test_quarantine_roundtrip(tmp_path):
    src = tmp_path / "bad.exe"
    src.write_bytes(b"MZ" + b"payload" * 10)
    q = Quarantine(str(tmp_path / "qdir"))
    m = q.quarantine(str(src), reason="test", rule="r", severity="high")
    assert not src.exists()
    stored = tmp_path / "qdir" / m["stored_as"]
    assert stored.suffix == ".quarantined", "Tệp cách ly không được có đuôi thực thi"
    items = q.list()
    assert items and items[0]["present"] is True
    res = q.restore(m["id"])
    assert os.path.isfile(res["restored_to"])
    assert q.list() == []


def test_quarantine_refuses_tampered_file(tmp_path):
    src = tmp_path / "a.bin"
    src.write_bytes(b"original")
    q = Quarantine(str(tmp_path / "qdir"))
    m = q.quarantine(str(src), reason="t")
    (tmp_path / "qdir" / m["stored_as"]).write_bytes(b"tampered")
    with pytest.raises(QuarantineError, match="SHA-256"):
        q.restore(m["id"])


def test_quarantine_respects_shield(tmp_path):
    src = tmp_path / "keep.exe"
    src.write_bytes(b"MZ")
    q = Quarantine(str(tmp_path / "qdir"), is_protected=lambda p: True)
    with pytest.raises(QuarantineError, match="Khiên"):
        q.quarantine(str(src), reason="t")
    assert src.exists()


def test_restore_never_overwrites(tmp_path):
    src = tmp_path / "doc.bin"
    src.write_bytes(b"one")
    q = Quarantine(str(tmp_path / "qdir"))
    m = q.quarantine(str(src), reason="t")
    src.write_bytes(b"new file in place")
    res = q.restore(m["id"])
    assert res["restored_to"] != str(src)
    assert src.read_bytes() == b"new file in place"


def test_invalid_quarantine_id_rejected(tmp_path):
    q = Quarantine(str(tmp_path / "qdir"))
    with pytest.raises(QuarantineError):
        q.restore("../../etc/passwd")


# ---------- Bộ điều phối quét ----------

def test_engine_end_to_end(tmp_path):
    root = tmp_path / "Downloads"
    (root / "sub").mkdir(parents=True)
    token = "ghp_" + rnd(ALNUM, 36)
    (root / "sub" / "config.py").write_text(f'TOKEN = "{token}"\n')
    (root / "invoice.pdf.exe").write_bytes(b"MZ")
    (root / ".env").write_text("A=1\n")
    (root / "readme.md").write_text("hello")
    (root / "node_modules").mkdir()
    (root / "node_modules" / "bad.py").write_text(f'T = "{token}"\n')  # phải bị bỏ qua

    eng = ScanEngine()
    rep = eng.run(ScanOptions(targets=[str(root)]))
    kinds = {f["rule"] for f in rep["findings"]}
    assert "github_token" in kinds
    assert "double_extension" in kinds
    assert "dotenv_file" in kinds
    assert all("node_modules" not in f["path"] for f in rep["findings"])
    assert rep["findings"][0]["severity"] == "critical", "Kết quả phải được sắp xếp theo mức độ"
    assert rep["counts"]["critical"] >= 1
    assert rep["defender"]["status"] == "not_requested"


def test_engine_cancel_stops_early(tmp_path):
    for i in range(50):
        (tmp_path / f"f{i}.txt").write_text("x")
    eng = ScanEngine(cancelled=lambda: True)
    rep = eng.run(ScanOptions(targets=[str(tmp_path)]))
    assert rep["cancelled"] is True
    assert rep["files_scanned"] <= 1


def test_engine_reports_missing_target_instead_of_silent(tmp_path):
    rep = ScanEngine().run(ScanOptions(targets=[str(tmp_path / "nope")]))
    assert rep["errors"] >= 1
    assert rep["error_samples"]


def test_report_is_json_serializable(tmp_path):
    (tmp_path / "a.txt").write_text(f'key = "{"AKIA" + "Q" * 16}"')
    rep = ScanEngine().run(ScanOptions(targets=[str(tmp_path)]))
    json.dumps(rep, ensure_ascii=False)


def test_defender_unavailable_on_non_windows():
    if os.name == "nt":
        pytest.skip("Chỉ kiểm thử trên nền tảng không phải Windows")
    assert find_mpcmdrun() is None
    status, findings = scan_with_defender("/tmp")
    assert status == "unavailable" and findings == []


# ---------- Hai lỗi bảo mật đã vá ----------

def test_updater_fails_closed_without_digest(tmp_path, monkeypatch):
    from core import updater
    called = {"net": False}

    def boom(*a, **k):
        called["net"] = True
        raise AssertionError("Không được tải khi thiếu SHA-256")

    monkeypatch.setattr(updater.urllib.request, "urlopen", boom)
    with pytest.raises(ValueError, match="tắt|SHA-256"):
        updater.download_release_asset({"asset_url": "https://example.invalid/x.exe", "digest": "", "asset_name": "x.exe"})
    with pytest.raises(ValueError):
        updater.download_release_asset({"asset_url": "https://example.invalid/x.exe", "digest": "md5:abc", "asset_name": "x.exe"}, key_b64="")
    assert called["net"] is False


def test_split_command_line_has_no_shell_semantics():
    from core.common import split_command_line
    if os.name != "nt":
        out = split_command_line('"/opt/app/unins.exe" /SILENT "a b"')
        assert out == ["/opt/app/unins.exe", "/SILENT", "a b"]
        # Ký tự shell không được thực thi như lệnh: '&&' chỉ là một tham số
        assert split_command_line("prog.exe && calc") == ["prog.exe", "&&", "calc"]


def test_guard_allows_malware_in_downloads_but_blocks_system_and_credentials():
    from core.security.quarantine import make_quarantine_guard
    shield_says_protected = lambda p: True  # Khiên coi Downloads là vùng được bảo vệ khi dọn dẹp
    guard = make_quarantine_guard(shield_says_protected)
    assert guard("C:\\Users\\me\\Downloads\\invoice.pdf.exe") is False
    assert guard("C:\\Users\\me\\Desktop\\x.exe") is False
    assert guard("C:\\Windows\\System32\\cmd.exe") is True
    assert guard("C:\\Program Files\\App\\a.exe") is True
    assert guard("C:\\Users\\me\\.ssh\\id_ed25519") is True
    assert guard("C:\\Users\\me\\AppData\\Local\\Google\\Chrome\\User Data\\Default\\Cookies") is True
    unprotected = make_quarantine_guard(lambda p: False)
    assert unprotected("C:\\Users\\me\\Music\\a.exe") is False
