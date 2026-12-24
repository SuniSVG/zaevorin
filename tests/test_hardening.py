"""Kiểm thử các lớp gia cố: manifest cách ly, chống đổi tệp giữa chừng, OTA giới hạn dung lượng,
allowlist heuristic và tự loại trừ file của chính app. Chạy được trên Linux/macOS."""

import base64
import io
import json
import os
import subprocess
import sys

import pytest
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey

from core import trust, updater
from core.security import quarantine as qmod
from core.security.allowlist import Allowlist
from core.security.engine import ScanEngine, ScanOptions
from core.security.quarantine import Quarantine, QuarantineError, _restore_target_problem
from core.security.threat_scan import EICAR_SIGNATURE

TOOLS = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tools")


def _quarantine_one(tmp_path, name="a.bin", content=b"payload"):
    src = tmp_path / name
    src.write_bytes(content)
    q = Quarantine(str(tmp_path / "qdir"))
    m = q.quarantine(str(src), reason="t")
    return q, m, src


# ---------- Manifest cách ly không được tin tưởng ----------

def test_manifest_pointing_outside_store_is_rejected(tmp_path):
    q, m, _ = _quarantine_one(tmp_path)
    mp = tmp_path / "qdir" / (m["id"] + qmod.MANIFEST_SUFFIX)
    data = json.loads(mp.read_text(encoding="utf-8"))
    data["stored_as"] = "../../victim.txt"
    mp.write_text(json.dumps(data), encoding="utf-8")
    victim = tmp_path / "victim.txt"
    victim.write_text("keep me", encoding="utf-8")

    with pytest.raises(QuarantineError, match="không hợp lệ"):
        q.restore(m["id"])
    with pytest.raises(QuarantineError, match="không hợp lệ"):
        q.delete(m["id"])
    assert victim.read_text(encoding="utf-8") == "keep me"
    assert q.list() == []  # manifest hỏng không được hiển thị như mục hợp lệ


def test_manifest_relative_original_path_is_rejected(tmp_path):
    q, m, _ = _quarantine_one(tmp_path)
    mp = tmp_path / "qdir" / (m["id"] + qmod.MANIFEST_SUFFIX)
    data = json.loads(mp.read_text(encoding="utf-8"))
    data["original_path"] = "relative/where.bin"
    mp.write_text(json.dumps(data), encoding="utf-8")
    with pytest.raises(QuarantineError, match="đường dẫn gốc"):
        q.restore(m["id"])


def test_restore_target_policy_blocks_startup_and_system_locations():
    root = "/tmp/ravishton-qroot-not-used"
    startup = r"C:\Users\me\AppData\Roaming\Microsoft\Windows\Start Menu\Programs\Startup\evil.exe"
    system = r"C:\Windows\System32\evil.dll"
    assert _restore_target_problem(startup, root)
    assert _restore_target_problem(system, root)
    assert _restore_target_problem(r"C:\Users\me\Downloads\invoice.pdf.exe", root) is None


# ---------- Tệp đổi giữa lúc quét và lúc cách ly ----------

def test_quarantine_refuses_when_size_changed_since_scan(tmp_path):
    src = tmp_path / "s.bin"
    src.write_bytes(b"abc")
    st = os.stat(src)
    q = Quarantine(str(tmp_path / "qdir"))
    with pytest.raises(QuarantineError, match="đã thay đổi"):
        q.quarantine(str(src), reason="t", expected_size=st.st_size + 1)
    assert src.exists()  # không có gì bị di chuyển khi từ chối


def test_quarantine_accepts_matching_scan_fingerprint(tmp_path):
    src = tmp_path / "s.bin"
    src.write_bytes(b"abc")
    st = os.stat(src)
    q = Quarantine(str(tmp_path / "qdir"))
    m = q.quarantine(str(src), reason="t", expected_size=st.st_size, expected_mtime_ns=st.st_mtime_ns)
    assert m["sha256"] and not src.exists()


# ---------- OTA: giới hạn dung lượng và dọn dẹp ----------

class _FakeResp:
    def __init__(self, data: bytes):
        self._buf = io.BytesIO(data)

    def read(self, n=-1):
        return self._buf.read(n)

    def __enter__(self):
        return self

    def __exit__(self, *exc):
        return False


def test_ota_rejects_download_larger_than_declared_size(tmp_path, monkeypatch):
    sk = Ed25519PrivateKey.generate()
    pub = base64.b64encode(sk.public_key().public_bytes(serialization.Encoding.Raw, serialization.PublicFormat.Raw)).decode()

    monkeypatch.setattr(updater, "_fetch", lambda url, cur, limit=None: b"sums" if "sums" in url else b"sig")
    monkeypatch.setattr(updater.urllib.request, "urlopen", lambda req, timeout=None: _FakeResp(b"A" * 100))

    session = tmp_path / "ota-session"

    def fake_mkdtemp(prefix=""):
        session.mkdir()
        return str(session)

    monkeypatch.setattr(updater.tempfile, "mkdtemp", fake_mkdtemp)
    info = {
        "asset_url": "https://example.invalid/a.exe",
        "sums_url": "https://example.invalid/sums",
        "sig_url": "https://example.invalid/sig",
        "asset_name": "a.exe",
        "asset_size": 10,
    }
    with pytest.raises(ValueError, match="dung lượng|lớn hơn"):
        updater.download_release_asset(info, key_b64=pub)
    assert not session.exists(), "Thư mục tải về phải bị xóa khi xác thực thất bại"


def test_ota_download_path_is_random_not_asset_name(tmp_path, monkeypatch):
    # Đường dẫn trên đĩa không được dùng tên asset cố định (tránh bị chiếm trước trong thư mục tạm).
    path = updater._private_download_path("Ravishton.exe")
    assert os.path.basename(path) != "Ravishton.exe"
    assert os.path.basename(path).endswith(".exe")
    assert len(os.path.basename(path)) == 32 + 4
    os.rmdir(os.path.dirname(path))


# ---------- Allowlist và tự loại trừ cho heuristic ----------

def test_allowlist_roundtrip_and_engine_honours_it(tmp_path):
    scan = tmp_path / "scan"
    scan.mkdir()
    f = scan / "sample.txt"
    f.write_text(EICAR_SIGNATURE, encoding="ascii")
    store = str(tmp_path / "al.json")
    al = Allowlist(store)

    def run():
        rep = ScanEngine().run(ScanOptions(targets=[str(scan)], hidden=False, secrets=False, allowlist=al))
        return [x["rule"] for x in rep["findings"]]

    assert "eicar_test" in run()
    digest = al.add_file(str(f))
    assert "eicar_test" not in run()

    reloaded = Allowlist(store)
    assert reloaded.contains_file(str(f))
    assert reloaded.list() == [digest]
    # Sửa một byte là mã băm khác: tệp lại được quét bình thường
    f.write_text(EICAR_SIGNATURE + " ", encoding="ascii")
    assert "eicar_test" in run()


def test_engine_skips_files_in_self_dirs(tmp_path):
    scan = tmp_path / "scan"
    scan.mkdir()
    (scan / "sample.txt").write_text(EICAR_SIGNATURE, encoding="ascii")
    rep = ScanEngine().run(ScanOptions(targets=[str(scan)], hidden=False, secrets=False, self_dirs=[str(scan)]))
    assert not any(x["rule"] == "eicar_test" for x in rep["findings"])


def test_allowlist_ignores_malformed_entries(tmp_path):
    store = tmp_path / "al.json"
    store.write_text(json.dumps({"sha256": ["not-a-hash", "A" * 64, 5]}), encoding="utf-8")
    al = Allowlist(str(store))
    assert al.list() == []  # chỉ chấp nhận đúng 64 ký tự hex thường


# ---------- Kiểm khóa trước khi phát hành ----------

def test_release_key_check_fails_when_public_key_not_configured():
    # trust.py được giữ với khóa trống: script phải dừng, không được coi là "đã kiểm".
    env = {**os.environ, "RAVISHTON_RELEASE_KEY": base64.b64encode(os.urandom(32)).decode()}
    out = subprocess.run([sys.executable, os.path.join(TOOLS, "check_release_key.py")],
                         env=env, capture_output=True, text=True)
    assert out.returncode != 0
    assert "trống" in (out.stderr + out.stdout)
