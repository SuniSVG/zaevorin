import type { Locale } from './i18n';

export interface ToolFaq { q: string; a: string }
export interface LocalizedToolContent {
  seoTitle: string;
  seoDescription: string;
  headline: string;
  intro: string;
  features: string[];
  howItWorks: string[];
  useCases: string[];
  faqs: ToolFaq[];
  keywords: string[];
}
export interface ToolContent { slug: string; category: string; content: Record<Locale, LocalizedToolContent> }

const common = {
  vi: {
    q1: 'App này có miễn phí và là mã nguồn mở không?',
    a1: 'Có. Bạn có thể tải mã nguồn, tự chỉnh sửa giao diện, âm thanh, luật chơi và triển khai cho kênh của riêng mình.',
    q2: 'Cần kết nối TikTok Live như thế nào?',
    a2: 'App nhận sự kiện bình luận, thả tim và quà tặng từ phòng live thông qua tên kênh (username) TikTok đang phát. Bạn chỉ cần nhập username, mở livestream và đưa cửa sổ app vào OBS hoặc TikTok Live Studio.',
  },
  en: {
    q1: 'Is this app free and open source?',
    a1: 'Yes. You can download the source code, customize visuals, sounds and rules, and deploy it for your own channel.',
    q2: 'How do I connect it to TikTok Live?',
    a2: 'The app receives comment, like and gift events from your live room using the TikTok username that is currently streaming. Enter the username, start your live, then capture the app window in OBS or TikTok LIVE Studio.',
  },
  zh: {
    q1: '这个应用免费并且开源吗？',
    a1: '是的。你可以下载源码，自定义画面、音效与规则，并部署到自己的直播间。',
    q2: '如何连接 TikTok 直播间？',
    a2: '应用通过正在直播的 TikTok 用户名接收评论、点赞和礼物事件。输入用户名并开播后，在 OBS 或 TikTok LIVE Studio 中捕获应用窗口即可。',
  },
};
const c = (l: Locale): ToolFaq[] => [
  { q: common[l].q1, a: common[l].a1 },
  { q: common[l].q2, a: common[l].a2 },
];

export const TOOL_CONTENT: Record<string, ToolContent> = {
  'arena-live': {
    slug: 'arena-live', category: 'GameApplication',
    content: {
      vi: {
        seoTitle: 'Arena Live – Mã nguồn mở app đấu trường live tương tác TikTok',
        seoDescription: 'Tải miễn phí Arena Live: mã nguồn mở app đấu trường live tương tác TikTok. Người xem thả tim, tặng quà, comment để chọn đội và đấu realtime. Hướng dẫn cài đặt, FAQ.',
        headline: 'Arena Live – đấu trường livestream TikTok tương tác',
        intro: 'Arena Live là mã nguồn mở app đấu trường live tương tác dành cho streamer TikTok. Người xem tham gia trực tiếp bằng bình luận, thả tim và tặng quà để chọn phe, tăng sức mạnh và hạ gục đối thủ ngay trên màn hình. Mỗi tương tác đều tạo hiệu ứng tức thì, giúp tăng thời gian xem, tăng bình luận và giữ chân khán giả trong suốt buổi live.',
        features: ['Đối kháng giữa các đội hoặc nhân vật theo thời gian thực','Điều khiển bằng comment, thả tim và quà tặng TikTok','Thanh máu, điểm số, bảng xếp hạng người ủng hộ nhiều nhất','Hiệu ứng, âm thanh và giao diện tùy chỉnh được','Nền trong suốt, nhúng trực tiếp vào OBS hoặc TikTok LIVE Studio'],
        howItWorks: ['Tải mã nguồn và cài đặt các thư viện cần thiết','Nhập username TikTok đang phát live','Chọn đội, nhân vật và luật quy đổi tương tác thành sức mạnh','Đưa cửa sổ app vào OBS làm lớp phủ rồi bắt đầu livestream'],
        useCases: ['Livestream giải trí tăng tương tác','Minigame thử thách giữa các đội khán giả','Sự kiện cộng đồng, giải đấu mini trên TikTok'],
        faqs: [...c('vi'), { q: 'Arena Live phù hợp với loại stream nào?', a: 'Phù hợp với stream giải trí, game casual và các buổi live cần nhiều tương tác từ khán giả như thi đấu giữa hai đội, thử thách quà tặng.' }],
        keywords: ['app đấu trường live tiktok','arena live tiktok','game tương tác tiktok live','mã nguồn mở tiktok live','tiktok live game open source','overlay livestream tiktok','minigame livestream'],
      },
      en: {
        seoTitle: 'Arena Live – Open-Source Interactive TikTok Live Arena App',
        seoDescription: 'Free Arena Live download: open-source interactive TikTok Live arena. Viewers use likes, gifts and comments to pick teams and battle in real time. Setup guide and FAQ.',
        headline: 'Arena Live – interactive TikTok Live battle arena',
        intro: 'Arena Live is an open-source interactive arena app for TikTok streamers. Viewers join live with comments, likes and gifts to choose sides, power up and defeat opponents on screen. Every interaction triggers instant effects that lift watch time, chat activity and retention.',
        features: ['Real-time team or character battles','Driven by TikTok comments, likes and gifts','Health bars, scores and top-supporter leaderboard','Customizable effects, sounds and UI','Transparent background for OBS or TikTok LIVE Studio'],
        howItWorks: ['Download the source and install dependencies','Enter the TikTok username that is live','Pick teams, characters and the interaction-to-power rules','Add the app window to OBS as an overlay and go live'],
        useCases: ['Entertainment streams that need more engagement','Audience team challenges','Community events and mini tournaments on TikTok'],
        faqs: [...c('en'), { q: 'What kind of stream suits Arena Live?', a: 'Entertainment, casual gaming and any live that thrives on audience participation, such as team battles or gift challenges.' }],
        keywords: ['tiktok live arena app','interactive tiktok live game','open source tiktok live','tiktok live overlay','tiktok live game open source','tiktok gift battle','livestream minigame'],
      },
      zh: {
        seoTitle: 'Arena Live – 开源 TikTok 直播互动竞技场应用',
        seoDescription: '免费下载 Arena Live：开源 TikTok 直播互动竞技场，观众通过点赞、礼物、评论选择阵营并实时对战。含安装指南与常见问题。',
        headline: 'Arena Live – TikTok 直播互动对战竞技场',
        intro: 'Arena Live 是面向 TikTok 主播的开源互动竞技场应用。观众通过评论、点赞和礼物选择阵营、提升战力并在画面中击败对手。每次互动都会即时触发特效，有效提升观看时长、评论量与留存。',
        features: ['实时阵营或角色对战','由 TikTok 评论、点赞、礼物驱动','血条、积分与打赏榜单','特效、音效与界面可自定义','透明背景，可直接接入 OBS 或 TikTok LIVE Studio'],
        howItWorks: ['下载源码并安装依赖','输入正在直播的 TikTok 用户名','设置阵营、角色及互动转化规则','在 OBS 中添加应用窗口作为叠加层并开播'],
        useCases: ['需要提升互动的娱乐直播','观众阵营挑战','TikTok 社区活动与迷你赛事'],
        faqs: [...c('zh'), { q: 'Arena Live 适合哪类直播？', a: '适合娱乐、休闲游戏以及依赖观众参与的直播，如阵营对战、礼物挑战。' }],
        keywords: ['TikTok 直播竞技场','TikTok 互动游戏','开源 TikTok 直播','直播互动叠加层','TikTok 礼物对战'],
      },
    },
  },
  'comment-draw': {
    slug: 'comment-draw', category: 'MultimediaApplication',
    content: {
      vi: {
        seoTitle: 'Comment Draw – Mã nguồn mở app vẽ theo comment người xem livestream',
        seoDescription: 'Tải Comment Draw miễn phí: mã nguồn mở app vẽ user comment trên livestream TikTok. Mỗi bình luận là một lệnh vẽ, cả phòng live cùng tạo tranh.',
        headline: 'Comment Draw – cả phòng live cùng vẽ bằng bình luận',
        intro: 'Comment Draw là mã nguồn mở app vẽ user comment: bình luận của người xem được chuyển thành nét vẽ, hình khối và màu sắc ngay trên khung hình livestream. Cả phòng live cùng sáng tạo một bức tranh chung, tạo lý do để khán giả bình luận liên tục và ở lại xem đến cuối.',
        features: ['Chuyển bình luận thành lệnh vẽ theo thời gian thực','Tên người vẽ hiển thị cạnh nét vẽ của họ','Bảng màu, kích thước nét và tốc độ vẽ tùy chỉnh','Chế độ chủ đề: đoán tranh, vẽ chung, thi vẽ','Nền trong suốt, nhúng được vào OBS'],
        howItWorks: ['Tải mã nguồn và cài đặt','Kết nối username TikTok đang live','Cấu hình cú pháp lệnh vẽ (ví dụ màu, hình, vị trí)','Bật overlay trong OBS và mời khán giả bình luận'],
        useCases: ['Livestream đoán tranh, vẽ chung','Hoạt động cộng đồng giữ chân khán giả','Chương trình giáo dục, nghệ thuật tương tác'],
        faqs: [...c('vi'), { q: 'Người xem cần gõ gì để vẽ?', a: 'Bạn tự định nghĩa cú pháp lệnh trong cấu hình, ví dụ gõ tên màu hoặc hình khối. App sẽ đọc comment và vẽ tương ứng.' }],
        keywords: ['app vẽ user comment','vẽ bằng comment livestream','tiktok live vẽ tranh','mã nguồn mở vẽ comment','game đoán tranh tiktok live','overlay vẽ livestream'],
      },
      en: {
        seoTitle: 'Comment Draw – Open-Source App That Draws from Viewer Comments',
        seoDescription: 'Free Comment Draw download: open-source app that turns TikTok Live viewer comments into drawings. Every message is a draw command; the whole room paints together.',
        headline: 'Comment Draw – the whole live room paints with chat',
        intro: 'Comment Draw is an open-source app that turns viewer comments into strokes, shapes and colors on your livestream. The entire room co-creates one shared canvas, giving viewers a reason to keep commenting and stay until the end.',
        features: ['Real-time comment-to-drawing commands','Viewer names shown beside their strokes','Customizable palette, brush size and speed','Theme modes: guess the drawing, collaborative canvas, drawing contest','Transparent background for OBS'],
        howItWorks: ['Download the source and install','Connect the live TikTok username','Define the draw command syntax (color, shape, position)','Enable the overlay in OBS and invite viewers to comment'],
        useCases: ['Guess-the-drawing and collaborative streams','Community activities that retain viewers','Interactive art and education shows'],
        faqs: [...c('en'), { q: 'What do viewers type to draw?', a: 'You define the command syntax in the config, such as a color name or shape. The app reads each comment and draws accordingly.' }],
        keywords: ['draw from comments app','tiktok live drawing','comment drawing livestream','open source comment draw','guess the drawing tiktok live','livestream drawing overlay'],
      },
      zh: {
        seoTitle: 'Comment Draw – 开源观众评论绘画应用',
        seoDescription: '免费下载 Comment Draw：开源应用，将 TikTok 直播观众评论转化为绘画指令，全场共同作画。',
        headline: 'Comment Draw – 全场用评论一起画',
        intro: 'Comment Draw 是开源的评论绘画应用：观众评论会被转换为笔画、图形和颜色并显示在直播画面上。整个直播间共同创作一幅作品，激励观众持续评论并留到最后。',
        features: ['评论实时转换为绘图指令','在笔画旁显示观众昵称','调色板、笔刷大小与速度可调','主题模式：猜画、共同画布、绘画比赛','透明背景，可接入 OBS'],
        howItWorks: ['下载源码并安装','连接正在直播的 TikTok 用户名','配置绘图指令语法（颜色、形状、位置）','在 OBS 启用叠加层并邀请观众评论'],
        useCases: ['猜画与共同创作直播','留住观众的社区活动','互动艺术与教育节目'],
        faqs: [...c('zh'), { q: '观众需要输入什么才能作画？', a: '你可以在配置中自定义指令语法，例如颜色名或形状，应用会读取评论并据此绘制。' }],
        keywords: ['评论绘画应用','TikTok 直播绘画','开源评论绘图','直播猜画互动'],
      },
    },
  },
  'online-watch-party': {
    slug: 'di-chua-online', category: 'EntertainmentApplication',
    content: {
      vi: {
        seoTitle: 'Đi Chùa Online TikTok – Mã nguồn mở app đi chùa online livestream',
        seoDescription: 'Tải miễn phí app đi chùa online TikTok mã nguồn mở: thắp hương, cầu an, rung chuông bằng comment và thả tim trên livestream. Hướng dẫn và FAQ.',
        headline: 'Đi Chùa Online – thắp hương, cầu an ngay trên TikTok Live',
        intro: 'Đi Chùa Online là mã nguồn mở app đi chùa online cho TikTok Live. Người xem bình luận hoặc thả tim để thắp hương, rung chuông, dâng lễ và gửi lời cầu an trên khung cảnh chùa ảo. Đây là hình thức livestream tương tác nhẹ nhàng, tạo cảm giác thư thái, phù hợp các dịp đầu năm, rằm và mùng một.',
        features: ['Cảnh chùa ảo với hương, đèn, chuông và hiệu ứng','Thắp hương, cầu an bằng comment hoặc thả tim','Hiển thị tên người dâng lễ và lời cầu an','Nhạc nền, tiếng chuông và âm thanh tùy chỉnh','Nền trong suốt, dùng tốt với OBS'],
        howItWorks: ['Tải mã nguồn và cài đặt','Nhập username TikTok đang livestream','Tùy chỉnh lời cầu an, âm thanh và hình ảnh','Thêm app vào OBS và mời khán giả tương tác'],
        useCases: ['Livestream đầu năm, rằm, mùng một','Kênh tâm linh, thiền, nhạc thư giãn','Sự kiện cộng đồng trực tuyến'],
        faqs: [...c('vi'), { q: 'Có thể thay đổi hình ảnh và lời chúc không?', a: 'Có. Toàn bộ hình ảnh, âm thanh và nội dung lời cầu an đều có thể chỉnh sửa trong mã nguồn hoặc tệp cấu hình.' }],
        keywords: ['đi chùa online tiktok','app đi chùa online','thắp hương online livestream','cầu an online tiktok live','mã nguồn mở đi chùa online','chùa ảo livestream'],
      },
      en: {
        seoTitle: 'Online Temple Visit for TikTok Live – Open-Source Livestream App',
        seoDescription: 'Free open-source online temple visit app for TikTok Live: light incense, make wishes and ring the bell via comments and likes. Setup guide and FAQ.',
        headline: 'Online Temple Visit – light incense and make wishes on TikTok Live',
        intro: 'Online Temple Visit is an open-source virtual temple app for TikTok Live. Viewers comment or send likes to light incense, ring the bell, make offerings and share wishes in a virtual temple scene. It is a calm interactive format suited to New Year, full-moon and first-of-month streams.',
        features: ['Virtual temple scene with incense, lamps, bell and effects','Light incense or make wishes via comments or likes','Show names of offerers and their wishes','Customizable ambient music, bell and sounds','Transparent background that works well with OBS'],
        howItWorks: ['Download the source and install','Enter the live TikTok username','Customize wishes, sounds and visuals','Add the app to OBS and invite viewers to interact'],
        useCases: ['New Year and festival streams','Spiritual, meditation and relaxing-music channels','Online community events'],
        faqs: [...c('en'), { q: 'Can I change the visuals and wishes?', a: 'Yes. All images, sounds and wish texts can be edited in the source or config files.' }],
        keywords: ['online temple visit tiktok','virtual temple livestream','light incense online','tiktok live interactive app','open source virtual temple'],
      },
      zh: {
        seoTitle: 'TikTok 线上拜庙 – 开源直播互动应用',
        seoDescription: '免费开源 TikTok 直播线上拜庙应用：通过评论与点赞上香、祈福、敲钟。含安装指南与常见问题。',
        headline: '线上拜庙 – 在 TikTok 直播中上香祈福',
        intro: '线上拜庙是面向 TikTok 直播的开源虚拟寺庙应用。观众通过评论或点赞在虚拟寺庙场景中上香、敲钟、供奉并送出祈愿。氛围温和，适合新年、初一十五等直播场景。',
        features: ['含香火、灯、钟与特效的虚拟寺庙场景','通过评论或点赞上香祈福','显示供奉者昵称与祈愿','背景音乐、钟声与音效可自定义','透明背景，适配 OBS'],
        howItWorks: ['下载源码并安装','输入正在直播的 TikTok 用户名','自定义祈愿文案、音效与画面','在 OBS 中添加应用并邀请观众互动'],
        useCases: ['新年与节庆直播','冥想、放松音乐类频道','线上社区活动'],
        faqs: [...c('zh'), { q: '可以更改画面和祈愿文案吗？', a: '可以。所有图片、音效和祈愿文字均可在源码或配置文件中修改。' }],
        keywords: ['线上拜庙','TikTok 直播上香','虚拟寺庙直播','开源直播互动应用'],
      },
    },
  },
  'racing-live': {
    slug: 'tiktok-racing', category: 'GameApplication',
    content: {
      vi: {
        seoTitle: 'Game Đua Xe TikTok Live Tương Tác – Mã nguồn mở Racing Live',
        seoDescription: 'Tải miễn phí Racing Live: mã nguồn mở game đua xe tương tác TikTok Live. Thả tim, tặng quà, comment để tăng tốc xe của đội mình về đích.',
        headline: 'Racing Live – game đua xe TikTok tương tác',
        intro: 'Racing Live là mã nguồn mở app đua xe tik tok tương tác. Mỗi đội hoặc người xem điều khiển một chiếc xe; thả tim, comment và quà tặng sẽ cấp năng lượng để xe tăng tốc. Cuộc đua diễn ra theo thời gian thực, có bảng xếp hạng, vạch đích và hiệu ứng ăn mừng giúp livestream luôn kịch tính.',
        features: ['Đua xe nhiều làn theo thời gian thực','Tăng tốc bằng thả tim, comment và quà tặng','Bảng xếp hạng vòng đua và người ủng hộ hàng đầu','Tùy chỉnh xe, đường đua, âm thanh và luật chơi','Nền trong suốt, nhúng OBS'],
        howItWorks: ['Tải mã nguồn và cài đặt','Nhập username TikTok đang phát live','Đặt luật quy đổi tương tác thành tốc độ','Đưa app vào OBS, bắt đầu vòng đua'],
        useCases: ['Livestream game casual','Thử thách quà tặng theo đội','Giải đua mini cho cộng đồng'],
        faqs: [...c('vi'), { q: 'Có thể thêm xe và đường đua mới không?', a: 'Có. Bạn có thể thay hình ảnh xe, bản đồ và điều chỉnh chỉ số tốc độ trong mã nguồn.' }],
        keywords: ['app đua xe tiktok','game đua xe tiktok live','đua xe tương tác livestream','mã nguồn mở đua xe tiktok','tiktok live racing game','game tương tác tiktok'],
      },
      en: {
        seoTitle: 'Interactive TikTok Live Racing Game – Open-Source Racing Live',
        seoDescription: 'Free Racing Live download: open-source interactive TikTok Live racing game. Likes, gifts and comments boost your team car to the finish line.',
        headline: 'Racing Live – interactive TikTok racing game',
        intro: 'Racing Live is an open-source interactive racing game for TikTok Live. Each team or viewer controls a car; likes, comments and gifts supply energy to speed it up. Races run in real time with leaderboards, finish lines and celebration effects that keep the stream exciting.',
        features: ['Multi-lane real-time racing','Speed boosts from likes, comments and gifts','Race leaderboard and top supporters','Customizable cars, tracks, sounds and rules','Transparent background for OBS'],
        howItWorks: ['Download the source and install','Enter the live TikTok username','Set rules that convert interactions into speed','Add the app to OBS and start a race'],
        useCases: ['Casual gaming streams','Team gift challenges','Community mini tournaments'],
        faqs: [...c('en'), { q: 'Can I add new cars and tracks?', a: 'Yes. Swap car images, maps and tune speed values in the source.' }],
        keywords: ['tiktok live racing game','interactive racing livestream','open source tiktok racing','tiktok live game','tiktok gift race'],
      },
      zh: {
        seoTitle: 'TikTok 直播互动赛车游戏 – 开源 Racing Live',
        seoDescription: '免费下载 Racing Live：开源 TikTok 直播互动赛车游戏，点赞、礼物、评论为所属车队加速冲线。',
        headline: 'Racing Live – TikTok 互动赛车游戏',
        intro: 'Racing Live 是开源的 TikTok 直播互动赛车游戏。每个车队或观众操控一辆赛车，点赞、评论和礼物为赛车提供能量加速。比赛实时进行，配有排行榜、终点线和庆祝特效，让直播始终充满悬念。',
        features: ['多赛道实时竞速','点赞、评论、礼物加速','赛事排行榜与打赏榜','赛车、赛道、音效与规则可自定义','透明背景，适配 OBS'],
        howItWorks: ['下载源码并安装','输入正在直播的 TikTok 用户名','设置互动转化为速度的规则','在 OBS 中添加应用并开始比赛'],
        useCases: ['休闲游戏直播','车队礼物挑战','社区迷你赛事'],
        faqs: [...c('zh'), { q: '可以添加新的赛车和赛道吗？', a: '可以。在源码中替换赛车图片、地图并调整速度数值即可。' }],
        keywords: ['TikTok 赛车游戏','直播互动赛车','开源 TikTok 游戏','TikTok 礼物赛车'],
      },
    },
  },
  'dj-bar': {
    slug: 'dj-bar', category: 'MultimediaApplication',
    content: {
      vi: {
        seoTitle: 'DJ Bar – Mã nguồn mở app DJ Bar livestream, visualizer & yêu cầu bài hát',
        seoDescription: 'Tải miễn phí DJ Bar: mã nguồn mở app quầy bar DJ ảo cho livestream với hiệu ứng ánh sáng, visualizer và hàng chờ bài hát qua bình luận.',
        headline: 'DJ Bar – quầy bar âm nhạc ảo cho livestream',
        intro: 'DJ Bar là mã nguồn mở app DJ bar giúp biến livestream thành một quán bar âm nhạc ảo. Màn hình có đèn sân khấu, visualizer theo nhạc và hàng chờ bài hát do người xem yêu cầu bằng bình luận. Streamer chỉ cần chọn nhạc, khán giả sẽ cùng tạo không khí.',
        features: ['Visualizer và hiệu ứng ánh sáng đồng bộ theo nhạc','Người xem yêu cầu bài hát qua bình luận','Hàng chờ bài hát và hiển thị bài đang phát','Giao diện quầy bar, sàn nhảy tùy chỉnh','Nền trong suốt, dùng với OBS'],
        howItWorks: ['Tải mã nguồn và cài đặt','Thêm thư viện nhạc hoặc nguồn phát hợp lệ','Kết nối username TikTok hoặc kênh chat livestream','Bật overlay trong OBS và bắt đầu set nhạc'],
        useCases: ['Livestream nhạc, DJ set, chill','Kênh radio online tương tác','Sự kiện âm nhạc cộng đồng'],
        faqs: [...c('vi'), { q: 'Có vấn đề bản quyền nhạc không?', a: 'App chỉ là công cụ hiển thị. Bạn cần dùng nhạc có bản quyền hợp lệ hoặc nhạc miễn phí bản quyền cho buổi livestream của mình.' }],
        keywords: ['app dj bar','dj bar livestream','mã nguồn mở dj bar','visualizer livestream','yêu cầu bài hát livestream','overlay âm nhạc obs'],
      },
      en: {
        seoTitle: 'DJ Bar – Open-Source Livestream DJ Bar App with Visualizer & Song Requests',
        seoDescription: 'Free DJ Bar download: open-source virtual DJ bar for livestreams with lighting effects, audio visualizer and a viewer song-request queue via chat.',
        headline: 'DJ Bar – a virtual music bar for your livestream',
        intro: 'DJ Bar is an open-source app that turns your livestream into a virtual music bar. The screen features stage lights, a music-reactive visualizer and a song queue requested by viewers through chat. You pick the music while the audience builds the vibe.',
        features: ['Music-synced visualizer and lighting','Viewer song requests via chat','Song queue and now-playing display','Customizable bar and dance floor UI','Transparent background for OBS'],
        howItWorks: ['Download the source and install','Add a licensed music library or source','Connect the TikTok username or livestream chat','Enable the OBS overlay and start your set'],
        useCases: ['Music, DJ set and chill streams','Interactive online radio','Community music events'],
        faqs: [...c('en'), { q: 'What about music copyright?', a: 'The app only displays and queues. Use properly licensed or royalty-free music for your stream.' }],
        keywords: ['dj bar app','virtual dj bar livestream','open source dj bar','music visualizer overlay','song request livestream'],
      },
      zh: {
        seoTitle: 'DJ Bar – 开源直播 DJ 酒吧应用（可视化与点歌）',
        seoDescription: '免费下载 DJ Bar：开源虚拟 DJ 酒吧直播应用，含灯光特效、音频可视化及弹幕点歌队列。',
        headline: 'DJ Bar – 直播间里的虚拟音乐酒吧',
        intro: 'DJ Bar 是开源应用，可将直播间变成虚拟音乐酒吧。画面包含舞台灯光、随音乐律动的可视化效果，以及观众通过弹幕点歌形成的歌曲队列。主播选歌，观众一起营造氛围。',
        features: ['随音乐同步的可视化与灯光','观众弹幕点歌','歌曲队列与正在播放显示','酒吧与舞池界面可自定义','透明背景，适配 OBS'],
        howItWorks: ['下载源码并安装','添加有授权的音乐库或来源','连接 TikTok 用户名或直播聊天','在 OBS 启用叠加层并开始打碟'],
        useCases: ['音乐、DJ 打碟与放松直播','互动网络电台','社区音乐活动'],
        faqs: [...c('zh'), { q: '音乐版权怎么办？', a: '应用仅负责展示与排队。请使用已获授权或免版权音乐进行直播。' }],
        keywords: ['DJ Bar 应用','虚拟 DJ 酒吧直播','开源 DJ Bar','音乐可视化叠加层','直播点歌'],
      },
    },
  },
  'zuniqo': {
    slug: 'zuniqo', category: 'SecurityUtility',
    content: {
      vi: {
        seoTitle: 'Zuniqo – Kiểm tra & xóa metadata AI ở mức byte cho ảnh và video',
        seoDescription: 'Zuniqo kiểm tra và xóa metadata do AI tạo ra (EXIF, XMP, C2PA, AIGC JSON) ở mức byte cho ảnh và video. Xử lý ngay trên trình duyệt, không nén lại pixel.',
        headline: 'Zuniqo – kiểm tra và xóa metadata AI ở mức byte',
        intro: 'Zuniqo là công cụ web nhận diện dấu vết metadata do các công cụ AI để lại trong file ảnh và video, rồi cắt bỏ các khối metadata đó trực tiếp ở mức byte. Vì không giải mã và không nén lại luồng hình ảnh, chất lượng gốc được giữ nguyên. Toàn bộ xử lý chạy cục bộ trong Web Worker của trình duyệt.',
        features: ['Nhận diện dấu vết từ nhiều công cụ tạo video và ảnh AI qua magic byte','Cắt bỏ EXIF, XMP, C2PA và AIGC JSON ở mức cấu trúc file','Hai phương pháp xử lý: cắt theo chunk (khuyến nghị) hoặc vẽ lại bằng Canvas','Tùy chọn giữ ICC color profile và thêm lại EXIF/XMP máy ảnh chuẩn','Xử lý cục bộ, file không rời khỏi trình duyệt'],
        howItWorks: ['Chọn ảnh (JPEG, PNG, WebP, GIF, HEIC/AVIF) hoặc video (MP4, MOV, WebM, MKV)','Công cụ quét và liệt kê các khối metadata AI tìm thấy','Chọn phương pháp xử lý và tùy chọn giữ ICC profile','Tải file đã làm sạch và kiểm tra lại bằng ExifTool, c2patool hoặc FFprobe'],
        useCases: ['Kiểm tra xem một file có chứa metadata AI hay không trước khi đăng tải','Làm sạch metadata để bảo vệ quyền riêng tư khi chia sẻ tài nguyên','Tạo file kiểm thử có chứa dấu vết AI để phát triển và kiểm tra công cụ khác'],
        faqs: [...c('vi'), { q: 'Zuniqo có xóa watermark trong pixel như SynthID không?', a: 'Không. Zuniqo chỉ xử lý metadata nằm trong cấu trúc file. Watermark nhúng vào điểm ảnh hoặc âm thanh, và các phương pháp nhận diện dựa trên đặc tính tín hiệu, không nằm trong phạm vi công cụ.' }],
        keywords: ['xóa metadata ai','kiểm tra metadata ai','xóa c2pa','xóa exif ảnh ai','zuniqo','công cụ xóa metadata video ai'],
      },
      en: {
        seoTitle: 'Zuniqo – Check & Remove AI Metadata at the Byte Level',
        seoDescription: 'Zuniqo checks and removes AI-generated metadata (EXIF, XMP, C2PA, AIGC JSON) at the byte level for images and videos. Runs in your browser without re-encoding pixels.',
        headline: 'Zuniqo – check and remove AI metadata at the byte level',
        intro: 'Zuniqo is a web tool that finds metadata traces left by AI generators in image and video files, then cuts those blocks out directly at the byte level. Because it does not decode or re-encode the image or video stream, the original quality is preserved. All processing runs locally in a browser Web Worker.',
        features: ['Detects traces from many AI image and video generators using magic-byte recognition','Removes EXIF, XMP, C2PA and AIGC JSON by cutting the file structure','Two methods: byte-level chunk cutting (recommended) or Canvas redrawing','Optional ICC color profile retention and re-adding standard camera EXIF/XMP','Local processing: files never leave your browser'],
        howItWorks: ['Choose an image (JPEG, PNG, WebP, GIF, HEIC/AVIF) or video (MP4, MOV, WebM, MKV)','The tool scans and lists the AI metadata blocks it finds','Pick a processing method and whether to keep the ICC profile','Download the cleaned file and verify it with ExifTool, c2patool or FFprobe'],
        useCases: ['Check whether a file carries AI metadata before publishing it','Clean metadata to protect privacy when sharing media','Create test files containing AI traces for developing and testing other tools'],
        faqs: [...c('en'), { q: 'Does Zuniqo remove pixel watermarks such as SynthID?', a: 'No. Zuniqo only handles metadata inside the file container. Watermarks embedded in pixels or audio, and detection methods based on signal characteristics, are outside its scope.' }],
        keywords: ['remove ai metadata','check ai metadata','remove c2pa','strip exif ai image','zuniqo','ai video metadata remover'],
      },
      zh: {
        seoTitle: 'Zuniqo – 字节级检测与清除图片、视频中的 AI 元数据',
        seoDescription: 'Zuniqo 在字节级别检测并清除图片与视频中由 AI 生成的元数据（EXIF、XMP、C2PA、AIGC JSON），在浏览器中运行，不重新编码像素。',
        headline: 'Zuniqo – 字节级检测与清除 AI 元数据',
        intro: 'Zuniqo 是一款网页工具，可识别图片和视频文件中由 AI 生成工具留下的元数据痕迹，并直接在字节级别切除这些数据块。由于不解码、也不重新压缩图像或视频流，原始画质得以保留。所有处理均在浏览器的 Web Worker 中本地完成。',
        features: ['通过魔术字节识别多种 AI 图像与视频生成工具的痕迹','通过切分文件结构清除 EXIF、XMP、C2PA 和 AIGC JSON','两种方式：字节级分块切除（推荐）或 Canvas 重绘','可选保留 ICC 色彩配置文件，并可重新添加标准相机 EXIF/XMP','本地处理，文件不会离开浏览器'],
        howItWorks: ['选择图片（JPEG、PNG、WebP、GIF、HEIC/AVIF）或视频（MP4、MOV、WebM、MKV）','工具扫描并列出找到的 AI 元数据块','选择处理方式，并决定是否保留 ICC 配置文件','下载处理后的文件，并用 ExifTool、c2patool 或 FFprobe 复核'],
        useCases: ['在发布文件前检查其中是否含有 AI 元数据','分享素材时清除元数据以保护隐私','生成含 AI 痕迹的测试文件，用于开发和测试其他工具'],
        faqs: [...c('zh'), { q: 'Zuniqo 能清除 SynthID 之类的像素水印吗？', a: '不能。Zuniqo 只处理文件容器中的元数据。嵌入在像素或音频中的水印，以及基于信号特征的检测方法，不在其处理范围内。' }],
        keywords: ['清除 ai 元数据','检测 ai 元数据','清除 c2pa','去除图片 exif','zuniqo','视频 ai 元数据工具'],
      },
    },
  },
  'localsub-studio': {
    slug: 'dich-phu-de-video', category: 'MultimediaApplication',
    content: {
      vi: {
        seoTitle: 'LocalSub Studio – Tạo và dịch phụ đề video ngay trên trình duyệt',
        seoDescription: 'Tạo và dịch phụ đề video miễn phí trên trình duyệt với Whisper và NLLB-200, xuất file SRT. Video không tải lên máy chủ, hỗ trợ render MP4 có phụ đề.',
        headline: 'LocalSub Studio – tạo và dịch phụ đề video trong trình duyệt',
        intro: 'LocalSub Studio là công cụ web tạo phụ đề tự động cho video và file âm thanh, sau đó dịch sang ngôn ngữ khác và xuất file SRT. Việc tách âm thanh, nhận dạng giọng nói bằng Whisper và dịch đều chạy trong trình duyệt của bạn, nên video không bị tải lên máy chủ.',
        features: ['Nhận dạng giọng nói Whisper đa ngôn ngữ, chọn model từ Tiny đến Large V3 Turbo','Dịch phụ đề hai tầng: NLLB-200 cho bản nháp nhanh và WebLLM (Qwen3, Gemma) để hiệu đính ngữ cảnh','Chỉnh sửa từng câu, xem song ngữ và xuất file SRT hoặc VTT','Lồng tiếng bằng giọng đọc VieNeu-TTS và render MP4 có phụ đề ghép cứng bằng FFmpeg.wasm','Tự phát hiện WebGPU và RAM để gợi ý cấu hình phù hợp với máy'],
        howItWorks: ['Chọn file video (MP4, WebM, MOV, MKV) hoặc âm thanh (MP3, WAV, M4A) từ máy tính','Chọn ngôn ngữ nguồn, model Whisper và bật dịch nếu cần','Nhấn “Bắt đầu tạo phụ đề” và chờ quá trình tải model, nhận dạng và dịch','Chỉnh sửa nội dung, sau đó xuất file SRT/VTT hoặc render video MP4'],
        useCases: ['Dịch video nước ngoài sang tiếng Việt để làm phụ đề cho nội dung của chính bạn hoặc nội dung bạn được phép sử dụng','Tạo phụ đề song ngữ cho video học ngoại ngữ hoặc bài giảng','Làm phụ đề cho tài liệu nội bộ mà không cần gửi lên dịch vụ đám mây'],
        faqs: [
          { q: 'LocalSub Studio có tải video của tôi lên máy chủ không?', a: 'Không. Tách âm thanh, nhận dạng giọng nói, dịch và render video đều chạy trong trình duyệt bằng WebAssembly và Web Worker. Video chỉ nằm trên máy của bạn.' },
          { q: 'Cần chuẩn bị gì trước khi dùng?', a: 'Một trình duyệt hiện đại như Chrome, Edge, Firefox hoặc Safari. Lần đầu sử dụng, trình duyệt cần tải model nhận dạng và thư viện FFmpeg; các lần sau được lưu cache để dùng nhanh hơn.' },
          { q: 'Có dịch được những ngôn ngữ nào?', a: 'Whisper nhận dạng nhiều ngôn ngữ nguồn, còn NLLB-200 dịch giữa hàng trăm ngôn ngữ, kể cả các ngôn ngữ ít phổ biến như tiếng Lào, Khmer và Swahili.' },
          { q: 'Máy không có WebGPU có dùng được không?', a: 'Được. Ứng dụng tự phát hiện phần cứng và chuyển sang chế độ WASM (CPU) với model nhỏ hơn như Whisper Tiny hoặc Base. Tốc độ sẽ chậm hơn so với máy có WebGPU.' },
        ],
        keywords: ['tạo phụ đề video','dịch phụ đề video','phụ đề tự động','xuất file srt','localsub studio','whisper trình duyệt'],
      },
      en: {
        seoTitle: 'LocalSub Studio – Create and Translate Video Subtitles in Your Browser',
        seoDescription: 'Create and translate video subtitles for free in your browser with Whisper and NLLB-200, then export SRT. Videos are never uploaded to a server; MP4 rendering with burned-in subtitles included.',
        headline: 'LocalSub Studio – create and translate video subtitles in your browser',
        intro: 'LocalSub Studio is a web tool that automatically generates subtitles for videos and audio files, translates them into another language and exports SRT files. Audio extraction, Whisper speech recognition and translation all run inside your browser, so your video is never uploaded to a server.',
        features: ['Multilingual Whisper speech recognition, with models from Tiny to Large V3 Turbo','Two-tier translation: NLLB-200 for fast drafts and WebLLM (Qwen3, Gemma) for context-aware refinement','Edit each line, view bilingual subtitles and export SRT or VTT','Voice-over with VieNeu-TTS and MP4 rendering with burned-in subtitles via FFmpeg.wasm','Detects WebGPU and RAM to suggest a configuration that fits your device'],
        howItWorks: ['Choose a video (MP4, WebM, MOV, MKV) or audio file (MP3, WAV, M4A) from your computer','Select the source language, a Whisper model, and turn on translation if needed','Click “Start creating subtitles” and wait for the model download, recognition and translation','Edit the text, then export SRT/VTT or render an MP4 video'],
        useCases: ['Translate foreign videos into Vietnamese for your own content or content you are licensed to use','Create bilingual subtitles for language-learning videos or lectures','Subtitle internal material without sending it to a cloud service'],
        faqs: [
          { q: 'Does LocalSub Studio upload my video to a server?', a: 'No. Audio extraction, speech recognition, translation and video rendering all run in your browser using WebAssembly and Web Workers. The video stays on your device.' },
          { q: 'What do I need before using it?', a: 'A modern browser such as Chrome, Edge, Firefox or Safari. On first use the browser downloads the recognition model and the FFmpeg library; later visits use the cache and load faster.' },
          { q: 'Which languages are supported?', a: 'Whisper recognizes many source languages, and NLLB-200 translates between hundreds of languages, including less common ones such as Lao, Khmer and Swahili.' },
          { q: 'Can I use it on a computer without WebGPU?', a: 'Yes. The app detects your hardware and switches to WASM (CPU) mode with smaller models such as Whisper Tiny or Base. Processing will be slower than on a WebGPU device.' },
        ],
        keywords: ['video subtitle generator','translate video subtitles','auto subtitles online','export srt','localsub studio','whisper in browser'],
      },
      zh: {
        seoTitle: 'LocalSub Studio – 在浏览器中生成并翻译视频字幕',
        seoDescription: '在浏览器中免费生成并翻译视频字幕，基于 Whisper 与 NLLB-200，可导出 SRT。视频不会上传至服务器，并支持渲染带硬字幕的 MP4。',
        headline: 'LocalSub Studio – 在浏览器中生成并翻译视频字幕',
        intro: 'LocalSub Studio 是一款网页工具，可为视频和音频文件自动生成字幕，再翻译成其他语言并导出 SRT 文件。音频提取、Whisper 语音识别和翻译都在您的浏览器中完成，因此视频不会上传至服务器。',
        features: ['支持多语言的 Whisper 语音识别，模型可选 Tiny 至 Large V3 Turbo','两层翻译：NLLB-200 快速生成草稿，WebLLM（Qwen3、Gemma）进行语境校对','逐句编辑、查看双语字幕，并导出 SRT 或 VTT','使用 VieNeu-TTS 配音，并通过 FFmpeg.wasm 渲染带硬字幕的 MP4','自动检测 WebGPU 与内存，推荐适合设备的配置'],
        howItWorks: ['从电脑中选择视频（MP4、WebM、MOV、MKV）或音频（MP3、WAV、M4A）文件','选择源语言、Whisper 模型，并按需开启翻译','点击“开始生成字幕”，等待模型下载、识别和翻译完成','编辑内容后导出 SRT/VTT，或渲染 MP4 视频'],
        useCases: ['将外语视频翻译成中文或越南语，用于您自己的内容或您已获授权使用的内容','为语言学习视频或课程制作双语字幕','为内部资料添加字幕，无需发送至云端服务'],
        faqs: [
          { q: 'LocalSub Studio 会把我的视频上传到服务器吗？', a: '不会。音频提取、语音识别、翻译和视频渲染都通过 WebAssembly 与 Web Worker 在您的浏览器中运行，视频只保存在您的设备上。' },
          { q: '使用前需要准备什么？', a: '现代浏览器即可，例如 Chrome、Edge、Firefox 或 Safari。首次使用时，浏览器需要下载识别模型和 FFmpeg 库，之后会使用缓存，加载更快。' },
          { q: '支持哪些语言？', a: 'Whisper 可识别多种源语言，NLLB-200 可在数百种语言之间翻译，包括老挝语、高棉语、斯瓦希里语等较少见的语言。' },
          { q: '没有 WebGPU 的电脑能用吗？', a: '可以。应用会自动检测硬件，切换到 WASM（CPU）模式，并使用 Whisper Tiny 或 Base 等较小模型。处理速度会比支持 WebGPU 的设备慢。' },
        ],
        keywords: ['视频字幕生成','字幕翻译工具','浏览器语音识别字幕','导出 SRT','localsub studio','网页字幕工具'],
      },
    },
  },
};

export function getToolContent(id: string): ToolContent | undefined { return TOOL_CONTENT[id]; }
export function getToolIdBySlug(slug: string): string | undefined {
  return Object.entries(TOOL_CONTENT).find(([, v]) => v.slug === slug)?.[0];
}
export function getToolContentBySlug(slug: string) {
  const id = getToolIdBySlug(slug);
  return id ? { id, ...TOOL_CONTENT[id] } : undefined;
}
