# Ký và phát hành Ravishton

OTA chỉ cài bản cập nhật khi **chữ ký Ed25519 của SHA256SUMS** và **SHA-256 của tệp** đều khớp.
Nếu thiếu khóa công khai hoặc thiếu chữ ký, OTA bị tắt (fail-closed).

## 1. Tạo cặp khóa (một lần, trên máy an toàn)
```
python tools/sign_release.py keygen
```
- Dòng **PUBLIC** dán vào `app/core/trust.py` → `RELEASE_PUBLIC_KEY_B64`, commit bình thường.
- Dòng **PRIVATE** lưu vào GitHub: *Settings → Secrets and variables → Actions* → tên `RAVISHTON_RELEASE_KEY`.
- **Không bao giờ** commit khóa riêng. Sao lưu khóa riêng ở nơi an toàn: mất khóa = không phát hành được bản OTA tin cậy.

## 2. Phát hành
1. Tăng phiên bản (`app/core/__init__.py`, `package.json`, `installer.iss`, `Ravishton.bat`, CHANGELOG).
2. Đẩy tag `vX.Y.Z`. CI build, ký `SHA256SUMS` + `SHA256SUMS.sig`, rồi tạo GitHub Release.
3. Người dùng nhận bản cập nhật qua OTA sau khi chữ ký được kiểm tra.

## 3. Kiểm tra cục bộ
```
python -m pytest tests/test_trust.py
```
Kiểm thử đầu-cuối ký một thư mục tạm bằng khóa thử và xác nhận bộ xác thực chấp nhận bản gốc, từ chối bản bị sửa.

## Xoay khóa
Nếu nghi khóa riêng bị lộ: tạo cặp khóa mới, phát hành một bản mới được ký bằng khóa mới, và thông báo người dùng cài thủ công vì bản cũ chỉ tin khóa cũ.
