# Checklist pháp lý và tuân thủ (dành cho chủ sở hữu, không công khai)

Tài liệu này liệt kê những việc cần làm để website tuân thủ pháp luật Việt Nam. Các văn bản trong `lib/legal-content.ts` là bản soạn thảo dựa trên hệ thống hiện tại, **không thay thế tư vấn của luật sư**. Trước khi công bố, hãy nhờ luật sư rà soát, đặc biệt các mục đánh dấu ⚠️.

## 1. Điền thông tin trước khi công bố (bắt buộc)

- [ ] Điền `LEGAL_ENTITY_NAME`, `LEGAL_TAX_CODE`, `LEGAL_ADDRESS`, `LEGAL_CONTACT_EMAIL`, `LEGAL_PRIVACY_EMAIL` trong Netlify. Nếu thiếu, trang sẽ hiển thị `[CHƯA CẤU HÌNH: …]`, và không nên công bố ở trạng thái đó.
- [ ] Tạo hộp thư riêng cho dữ liệu cá nhân và báo cáo bảo mật, ví dụ `privacy@…` (địa chỉ này cũng dùng cho tiêu đề `[BẢO MẬT]`).
- [ ] Mỗi khi đổi nội dung pháp lý có ý nghĩa, tăng `LEGAL_VERSION` trong `lib/legal.ts` để hệ thống ghi nhận lại sự đồng ý.

## 2. Bảo vệ dữ liệu cá nhân (Luật Bảo vệ dữ liệu cá nhân và văn bản hướng dẫn) ⚠️

- [ ] Lập **hồ sơ đánh giá tác động xử lý dữ liệu cá nhân** và nộp cơ quan chuyên trách về bảo vệ dữ liệu cá nhân theo thời hạn luật định.
- [ ] Lập **hồ sơ đánh giá tác động chuyển dữ liệu ra nước ngoài** vì Supabase và Netlify có thể lưu dữ liệu ngoài Việt Nam. Kiểm tra thời hạn nộp hiện hành.
- [ ] Xác định có thuộc diện bổ nhiệm **người phụ trách bảo vệ dữ liệu** không. Nếu có, cập nhật thông tin liên hệ trong chính sách.
- [ ] Ký **thỏa thuận xử lý dữ liệu** (data processing agreement) với Supabase, Netlify và đơn vị thanh toán khi tích hợp.
- [ ] Thiết lập quy trình xử lý yêu cầu của chủ thể dữ liệu (xem, sửa, xóa, rút đồng ý) trong thời hạn pháp luật quy định. Hiện đã có tự xuất và tự xóa tài khoản trong trang Tài khoản.
- [ ] Thông báo vi phạm dữ liệu cá nhân cho cơ quan có thẩm quyền và người bị ảnh hưởng trong **72 giờ** kể từ khi phát hiện, theo quy định hiện hành (xác nhận lại thời hạn). Chuẩn bị sẵn mẫu thông báo.
- [ ] **Đồng ý:** hiện đồng ý được ghi nhận khi đăng nhập, sau khi người dùng thấy thông báo ở footer. Nếu luật sư yêu cầu đồng ý tách biệt, thêm ô đồng ý bắt buộc trước khi đăng nhập.
- [ ] **Trẻ em:** chính sách yêu cầu sự đồng ý của cha mẹ với người dưới 16 tuổi. Hệ thống hiện không xác minh tuổi. Cân nhắc có bước xác nhận nếu cần.

## 3. An ninh mạng và an toàn thông tin ⚠️

- [ ] Kiểm tra nghĩa vụ **lưu trữ dữ liệu tại Việt Nam** và đặt văn phòng đại diện theo Luật An ninh mạng và Nghị định hướng dẫn. Điều này phụ thuộc loại dịch vụ, nên cần luật sư xác nhận. Nếu thuộc diện, cân nhắc chọn vùng dữ liệu Supabase phù hợp.
- [ ] Phân loại **cấp độ an toàn hệ thống thông tin** theo Luật An toàn thông tin mạng và Nghị định 85/2016/NĐ-CP, và thực hiện các biện pháp tương ứng.
- [ ] Kiểm tra lại các cam kết trong "Chính sách an toàn thông tin" có đúng thực tế không. Đặc biệt: xác thực nhiều lớp cho tài khoản Supabase, Netlify, Google Cloud và kho mã; quyền truy cập tối thiểu; sao lưu cơ sở dữ liệu. Chỉ giữ cam kết nào đã thực hiện.
- [ ] Định kỳ chạy lại bộ kiểm thử bảo mật (migration, webhook) và rà soát quyền RLS khi thêm bảng mới.
- [ ] Bật xác minh hai bước cho mọi tài khoản quản trị. Không dùng `service_role` ngoài máy chủ.

## 4. Khi bắt đầu thu phí (chưa áp dụng, hiện tất cả 0đ) ⚠️

- [ ] Viết **Điều khoản thanh toán**: giá, thuế, hoàn tiền, thời hạn sử dụng. Quyền hoàn tiền và cung cấp thông tin của người tiêu dùng theo **Luật Bảo vệ quyền lợi người tiêu dùng** không được loại bỏ bằng điều khoản.
- [ ] Kiểm tra nghĩa vụ **thông báo website thương mại điện tử** và các quy định về thương mại điện tử hiện hành.
- [ ] Xuất **hóa đơn điện tử** cho giao dịch theo quy định về hóa đơn.
- [ ] Kê khai thuế với doanh thu từ dịch vụ số. Tư vấn kế toán để lưu chứng từ đúng **Luật Kế toán**.
- [ ] Khi bật thu phí: đặt `ENABLE_TOPUP=true` trong Netlify, thông báo trước cho người dùng, và tăng `LEGAL_VERSION`.
- [ ] Cập nhật danh sách bên thứ ba trong Chính sách bảo mật theo đơn vị thanh toán thực tế.

## 5. Khi thêm công cụ, theo dõi hoặc quảng cáo

- [ ] Nếu thêm công cụ phân tích (analytics), pixel hoặc quảng cáo: cập nhật Chính sách bảo mật và xin đồng ý trước khi thu thập, tách bạch với cookie cần thiết.
- [ ] Mỗi công cụ mã nguồn mở: kiểm tra giấy phép ghi trong trường `license` và tuân thủ.
- [ ] Các công cụ kiểm thử tải (ví dụ TrafficGenX): đảm bảo điều khoản cấm dùng cho hệ thống không được phép, và hướng dẫn người dùng chỉ kiểm thử hệ thống của chính họ.

## 6. Ghi chú về công cụ đã có

- Nút "Xóa tài khoản" chỉ hoạt động khi số dư bằng 0. Nếu sau này có số dư thật, cần quy trình hoàn tiền thủ công (ghi ledger `admin_adjust`) trước khi cho xóa.
- Lịch sử giao dịch được giữ dưới dạng ẩn danh sau khi xóa tài khoản để phục vụ kế toán. Điều này đã được ghi trong chính sách.
