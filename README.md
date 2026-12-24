# Ravishton – Tập đoàn Công nghệ & Hệ sinh thái Số

> [Tiếng Việt](#tiếng-việt) · [English](#english) · [中文](#中文)

---

## Tiếng Việt

Trang giới thiệu hệ sinh thái sản phẩm của **Ravishton**, công ty mẹ phát triển và vận hành toàn bộ các sản phẩm dưới đây.

### Cấu trúc hệ sinh thái

**Ravishton** (công ty mẹ)
- **Công cụ web**
  - *Sonnestra* – nền tảng công cụ web tổng hợp và không gian làm việc số.
  - *TrafficGenX* – công cụ mô phỏng lưu lượng và kiểm thử khả năng chịu tải cho ứng dụng web.
  - *Zuniqo* – kiểm tra và xóa metadata do AI tạo ra ở mức byte cho ảnh và video, xử lý ngay trên trình duyệt.
- **Mã nguồn mở TikTok Live**
  - *AI-LIVE* – chatbot livestream tự động đọc bình luận, tự trả lời, cấu hình kiểu VTuber.
  - *Arena Live* – đấu trường live tương tác: người xem chọn đội và đấu trực tiếp.
  - *Comment Draw* – vẽ theo bình luận của người xem.
  - *Đi Chùa Online* – thắp hương, cầu an, rung chuông ngay trên livestream.
  - *Racing Live* – đua xe tương tác, lượt tương tác giúp xe đội mình về đích.
  - *DJ Bar* – quầy bar âm nhạc ảo với hàng chờ bài hát do người xem yêu cầu.

Danh mục sản phẩm được quản lý tại [`data/tools.json`](data/tools.json). Khi thêm hoặc sửa sản phẩm, chỉ cần cập nhật file này.

### Thêm hình ảnh và mô tả chi tiết cho sản phẩm

Mỗi sản phẩm trong `data/tools.json` có thể thêm các trường tùy chọn sau:

```json
{
  "id": "arena-live",
  "...": "...",
  "detailedDescription": "Đoạn 1 mô tả chi tiết.\n\nĐoạn 2 (cách đoạn 1 bằng một dòng trống).",
  "detailedDescriptionEn": "English detailed description.",
  "detailedDescriptionZh": "中文详细介绍。",
  "images": [
    {
      "src": "1AbCdEfGhIjKlMnOpQrStUvWxYz0123",
      "alt": "Mô tả ảnh tiếng Việt",
      "altEn": "English alt text",
      "altZh": "中文替代文本"
    }
  ]
}
```

- `images[].src` có thể là File ID hoặc toàn bộ link chia sẻ Google Drive.
- File ảnh trên Drive phải để quyền **"Bất kỳ ai có liên kết" (Anyone with the link – Viewer)**, nếu không ảnh sẽ không hiển thị.
- Ảnh được hiển thị ở: thẻ sản phẩm (ảnh đầu tiên làm ảnh bìa), cửa sổ chi tiết (toàn bộ ảnh, bấm để xem lớn) và trang `/tools/[slug]`.
- Mô tả chi tiết hiển thị trong cửa sổ chi tiết và trang `/tools/[slug]`. Nếu thiếu bản tiếng Anh/Trung, hệ thống dùng bản tiếng Việt.
- Đường dẫn ảnh được tạo ở một hàm duy nhất là `driveImageUrl()` trong `lib/tools.ts`. Khi chuyển sang nơi lưu ảnh khác, chỉ cần sửa hàm này (và `remotePatterns` nếu dùng `next/image`).

### Tài khoản, nạp tiền và công cụ trả phí (Supabase)

Hệ thống dùng Supabase riêng của dự án. Đăng nhập chỉ qua Google OAuth, số dư nằm trong ví của người dùng, công cụ trả phí được mở khóa bằng số dư.

**1. Tạo project Supabase và chạy migration**

Tạo project mới, sau đó mở *SQL Editor* và chạy toàn bộ file `supabase/migrations/20260101000000_init.sql`. File này tạo bảng, RLS, các hàm nghiệp vụ và trigger đăng ký.

**2. Bật đăng nhập Google, tắt Email**

- Google Cloud Console: tạo *OAuth client ID* loại Web application. Thêm *Authorized redirect URI*: `https://<project-ref>.supabase.co/auth/v1/callback`.
- Supabase, *Authentication → Providers*: **tắt Email**, bật **Google** và dán Client ID, Client Secret.
- Supabase, *Authentication → URL Configuration*: Site URL là `https://ravishton.netlify.app`. Redirect URLs thêm `https://ravishton.netlify.app/auth/callback` và `http://localhost:3000/auth/callback`.

Ngay cả khi quên tắt Email, trigger `handle_new_user` vẫn từ chối mọi tài khoản không đến từ Google.

**3. Biến môi trường** (Netlify → Site settings → Environment variables, và `.env.local` khi chạy local)

| Biến | Ghi chú |
|---|---|
| `SUPABASE_URL` | URL project |
| `SUPABASE_ANON_KEY` | Anon key. Mọi truy cập đều đi qua server, không lộ ra trình duyệt |
| `SUPABASE_SERVICE_ROLE_KEY` | Chỉ dùng cho webhook. Bỏ qua RLS, tuyệt đối không đưa ra client |
| `PAYMENT_WEBHOOK_SECRET` | Tối thiểu 32 ký tự, tạo bằng `openssl rand -hex 32` |
| `TOPUP_BANK_NAME`, `TOPUP_BANK_ACCOUNT`, `TOPUP_BANK_HOLDER` | Thông tin hiển thị khi người dùng nạp tiền |

**4. Nạp tiền tự động qua webhook**

Cấu hình nhà cung cấp thanh toán (hoặc dịch vụ đọc biến động số dư ngân hàng) gửi POST tới `https://ravishton.netlify.app/api/webhooks/payment` với header:

```
X-Webhook-Signature: t=<unix-seconds>,v1=<hex HMAC-SHA256(secret, "<t>.<body>")>
```

Body gồm `id` (mã giao dịch duy nhất), `content` (nội dung chuyển khoản), `transferAmount` (số tiền) và tùy chọn `transferType` (`in` hoặc `out`). Nếu nhà cung cấp dùng tên trường hoặc cách ký khác, chỉ cần sửa `parseTransfer` trong `app/api/webhooks/payment/route.ts` và `verifyWebhookSignature` trong `lib/payment-signature.ts`.

Đơn nạp có mã dạng `RVT` + 10 ký tự hex. Webhook tìm mã này trong nội dung chuyển khoản. Giao dịch trùng `id` được bỏ qua, nên gửi lại nhiều lần vẫn chỉ cộng tiền một lần. Mọi sự kiện đều được ghi vào `payment_events` với kết quả `credited`, `unmatched`, `underpaid` hoặc `late` để đối soát.

**5. Thêm công cụ trả phí**

Với một công cụ cần thu phí, chạy trong SQL Editor (không commit vào git):

```sql
insert into public.tool_pricing (tool_id, price_vnd) values ('arena-live', 20000)
  on conflict (tool_id) do update set price_vnd = excluded.price_vnd, active = true;

insert into public.tool_gated_urls (tool_id, url) values ('arena-live', 'https://ví-dụ.netlify.app')
  on conflict (tool_id) do update set url = excluded.url;
```

Sau đó trong `data/tools.json`, đặt `"paid": true` và `"url": ""` cho công cụ đó. URL thật nằm trong DB và chỉ được trả về qua `/api/tools/<id>/open` sau khi kiểm tra quyền. Giá 0 nghĩa là miễn phí nhưng yêu cầu đăng nhập.

**6. Bảo mật đã áp dụng**

- RLS bật trên mọi bảng. Client không sửa được số dư, email hay provider (đã kiểm chứng bằng test).
- Số dư và lịch sử chỉ đổi qua hàm `security definer` có `search_path` rỗng, và mỗi lần đổi đều ghi `ledger`.
- Mở khóa dùng khóa dòng ví nên không trừ tiền hai lần khi bấm đồng thời. Công cụ đã mở thì không trừ tiền lại.
- Webhook xác minh HMAC bằng `timingSafeEqual`, từ chối timestamp lệch quá 5 phút (chống replay), giới hạn kích thước body.
- Chuyển hướng sau đăng nhập chỉ cho phép đường dẫn nội bộ (chặn open redirect).
- Đơn nạp bị giới hạn: tối đa 5 đơn đang chờ và 10 đơn trong 1 giờ.
- Header bảo mật (HSTS, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy) được thêm qua `next.config.ts`.
- Chưa bật Content-Security-Policy. Next.js và JSON-LD cần nonce, nên đây là việc tiếp theo nếu muốn siết chặt hơn.

### Trang pháp lý, quyền dữ liệu và trạng thái thu phí

- **Trang pháp lý** (bản tiếng Việt là bản có giá trị pháp lý): `/terms` (Điều khoản sử dụng), `/privacy` (Chính sách bảo mật), `/security` (Chính sách an toàn thông tin). Nội dung nằm trong `lib/legal-content.ts`, còn thông tin pháp nhân lấy từ biến `LEGAL_*`.
- **Quyền của người dùng** trong `/account`: tự tải dữ liệu (JSON) qua `/api/account/export` và tự xóa tài khoản. Xóa tài khoản chỉ thực hiện được khi số dư bằng 0. Lịch sử giao dịch được ẩn danh thay vì xóa, theo quy định kế toán.
- **Consent**: đăng nhập thành công ghi nhận phiên bản điều khoản hiện hành (`LEGAL_VERSION` trong `lib/legal.ts`).
- **Hiện tại mọi công cụ đều miễn phí (0đ).** Nạp tiền bị ẩn cho đến khi đặt `ENABLE_TOPUP=true`.
- **App trả phí** (`"paid": true` trong `tools.json`) tự động hiển thị trong mục **"Ứng dụng trả phí"** riêng trên trang chủ. Mục này chỉ xuất hiện khi có app trả phí.
- Checklist tuân thủ cho chủ sở hữu (không công khai): `docs/LEGAL_CHECKLIST.md`. Hãy điền thông tin pháp nhân và nhờ luật sư rà soát trước khi công bố.

### Công nghệ

- [Next.js](https://nextjs.org) 15 (App Router) + React 19
- TypeScript, Tailwind CSS 4
- Hỗ trợ 3 ngôn ngữ: Tiếng Việt (mặc định), English, 中文

### Build và deploy

```bash
npm ci          # cài đặt dependency
npm run build   # build production
npm run start   # chạy bản build
```

Dự án được deploy trên Netlify (cấu hình trong `netlify.toml`). Mỗi lần push lên nhánh chính, Netlify tự build lại.

---

## English

The introduction site for the product ecosystem of **Ravishton**, the parent company that develops and operates all products listed below.

### Ecosystem structure

**Ravishton** (parent company)
- **Web tools**
  - *Sonnestra* – a unified web utility platform and digital workspace.
  - *TrafficGenX* – a traffic simulation and load-testing tool for evaluating web application resilience.
  - *Zuniqo* – checks and removes AI-generated metadata at the byte level for images and videos, running in the browser.
- **Open-source TikTok Live apps**
  - *AI-LIVE* – a livestream AI chatbot that reads chat, auto-replies, and supports VTuber-style configuration.
  - *Arena Live* – an interactive live arena where viewers pick teams and battle on stream.
  - *Comment Draw* – a canvas that draws from viewer comments.
  - *Đi Chùa Online* – an online temple visit: light incense, make wishes and ring the bell on stream.
  - *Racing Live* – an interactive racing game where every interaction pushes your team's car toward the finish line.
  - *DJ Bar* – a virtual music bar with a song queue requested by viewers through chat.

The product catalog is maintained in [`data/tools.json`](data/tools.json). To add or edit a product, update that file.

### Tech stack

- [Next.js](https://nextjs.org) 15 (App Router) + React 19
- TypeScript, Tailwind CSS 4
- Three languages supported: Vietnamese (default), English, 中文

### Build and deploy

```bash
npm ci          # install dependencies
npm run build   # production build
npm run start   # run the production build
```

The project is deployed on Netlify (configured in `netlify.toml`). Netlify rebuilds automatically on every push to the main branch.

---

## 中文

**Ravishton** 的产品生态介绍网站。Ravishton 是母公司，负责研发和运营下列所有产品。

### 生态结构

**Ravishton**（母公司）
- **网页工具**
  - *Sonnestra* – 综合网页工具平台与数字工作空间。
  - *TrafficGenX* – 流量模拟与压力测试工具，用于评估网页应用的承载能力。
  - *Zuniqo* – 在字节级别检测并清除图片与视频中的 AI 生成元数据，在浏览器本地运行。
- **TikTok 直播开源应用**
  - *AI-LIVE* – 直播 AI 聊天机器人，可自动朗读弹幕、自动回复，并支持 VTuber 风格配置。
  - *Arena Live* – 互动直播竞技场，观众选择队伍并在直播画面中对战。
  - *Comment Draw* – 根据观众评论进行绘画的应用。
  - *Đi Chùa Online* – 线上拜庙：观众可在直播中点香、许愿、敲钟。
  - *Racing Live* – 互动赛车游戏，每次互动都会助力自己队伍的赛车冲向终点。
  - *DJ Bar* – 虚拟音乐酒吧，观众可通过弹幕点播歌曲，形成播放队列。

产品目录维护在 [`data/tools.json`](data/tools.json) 中。新增或修改产品时，只需更新该文件。

### 技术栈

- [Next.js](https://nextjs.org) 15（App Router）+ React 19
- TypeScript、Tailwind CSS 4
- 支持三种语言：越南语（默认）、英语、中文

### 构建与部署

```bash
npm ci          # 安装依赖
npm run build   # 生产环境构建
npm run start   # 运行构建产物
```

本项目部署在 Netlify 上（配置见 `netlify.toml`）。每次推送到主分支后，Netlify 会自动重新构建。
