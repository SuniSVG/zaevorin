"""Kiểm thử xác thực bản phát hành: chữ ký Ed25519 + SHA-256. Dùng khóa tạm, không cần khóa thật."""

import base64
import hashlib
import os

import pytest
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey

from core import trust, updater


@pytest.fixture
def keys():
    sk = Ed25519PrivateKey.generate()
    pub = sk.public_key().public_bytes(serialization.Encoding.Raw, serialization.PublicFormat.Raw)
    return sk, base64.b64encode(pub).decode(), trust.load_public_key(base64.b64encode(pub).decode())


def make_release(tmp_path, sk, content=b"MZ-fake-binary"):
    exe = tmp_path / "Ravishton.exe"
    exe.write_bytes(content)
    digest = hashlib.sha256(content).hexdigest()
    sums = f"{digest}  Ravishton.exe\n".encode()
    sig = base64.b64encode(sk.sign(sums)).decode()
    return str(exe), sums, sig


def test_valid_release_passes(tmp_path, keys):
    sk, _, pub = keys
    exe, sums, sig = make_release(tmp_path, sk)
    ok, _ = trust.verify_release_bundle(exe, "Ravishton.exe", sums, sig, pub)
    assert ok is True


def test_tampered_binary_rejected(tmp_path, keys):
    sk, _, pub = keys
    exe, sums, sig = make_release(tmp_path, sk)
    open(exe, "wb").write(b"evil")
    ok, msg = trust.verify_release_bundle(exe, "Ravishton.exe", sums, sig, pub)
    assert ok is False and "không khớp" in msg


def test_tampered_checksums_rejected(tmp_path, keys):
    sk, _, pub = keys
    exe, sums, sig = make_release(tmp_path, sk)
    forged = sums.replace(b"  ", b"  ").replace(sums[:64], b"0" * 64)
    ok, msg = trust.verify_release_bundle(exe, "Ravishton.exe", forged, sig, pub)
    assert ok is False and "Chữ ký" in msg


def test_signature_from_other_key_rejected(tmp_path, keys):
    _, _, pub = keys
    attacker = Ed25519PrivateKey.generate()
    exe, sums, sig = make_release(tmp_path, attacker)
    ok, _ = trust.verify_release_bundle(exe, "Ravishton.exe", sums, sig, pub)
    assert ok is False


def test_missing_signature_rejected(tmp_path, keys):
    sk, _, pub = keys
    exe, sums, _ = make_release(tmp_path, sk)
    ok, _ = trust.verify_release_bundle(exe, "Ravishton.exe", sums, "", pub)
    assert ok is False


def test_asset_not_listed_rejected(tmp_path, keys):
    sk, _, pub = keys
    exe, sums, sig = make_release(tmp_path, sk)
    ok, msg = trust.verify_release_bundle(exe, "Other.exe", sums, sig, pub)
    assert ok is False and "Không có mã băm" in msg


def test_no_key_configured_disables_everything(tmp_path, keys):
    sk, _, _ = keys
    exe, sums, sig = make_release(tmp_path, sk)
    ok, msg = trust.verify_release_bundle(exe, "Ravishton.exe", sums, sig, None)
    assert ok is False and "tắt" in msg
    assert trust.load_public_key("") is None
    assert trust.load_public_key("not-base64!!") is None
    assert trust.load_public_key(base64.b64encode(b"short").decode()) is None


def test_parse_sha256sums_formats():
    text = ("a" * 64 + "  one.exe\n" + "B" * 64 + " *two.exe\n" + "bad line\n" + "c" * 10 + "  x.exe\n")
    out = trust.parse_sha256sums(text)
    assert out == {"one.exe": "a" * 64, "two.exe": "b" * 64}


def test_download_refuses_without_configured_key():
    info = {"asset_url": "https://x/a.exe", "sums_url": "https://x/s", "sig_url": "https://x/g", "asset_name": "a.exe"}
    with pytest.raises(ValueError, match="tắt"):
        updater.download_release_asset(info, key_b64="")


def test_download_refuses_when_signature_assets_missing():
    pub = base64.b64encode(os.urandom(32)).decode()
    info = {"asset_url": "https://x/a.exe", "sums_url": "", "sig_url": "", "asset_name": "a.exe"}
    with pytest.raises(ValueError, match="thiếu"):
        updater.download_release_asset(info, key_b64=pub)


def test_sign_tool_end_to_end(tmp_path, monkeypatch):
    """Công cụ ký (CI) -> bộ xác thực trong app: phải chấp nhận đúng bản đã ký, từ chối khi bị sửa."""
    import importlib.util
    spec = importlib.util.spec_from_file_location(
        "sign_release", os.path.join(os.path.dirname(__file__), "..", "tools", "sign_release.py"))
    tool = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(tool)

    sk = Ed25519PrivateKey.generate()
    seed = sk.private_bytes(serialization.Encoding.Raw, serialization.PrivateFormat.Raw, serialization.NoEncryption())
    pub = base64.b64encode(sk.public_key().public_bytes(serialization.Encoding.Raw, serialization.PublicFormat.Raw)).decode()
    monkeypatch.setenv("RAVISHTON_RELEASE_KEY", base64.b64encode(seed).decode())

    dist = tmp_path / "dist"
    dist.mkdir()
    (dist / "Ravishton.exe").write_bytes(b"release-binary")
    tool.sign(str(dist))

    sums = (dist / "SHA256SUMS").read_bytes()
    sig = (dist / "SHA256SUMS.sig").read_text().strip()
    key = trust.load_public_key(pub)
    ok, _ = trust.verify_release_bundle(str(dist / "Ravishton.exe"), "Ravishton.exe", sums, sig, key)
    assert ok is True

    (dist / "Ravishton.exe").write_bytes(b"tampered")
    ok, _ = trust.verify_release_bundle(str(dist / "Ravishton.exe"), "Ravishton.exe", sums, sig, key)
    assert ok is False
