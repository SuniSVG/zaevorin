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
