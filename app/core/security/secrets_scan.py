"""Phát hiện khóa API / mật khẩu / khóa riêng tư bị lộ trong tệp văn bản.

Nguyên tắc: không bao giờ lưu hay hiển thị toàn bộ bí mật; chỉ hiển thị dạng che (mask) và
dấu vân tay SHA-256 rút gọn để người dùng nhận diện và xoay khóa.
"""

from __future__ import annotations

import os
import re
from typing import Iterable, List, Optional, Tuple

from .findings import Finding, fingerprint, mask_secret
from .fsutil import BINARY_EXTS, is_binary_sample, read_head, shannon_entropy

MAX_FILE_BYTES = 2 * 1024 * 1024
MAX_LINE_CHARS = 4000

# (mã luật, regex, mức độ, tiêu đề, lời khuyên)
PATTERNS: List[Tuple[str, re.Pattern, str, str, str]] = [
    ("private_key", re.compile(r"-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP |ENCRYPTED )?PRIVATE KEY(?: BLOCK)?-----"),
     "critical", "Khóa riêng tư (private key) bị lộ", "Xóa khỏi thư mục, coi như đã lộ và tạo cặp khóa mới."),
    ("aws_access_key", re.compile(r"\b(?:AKIA|ASIA)[0-9A-Z]{16}\b"),
     "high", "AWS Access Key ID", "Vô hiệu hóa khóa trong IAM và tạo khóa mới."),
    ("aws_secret", re.compile(r"(?i)aws_?secret_?access_?key\s*[:=]\s*['\"]?([A-Za-z0-9/+=]{40})\b"),
     "critical", "AWS Secret Access Key", "Thu hồi ngay trong IAM; kiểm tra CloudTrail xem đã bị dùng chưa."),
    ("github_token", re.compile(r"\bgh[pousr]_[A-Za-z0-9]{36}\b"),
     "critical", "GitHub token", "Thu hồi token tại github.com/settings/tokens và kiểm tra nhật ký truy cập."),
    ("github_fine_pat", re.compile(r"\bgithub_pat_[A-Za-z0-9_]{22,255}\b"),
     "critical", "GitHub fine-grained token", "Thu hồi token tại github.com/settings/tokens."),
    ("google_api_key", re.compile(r"\bAIza[0-9A-Za-z\-_]{35}\b"),
     "high", "Google API key", "Hạn chế khóa theo API/IP và tạo khóa mới trong Google Cloud Console."),
    ("stripe_live", re.compile(r"\b(?:sk|rk)_live_[0-9A-Za-z]{24,}\b"),
     "critical", "Stripe live secret key", "Roll khóa trong Stripe Dashboard ngay lập tức."),
    ("slack_token", re.compile(r"\bxox[abprs]-[0-9A-Za-z\-]{10,}\b"),
     "high", "Slack token", "Thu hồi ứng dụng/token trong Slack API console."),
    ("anthropic_key", re.compile(r"\bsk-ant-(?:api|oat)\d{2}-[A-Za-z0-9_\-]{80,}"),
     "critical", "Anthropic API key", "Vô hiệu hóa khóa trong Console và tạo khóa mới."),
    ("openai_key", re.compile(r"\bsk-(?:proj-)?[A-Za-z0-9_\-]{32,}\b"),
     "high", "OpenAI API key", "Thu hồi khóa tại platform.openai.com và tạo khóa mới."),
    ("discord_webhook", re.compile(r"https://discord(?:app)?\.com/api/webhooks/\d+/[\w\-]+"),
     "high", "Discord webhook URL", "Xóa webhook và tạo lại; ai có URL đều đăng được tin nhắn."),
    ("db_url_credentials", re.compile(r"\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis|amqp)://[^:\s/@]+:[^@\s]{3,}@"),
     "high", "Chuỗi kết nối cơ sở dữ liệu có mật khẩu", "Đổi mật khẩu DB và chuyển sang biến môi trường."),
    ("jwt", re.compile(r"\beyJ[A-Za-z0-9_\-]{10,}\.eyJ[A-Za-z0-9_\-]{10,}\.[A-Za-z0-9_\-]{10,}\b"),
     "medium", "JSON Web Token (JWT)", "Nếu token còn hạn, thu hồi phiên đăng nhập liên quan."),
]

# Gán biến kiểu password = "...", api_key: '...'
GENERIC_ASSIGN_RE = re.compile(
    r"(?i)\b(password|passwd|pwd|secret|api[_\-]?key|apikey|access[_\-]?token|auth[_\-]?token|client[_\-]?secret)\b"
    r"\s*[:=]\s*['\"]([^'\"\s]{8,200})['\"]"
)
PLACEHOLDER_HINTS = (
    "example", "your", "your_", "xxxx", "<", "${", "{{", "changeme", "placeholder", "dummy",
    "redacted", "sample", "todo", "***", "process.env", "os.environ", "getenv", "null", "none",
)

SENSITIVE_FILE_RULES = [
    # (điều kiện tên, mức độ, mã, tiêu đề, lời khuyên)
    ("env", "medium", "dotenv_file", "Tệp .env có thể chứa bí mật",
     "Không commit .env lên git; thêm vào .gitignore."),
    ("id_key", "high", "ssh_private_key", "Khóa SSH riêng tư",
     "Không chia sẻ; đặt quyền truy cập chỉ cho chính bạn."),
    ("keystore", "medium", "keystore_file", "Kho khóa / chứng chỉ (pem, p12, pfx, kdbx)",
     "Đảm bảo không nằm trong thư mục đồng bộ hoặc repo công khai."),
    ("git_credentials", "high", "git_credentials", "Tệp lưu mật khẩu Git dạng văn bản",
     "Xóa và dùng Git Credential Manager thay thế."),
    ("cloud_credentials", "high", "cloud_credentials", "Tệp thông tin xác thực đám mây",
     "Thu hồi khóa trong bảng điều khiển nhà cung cấp nếu tệp đã bị chia sẻ."),
]


def _sensitive_file_rule(name: str) -> Optional[Tuple[str, str, str, str]]:
    low = name.lower()
    if low in {".env", ".env.local", ".env.production", ".env.development"} or (
        low.startswith(".env.") and not any(x in low for x in ("example", "sample", "template", "dist"))
    ):
        return SENSITIVE_FILE_RULES[0][1:]
    if low.startswith("id_") and not low.endswith(".pub") and "." not in low[3:]:
        return SENSITIVE_FILE_RULES[1][1:]
    if low.endswith((".pem", ".p12", ".pfx", ".kdbx", ".jks", ".keystore")) and not low.endswith(".pub.pem"):
        return SENSITIVE_FILE_RULES[2][1:]
    if low in {".git-credentials"}:
        return SENSITIVE_FILE_RULES[3][1:]
    if low in {"credentials.json", "credentials", "service-account.json"} or low.startswith("service-account"):
        return SENSITIVE_FILE_RULES[4][1:]
    return None


def sensitive_file_finding(path: str) -> Optional[Finding]:
    rule = _sensitive_file_rule(os.path.basename(path))
    if not rule:
        return None
    sev, code, title, advice = rule
    return Finding(kind="sensitive_file", severity=sev, rule=code, title=title, path=path, advice=advice)


def _looks_like_secret(value: str) -> bool:
    low = value.lower()
    if any(h in low for h in PLACEHOLDER_HINTS):
        return False
    has_digit = any(c.isdigit() for c in value)
    has_alpha = any(c.isalpha() for c in value)
    return (has_digit and has_alpha) or shannon_entropy(value.encode()) >= 3.3


def scan_text_lines(lines: Iterable[str], path: str) -> List[Finding]:
    """Quét từng dòng văn bản, trả về các phát hiện (đã che giấu giá trị)."""
    findings: List[Finding] = []
    seen_keys: set = set()
    for lineno, raw in enumerate(lines, start=1):
        line = raw[:MAX_LINE_CHARS]
        for code, rx, sev, title, advice in PATTERNS:
            for m in rx.finditer(line):
                value = m.group(1) if m.lastindex else m.group(0)
                key = (code, lineno, fingerprint(value))
                if key in seen_keys:
                    continue
                seen_keys.add(key)
                findings.append(Finding(
                    kind="secret", severity=sev, rule=code, title=title, path=path, line=lineno,
                    evidence=mask_secret(value), advice=advice,
                    extra={"fingerprint": fingerprint(value)},
                ))
        for m in GENERIC_ASSIGN_RE.finditer(line):
            name, value = m.group(1), m.group(2)
            if not _looks_like_secret(value):
                continue
            key = ("generic", lineno, fingerprint(value))
            if key in seen_keys:
                continue
            seen_keys.add(key)
            findings.append(Finding(
                kind="secret", severity="medium", rule="generic_assignment",
                title=f"Giá trị gán cứng cho '{name}'", path=path, line=lineno,
                evidence=mask_secret(value),
                advice="Chuyển giá trị sang biến môi trường hoặc kho bí mật; xoay khóa nếu đã đẩy lên git.",
                extra={"fingerprint": fingerprint(value)},
            ))
    return findings


def scan_secrets_in_file(path: str, size: int) -> List[Finding]:
    """Quét một tệp. Bỏ qua tệp nhị phân, tệp quá lớn hoặc đuôi nhị phân đã biết."""
    if size > MAX_FILE_BYTES or size == 0:
        return []
    if os.path.splitext(path)[1].lower() in BINARY_EXTS:
        return []
    head = read_head(path, 4096)
    if is_binary_sample(head):
        return []
    with open(path, "r", encoding="utf-8", errors="replace") as fh:
        return scan_text_lines(fh, path)
