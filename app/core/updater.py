"""Kiểm tra & cập nhật OTA từ GitHub Releases. Chỉ cài khi chữ ký Ed25519 và SHA-256 đều hợp lệ (fail-closed)."""

import json
import os
import re
import shutil
import tempfile
import urllib.request
import uuid
from typing import Optional

from . import REPO_SLUG, VERSION
from . import trust


def _ver_tuple(s: str) -> tuple:
    return tuple(int(x) for x in s.lstrip("vV").split(".") if x.isdigit())


def _fetch(url: str, current: str, limit: Optional[int] = None) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": f"Ravishton/{current}"})
    with urllib.request.urlopen(req, timeout=120) as resp:
        return resp.read() if limit is None else resp.read(limit)


def _trust_message(key_ready: bool, has_sig: bool) -> str:
    if not key_ready:
        return "OTA đã tắt: chưa cấu hình khóa phát hành."
    if not has_sig:
        return "Bản này không có chữ ký phát hành; không thể cài tự động."
    return "Sẵn sàng xác thực chữ ký."


def check_latest_release(current: str = VERSION) -> dict:
    url = f"https://api.github.com/repos/{REPO_SLUG}/releases/latest"
    try:
        data = json.loads(_fetch(url, current, limit=2_000_000).decode("utf-8", "replace"))
    except Exception as e:
        return {"ok": False, "current": current, "error": str(e)}

    tag = str(data.get("tag_name") or "")
    avail = _ver_tuple(tag) > _ver_tuple(current)
    assets = data.get("assets") or []
    by_name = {str(a.get("name", "")): a for a in assets}
    exe_asset = next((a for a in assets if str(a.get("name", "")).lower().endswith(".exe")), None)
    sums = by_name.get(trust.SUMS_NAME)
    sig = by_name.get(trust.SIG_NAME)
    key_ready = trust.load_public_key(trust.RELEASE_PUBLIC_KEY_B64) is not None
    return {
        "ok": True,
        "current": current,
        "latest": tag.lstrip("vV"),
        "tag": tag,
        "update_available": avail,
        "release_url": data.get("html_url") or f"https://github.com/{REPO_SLUG}/releases/latest",
        "asset_name": exe_asset.get("name") if exe_asset else "",
        "asset_url": exe_asset.get("browser_download_url") if exe_asset else "",
        "asset_size": exe_asset.get("size") if exe_asset else 0,
        "sums_url": sums.get("browser_download_url") if sums else "",
        "sig_url": sig.get("browser_download_url") if sig else "",
        "trusted": bool(key_ready and sums and sig and exe_asset),
        "trust_message": _trust_message(key_ready, bool(sums and sig)),
    }


# Trần cứng cho bản cập nhật, phòng trường hợp metadata GitHub khai sai dung lượng.
MAX_UPDATE_BYTES = 512 * 1024 * 1024


def _private_download_path(name: str) -> str:
    """Thư mục riêng (quyền 0700 trên POSIX, %TEMP% theo người dùng trên Windows), tên tệp ngẫu nhiên.

    Không dùng tên cố định trong thư mục tạm chung: kẻ khác có thể chiếm trước đường dẫn đó (TOCTOU).
    """
    folder = tempfile.mkdtemp(prefix="ravishton-ota-")
    # Tên gốc của asset chỉ dùng để tra SHA256SUMS; tệp trên đĩa luôn có tên ngẫu nhiên, đuôi .exe.
    return os.path.join(folder, uuid.uuid4().hex + ".exe")


def download_release_asset(info: dict, key_b64: Optional[str] = None) -> str:
    """Tải và xác thực. Ném ValueError nếu bất kỳ bước xác thực nào không đạt; tệp không hợp lệ bị xóa.

    Tệp được tải vào thư mục riêng, dung lượng bị chặn theo asset_size đã khai (và trần cứng),
    và chỉ trả về đường dẫn khi chữ ký SHA256SUMS và SHA-256 của tệp đều khớp.
    """
    key = trust.load_public_key(key_b64 if key_b64 is not None else trust.RELEASE_PUBLIC_KEY_B64)
    if key is None:
        raise ValueError("OTA đã tắt: chưa cấu hình khóa phát hành tin cậy.")
    if not info.get("asset_url") or not info.get("sums_url") or not info.get("sig_url"):
        raise ValueError("Bản phát hành thiếu SHA256SUMS hoặc chữ ký. Từ chối cập nhật.")

    sums_bytes = _fetch(info["sums_url"], VERSION, limit=1_000_000)
    sig_b64 = _fetch(info["sig_url"], VERSION, limit=1_000).decode("ascii", "replace")

    name = os.path.basename(info.get("asset_name") or "Ravishton-Update.exe")
    declared = info.get("asset_size")
    cap = MAX_UPDATE_BYTES
    if isinstance(declared, int) and declared > 0:
        cap = min(cap, declared)

    dest = _private_download_path(name)
    folder = os.path.dirname(dest)
    try:
        req = urllib.request.Request(info["asset_url"], headers={"User-Agent": f"Ravishton/{VERSION}"})
        written = 0
        with urllib.request.urlopen(req, timeout=300) as resp, open(dest, "wb") as out:
            while True:
                chunk = resp.read(65536)
                if not chunk:
                    break
                written += len(chunk)
                if written > cap:
                    raise ValueError("Tệp cập nhật lớn hơn dung lượng đã khai. Từ chối.")
                out.write(chunk)
        if isinstance(declared, int) and declared > 0 and written != declared:
            raise ValueError("Dung lượng tệp tải về không khớp metadata. Từ chối.")

        ok, msg = trust.verify_release_bundle(dest, name, sums_bytes, sig_b64, key)
        if not ok:
            raise ValueError(msg)
        return dest
    except BaseException:
        shutil.rmtree(folder, ignore_errors=True)
        raise
