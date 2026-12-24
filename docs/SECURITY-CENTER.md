# Trung tâm bảo mật Ravishton — kiến trúc

## Các module (`app/core/security/`)

| Module | Vai trò |
|---|---|
| `findings.py` | Mô hình `Finding` dùng chung; che giá trị bí mật (`mask_secret`) và dấu vân tay SHA-256 rút gọn. |
| `fsutil.py` | Duyệt thư mục an toàn (không theo symlink/junction, bỏ `node_modules`, `.git`…), entropy, thuộc tính ẩn, liệt kê ADS. |
| `threat_scan.py` | Heuristic virus: vị trí đáng ngờ, script mã hóa, macro, đóng gói, EICAR. |
| `hidden_scan.py` | Đuôi kép, thực thi giả dạng tài liệu (đọc header `MZ`), tệp ẩn, ADS, `autorun.inf`. |
| `secrets_scan.py` | Mẫu regex theo nhà cung cấp + gán biến nhạy cảm (có lọc placeholder), tệp nhạy cảm theo tên. |
| `defender.py` | Gọi `MpCmdRun.exe -Scan -ScanType 3 -File` và đọc mã thoát (0 sạch, 2 có mối đe dọa). |
| `quarantine.py` | Kho cách ly: đổi đuôi `.quarantined`, manifest JSON, kiểm SHA-256 trước khi khôi phục, không ghi đè. |
| `engine.py` | Một lần duyệt cây, chạy đồng thời các module, gom kết quả, sắp theo mức độ, đếm lỗi thay vì nuốt. |

## Nguyên tắc an toàn

1. **Quét chỉ đọc.** Không có bước nào của quét thay đổi hay xóa tệp.
2. **Cách ly thay vì xóa.** Xóa vĩnh viễn chỉ khi người dùng gõ xác nhận.
3. **Không lộ bí mật.** Giá trị đầy đủ không bao giờ được đưa vào báo cáo, log hay giao diện.
4. **Phân vùng quyền cách ly.** `make_quarantine_guard` luôn chặn Windows, Program Files, `.ssh`, cookie, login data; cho phép cách ly trong Downloads/Desktop/Temp/Startup.
5. **Fail-closed.** Cập nhật OTA từ chối khi thiếu SHA-256; gỡ cài đặt không dùng shell.

## Kiểm thử

- `tests/test_security.py` (30 kiểm thử) chạy trên Linux trong CI (`test-security-core`).
- Các phần chỉ có trên Windows (ADS qua `FindFirstStreamW`, Defender, pywebview) cần kiểm thử thủ công trên Windows trước khi phát hành.
