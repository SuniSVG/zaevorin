export type Locale = 'vi' | 'en' | 'zh';

export interface PillarItem {
  index: string;
  title: string;
  description: string;
  highlights: string[];
  ventureName: string;
  ventureDomain: string;
  ventureUrl: string;
}

export interface GovernancePrinciple {
  index: string;
  title: string;
  detail: string;
}

export interface Dictionary {
  brand: string;
  nav: {
    pillars: string;
    tools: string;
    github: string;
    company: string;
  };
  theme: {
    toDark: string;
    toLight: string;
  };
  hero: {
    kicker: string;
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    statsWeb: string;
    statsGithub: string;
    statsPillars: string;
    statsMarkets: string;
    featuredLabel: string;
    portfolioTag: string;
    spotlightFooter: string;
    viewDirectory: string;
  };
  search: {
    scopeAll: string;
    scopeWeb: string;
    scopeGithub: string;
  };
  pillars: {
    sectionTitle: string;
    sectionSubtitle: string;
    items: PillarItem[];
    visitVenture: string;
  };
  tools: {
    sectionTitle: string;
    sectionSubtitle: string;
    searchPlaceholder: string;
    shortcutHint: string;
    allTags: string;
    featuredText: string;
    webAppText: string;
    openTool: string;
    copyLink: string;
    copied: string;
    details: string;
    emptyTitle: string;
    emptyDesc: string;
    resetFilter: string;
    showingCount: (count: number, total: number) => string;
  };
  github: {
    sectionTitle: string;
    sectionSubtitle: string;
    viewSource: string;
    starsLabel: string;
    forksLabel: string;
    openSourceText: string;
    copyClone: string;
    copiedClone: string;
    emptyTitle: string;
    emptyDesc: string;
    showingCount: (count: number, total: number) => string;
  };
  company: {
    sectionTitle: string;
    sectionLead: string;
    overviewParagraph: string;
    imageCaption: string;
    imageAlt: string;
    principlesTitle: string;
    principles: GovernancePrinciple[];
    factsTitle: string;
    facts: {
      label: string;
      value: string;
    }[];
  };
  modal: {
    close: string;
    categoryWeb: string;
    categoryGithub: string;
    domainLabel: string;
    tagsLabel: string;
    cloneLabel: string;
    languageLabel: string;
    licenseLabel: string;
    updatedLabel: string;
    detailTitle: string;
    gallery: {
      label: string;
      viewLarge: string;
      close: string;
      prev: string;
      next: string;
    };
  };
  footer: {
    tagline: string;
    ecosystemHeading: string;
    navigationHeading: string;
    copyright: string;
    holdingNote: string;
  };
}

export const dictionaries: Record<Locale, Dictionary> = {
  vi: {
    brand: 'Ravishton',
    nav: {
      pillars: 'Lĩnh vực',
      tools: 'Sản phẩm',
      github: 'Mã nguồn mở',
      company: 'Về Ravishton',
    },
    theme: {
      toDark: 'Chế độ tối',
      toLight: 'Chế độ sáng',
    },
    hero: {
      kicker: 'Ravishton · Công ty mẹ phát triển Hệ sinh thái Công cụ Số',
      title: 'Xây dựng hạ tầng công cụ web và phần mềm tự vận hành.',
      subtitle:
        'Ravishton trực tiếp nghiên cứu, phát triển và vận hành các sản phẩm chuyên biệt gồm nền tảng Sonnestra, hệ thống kiểm thử TrafficGenX và dự án mã nguồn mở AI-LIVE.',
      primaryCta: 'Khám phá sản phẩm',
      secondaryCta: 'Về Ravishton',
      statsWeb: 'Sản phẩm trực tuyến',
      statsGithub: 'Dự án mã nguồn mở',
      statsPillars: 'Trụ cột vận hành',
      statsMarkets: 'Ngôn ngữ vận hành',
      featuredLabel: 'Danh mục chủ lực',
      portfolioTag: 'Ravishton Portfolio',
      spotlightFooter: 'Hệ sinh thái trực thuộc Ravishton',
      viewDirectory: 'Xem toàn bộ',
    },
    search: {
      scopeAll: 'Tất cả',
      scopeWeb: 'Sản phẩm Web',
      scopeGithub: 'Mã nguồn mở',
    },
    pillars: {
      sectionTitle: 'Các trụ cột vận hành của Ravishton',
      sectionSubtitle:
        'Mỗi đơn vị sản phẩm trực thuộc giải quyết một bài toán kỹ thuật cụ thể với kiến trúc gọn nhẹ và hiệu năng cao.',
      visitVenture: 'Truy cập đơn vị',
      items: [
        {
          index: '01.',
          title: 'Nền tảng Công cụ & Năng suất Web',
          description:
            'Phát triển không gian làm việc số và bộ tiện ích trực tuyến chạy trực tiếp trên trình duyệt, loại bỏ bước cài đặt rườm rà và tối ưu thao tác hằng ngày cho cá nhân lẫn đội ngũ kỹ thuật.',
          highlights: [
            'Vận hành hoàn toàn trên trình duyệt',
            'Tốc độ phản hồi tức thì',
            'Kiến trúc mô-đun dễ mở rộng',
          ],
          ventureName: 'Sonnestra',
          ventureDomain: 'sonnestra.io.vn',
          ventureUrl: 'https://sonnestra.io.vn',
        },
        {
          index: '02.',
          title: 'Kiểm thử Lưu lượng & Độ chịu tải',
          description:
            'Mô phỏng lưu lượng truy cập thực tế và đo lường ngưỡng phản hồi để kiểm chứng độ ổn định hệ thống trước khi phát hành.',
          highlights: [
            'Mô phỏng tải linh hoạt',
            'Đánh giá ngưỡng chịu tải',
          ],
          ventureName: 'TrafficGenX',
          ventureDomain: 'trafficgenx.netlify.app',
          ventureUrl: 'https://trafficgenx.netlify.app',
        },
        {
          index: '03.',
          title: 'AI Tương tác & Hệ sinh thái Mã nguồn mở',
          description:
            'Nghiên cứu và đóng góp cộng đồng các giải pháp AI tự động hóa cho nhà sáng tạo nội dung — tiêu biểu là chatbot livestream tự đọc bình luận, tự phản hồi thông minh theo cấu hình VTuber.',
          highlights: [
            'Tự động đọc & trả lời chat livestream',
            'Cấu hình nhân vật kiểu VTuber',
            'Mã nguồn mở minh bạch trên GitHub',
          ],
          ventureName: 'AI-LIVE',
          ventureDomain: 'github.com/SuniSVG/AI-LIVE',
          ventureUrl: 'https://github.com/SuniSVG/AI-LIVE',
        },
      ],
    },
    tools: {
      sectionTitle: 'Sản phẩm trực tuyến trực thuộc',
      sectionSubtitle:
        'Các nền tảng web do Ravishton phát triển và duy trì, sẵn sàng truy cập tức thì trên trình duyệt.',
      searchPlaceholder: 'Tìm sản phẩm hoặc dự án mã nguồn mở theo tên, mô tả...',
      shortcutHint: 'Nhấn /',
      allTags: 'Tất cả',
      featuredText: 'Chủ lực',
      webAppText: 'Web App',
      openTool: 'Mở sản phẩm',
      copyLink: 'Sao chép',
      copied: 'Đã chép',
      details: 'Chi tiết',
      emptyTitle: 'Không tìm thấy sản phẩm phù hợp',
      emptyDesc: 'Thử xóa từ khóa tìm kiếm hoặc chọn lại bộ lọc tag khác.',
      resetFilter: 'Đặt lại bộ lọc',
      showingCount: (count, total) => `Hiển thị ${count} / ${total} sản phẩm`,
    },
    github: {
      sectionTitle: 'Phòng thí nghiệm Mã nguồn mở',
      sectionSubtitle:
        'Các dự án phần mềm mở do Ravishton bảo trợ và chia sẻ trên GitHub với số liệu cập nhật trực tiếp.',
      viewSource: 'Xem mã nguồn',
      starsLabel: 'stars',
      forksLabel: 'forks',
      openSourceText: 'Mã nguồn mở',
      copyClone: 'Sao chép clone',
      copiedClone: 'Đã chép lệnh',
      emptyTitle: 'Không tìm thấy kho lưu trữ phù hợp',
      emptyDesc: 'Không có kho GitHub nào khớp với từ khóa tìm kiếm hiện tại.',
      showingCount: (count, total) => `Hiển thị ${count} / ${total} dự án`,
    },
    company: {
      sectionTitle: 'Về công ty mẹ Ravishton',
      sectionLead:
        'Mô hình tổ chức đa sản phẩm tinh gọn: tập trung vào giá trị thực dụng, tốc độ triển khai và tính minh bạch mã nguồn.',
      overviewParagraph:
        'Thay vì dàn trải nguồn lực, Ravishton tổ chức từng sản phẩm thành một đơn vị độc lập có tên miền và định vị riêng biệt — từ hệ thống tiện ích Sonnestra, công cụ kiểm thử tải TrafficGenX đến các dự án cộng đồng như AI-LIVE.',
      imageCaption: 'Ravishton · Kiến trúc vận hành đa sản phẩm & Nghiên cứu phần mềm',
      imageAlt: 'Trụ sở kiến trúc tối giản hiện đại của Ravishton vào lúc hoàng hôn',
      principlesTitle: 'Nguyên tắc vận hành cốt lõi',
      principles: [
        {
          index: '01.',
          title: 'Độc lập theo từng đơn vị sản phẩm',
          detail: 'Mỗi nền tảng có tên miền, vòng đời phát triển và tệp người dùng riêng biệt.',
        },
        {
          index: '02.',
          title: 'Ưu tiên hiệu năng & độ tin cậy thực tế',
          detail: 'Loại bỏ các lớp trung gian dư thừa, tối ưu trải nghiệm tải trang và xử lý trực tiếp.',
        },
        {
          index: '03.',
          title: 'Cam kết hệ sinh thái mã nguồn mở',
          detail: 'Duy trì và mở rộng các công cụ cộng đồng minh bạch trên GitHub.',
        },
      ],
      factsTitle: 'Hồ sơ vận hành',
      facts: [
        { label: 'Thương hiệu mẹ', value: 'Ravishton' },
        { label: 'Mô hình hoạt động', value: 'Product Studio & Tech Holding' },
        { label: 'Đơn vị trực thuộc', value: 'Sonnestra · TrafficGenX · AI-LIVE' },
        { label: 'Ngôn ngữ hỗ trợ', value: 'Tiếng Việt · English · 中文' },
      ],
    },
    modal: {
      close: 'Đóng hộp thoại',
      categoryWeb: 'Sản phẩm trực thuộc Ravishton',
      categoryGithub: 'Dự án Mã nguồn mở GitHub',
      domainLabel: 'Địa chỉ truy cập',
      tagsLabel: 'Thẻ phân loại',
      cloneLabel: 'Lệnh tải mã nguồn',
      languageLabel: 'Ngôn ngữ chính',
      licenseLabel: 'Giấy phép',
      updatedLabel: 'Cập nhật gần nhất',
      detailTitle: 'Mô tả chi tiết',
      gallery: {
        label: 'Hình ảnh sản phẩm',
        viewLarge: 'Xem ảnh lớn',
        close: 'Đóng',
        prev: 'Ảnh trước',
        next: 'Ảnh sau',
      },
    },
    footer: {
      tagline: 'Công ty mẹ phát triển và vận hành hệ sinh thái công cụ web thực dụng và phần mềm mã nguồn mở.',
      ecosystemHeading: 'Hệ sinh thái',
      navigationHeading: 'Điều hướng',
      copyright: '© 2026 Ravishton. Bảo lưu mọi quyền.',
      holdingNote: 'Parent Holding · Web Platforms & Open Source',
    },
  },
  en: {
    brand: 'Ravishton',
    nav: {
      pillars: 'Divisions',
      tools: 'Products',
      github: 'Open Source',
      company: 'Company',
    },
    theme: {
      toDark: 'Dark mode',
      toLight: 'Light mode',
    },
    hero: {
      kicker: 'Ravishton · Parent Company & Digital Product Holding',
      title: 'Building practical web platforms and autonomous software.',
      subtitle:
        'Ravishton develops and operates focused digital ventures—spanning the Sonnestra web workspace, TrafficGenX load testing, and the open-source AI-LIVE project.',
      primaryCta: 'Explore ecosystem',
      secondaryCta: 'About Ravishton',
      statsWeb: 'Web platforms',
      statsGithub: 'Open-source repos',
      statsPillars: 'Operating pillars',
      statsMarkets: 'Supported locales',
      featuredLabel: 'Flagship portfolio',
      portfolioTag: 'Ravishton Portfolio',
      spotlightFooter: 'Operated under Ravishton',
      viewDirectory: 'View all',
    },
    search: {
      scopeAll: 'All',
      scopeWeb: 'Web Products',
      scopeGithub: 'Open Source',
    },
    pillars: {
      sectionTitle: 'Ravishton Operating Pillars',
      sectionSubtitle:
        'Each product unit addresses a concrete engineering workflow with lean architecture and predictable performance.',
      visitVenture: 'Visit venture',
      items: [
        {
          index: '01.',
          title: 'Web Utilities & Digital Workspaces',
          description:
            'Browser-native workspaces and productivity tools designed to eliminate installation friction and streamline daily operations for engineers and creators.',
          highlights: [
            '100% browser-native execution',
            'Zero-latency daily workflows',
            'Modular utility architecture',
          ],
          ventureName: 'Sonnestra',
          ventureDomain: 'sonnestra.io.vn',
          ventureUrl: 'https://sonnestra.io.vn',
        },
        {
          index: '02.',
          title: 'Traffic Simulation & Load Reliability',
          description:
            'Realistic traffic generation and latency benchmarking tools that validate web resilience before production launches.',
          highlights: [
            'Configurable load patterns',
            'Pre-release stability verification',
          ],
          ventureName: 'TrafficGenX',
          ventureDomain: 'trafficgenx.netlify.app',
          ventureUrl: 'https://trafficgenx.netlify.app',
        },
        {
          index: '03.',
          title: 'Interactive AI & Open-Source Lab',
          description:
            'Community-driven AI software built for interactive creators—led by an autonomous livestream chatbot with real-time chat reading and VTuber configuration.',
          highlights: [
            'Autonomous livestream chat reading',
            'VTuber avatar & voice configuration',
            'Transparent open-source stewardship',
          ],
          ventureName: 'AI-LIVE',
          ventureDomain: 'github.com/SuniSVG/AI-LIVE',
          ventureUrl: 'https://github.com/SuniSVG/AI-LIVE',
        },
      ],
    },
    tools: {
      sectionTitle: 'Hosted Products',
      sectionSubtitle:
        'Web applications built and maintained by Ravishton, ready to run directly in any modern browser.',
      searchPlaceholder: 'Search products or open-source projects by name or description...',
      shortcutHint: 'Press /',
      allTags: 'All',
      featuredText: 'Flagship',
      webAppText: 'Web App',
      openTool: 'Launch product',
      copyLink: 'Copy link',
      copied: 'Copied',
      details: 'Details',
      emptyTitle: 'No matching products found',
      emptyDesc: 'Try clearing the search query or selecting a different tag filter.',
      resetFilter: 'Reset filters',
      showingCount: (count, total) => `Showing ${count} of ${total} products`,
    },
    github: {
      sectionTitle: 'Open-Source Lab',
      sectionSubtitle:
        'Open repositories sponsored and maintained under the Ravishton ecosystem with live GitHub metrics.',
      viewSource: 'View source',
      starsLabel: 'stars',
      forksLabel: 'forks',
      openSourceText: 'Open source',
      copyClone: 'Copy clone',
      copiedClone: 'Copied',
      emptyTitle: 'No matching repositories found',
      emptyDesc: 'No GitHub repositories match your current search query.',
      showingCount: (count, total) => `Showing ${count} of ${total} repositories`,
    },
    company: {
      sectionTitle: 'About Parent Company Ravishton',
      sectionLead:
        'A lean multi-product holding focused on practical utility, rapid deployment, and transparent open-source engineering.',
      overviewParagraph:
        'Rather than building bloated monoliths, Ravishton structures each product as an independent venture with its own identity and domain—uniting Sonnestra utilities, TrafficGenX load testing, and community initiatives like AI-LIVE.',
      imageCaption: 'Ravishton · Multi-Product Architecture & Software Engineering',
      imageAlt: 'Minimalist modern architectural headquarters of Ravishton at dusk',
      principlesTitle: 'Operating Principles',
      principles: [
        {
          index: '01.',
          title: 'Autonomous Venture Structure',
          detail: 'Each platform operates with its own domain, release cycle, and focused user base.',
        },
        {
          index: '02.',
          title: 'Performance Over Overhead',
          detail: 'Eliminating unnecessary abstractions to keep browser tools fast and dependable.',
        },
        {
          index: '03.',
          title: 'Open-Source Stewardship',
          detail: 'Building and supporting transparent community software on GitHub.',
        },
      ],
      factsTitle: 'Corporate Profile',
      facts: [
        { label: 'Parent Entity', value: 'Ravishton' },
        { label: 'Operating Model', value: 'Product Studio & Tech Holding' },
        { label: 'Active Ventures', value: 'Sonnestra · TrafficGenX · AI-LIVE' },
        { label: 'Supported Markets', value: 'Tiếng Việt · English · 中文' },
      ],
    },
    modal: {
      close: 'Close dialog',
      categoryWeb: 'Ravishton Hosted Product',
      categoryGithub: 'Open-Source GitHub Repository',
      domainLabel: 'Endpoint URL',
      tagsLabel: 'Tags',
      cloneLabel: 'Clone command',
      languageLabel: 'Primary language',
      licenseLabel: 'License',
      updatedLabel: 'Last pushed',
      detailTitle: 'Detailed description',
      gallery: {
        label: 'Product images',
        viewLarge: 'View larger image',
        close: 'Close',
        prev: 'Previous image',
        next: 'Next image',
      },
    },
    footer: {
      tagline: 'Parent holding building and operating practical web platforms and open-source software.',
      ecosystemHeading: 'Ecosystem',
      navigationHeading: 'Navigation',
      copyright: '© 2026 Ravishton. All rights reserved.',
      holdingNote: 'Parent Holding · Web Platforms & Open Source',
    },
  },
  zh: {
    brand: 'Ravishton',
    nav: {
      pillars: '业务板块',
      tools: '旗下产品',
      github: '开源项目',
      company: '关于集团',
    },
    theme: {
      toDark: '深色模式',
      toLight: '浅色模式',
    },
    hero: {
      kicker: 'Ravishton · 数字产品母公司与技术生态',
      title: '构建务实高效的网页基础设施与自主开源软件。',
      subtitle:
        'Ravishton 专注研发并运营独立数字产品矩阵，涵盖 Sonnestra 在线工作台、TrafficGenX 流量压测系统以及 AI-LIVE 开源直播机器人。',
      primaryCta: '探索产品生态',
      secondaryCta: '了解 Ravishton',
      statsWeb: '在线产品',
      statsGithub: '开源项目',
      statsPillars: '核心板块',
      statsMarkets: '支持语言',
      featuredLabel: '核心产品矩阵',
      portfolioTag: 'Ravishton Portfolio',
      spotlightFooter: '由 Ravishton 母公司统一运营',
      viewDirectory: '查看全部',
    },
    search: {
      scopeAll: '全部',
      scopeWeb: '在线产品',
      scopeGithub: '开源项目',
    },
    pillars: {
      sectionTitle: 'Ravishton 核心业务板块',
      sectionSubtitle:
        '旗下每个产品单元均聚焦明确的技术场景，坚持轻量架构与稳定性能。',
      visitVenture: '访问产品',
      items: [
        {
          index: '01.',
          title: '网页工具与效率平台',
          description:
            '打造开箱即用的浏览器端工作空间与实用工具集，消除繁琐安装流程，显著提升个人与工程团队的日常效率。',
          highlights: [
            '100% 浏览器原生运行',
            '即开即用低延迟体验',
            '模块化架构便于扩展',
          ],
          ventureName: 'Sonnestra',
          ventureDomain: 'sonnestra.io.vn',
          ventureUrl: 'https://sonnestra.io.vn',
        },
        {
          index: '02.',
          title: '流量模拟与负载可靠性测试',
          description:
            '提供贴近真实场景的流量模拟与响应基准测试能力，帮助团队在上线前充分验证系统稳定性。',
          highlights: [
            '灵活定制压测流量模型',
            '上线前高并发承压验证',
          ],
          ventureName: 'TrafficGenX',
          ventureDomain: 'trafficgenx.netlify.app',
          ventureUrl: 'https://trafficgenx.netlify.app',
        },
        {
          index: '03.',
          title: '交互式 AI 与开源实验室',
          description:
            '推进面向内容创作者的社区共创开源 AI 软件——代表项目为支持自动读弹幕、智能回复与 VTuber 配置的直播聊天机器人。',
          highlights: [
            '实时自动读取与回复弹幕',
            '支持 VTuber 虚拟形象配置',
            'GitHub 透明化开源协作',
          ],
          ventureName: 'AI-LIVE',
          ventureDomain: 'github.com/SuniSVG/AI-LIVE',
          ventureUrl: 'https://github.com/SuniSVG/AI-LIVE',
        },
      ],
    },
    tools: {
      sectionTitle: '旗下在线产品',
      sectionSubtitle:
        '由 Ravishton 研发与维护的网页应用，打开现代浏览器即可直接运行。',
      searchPlaceholder: '按名称或描述搜索旗下产品或开源项目...',
      shortcutHint: '按 / 键',
      allTags: '全部',
      featuredText: '核心产品',
      webAppText: '网页应用',
      openTool: '打开产品',
      copyLink: '复制链接',
      copied: '已复制',
      details: '详情',
      emptyTitle: '未找到匹配的产品',
      emptyDesc: '请尝试清除搜索关键词或选择其他标签筛选。',
      resetFilter: '重置筛选',
      showingCount: (count, total) => `显示 ${count} / ${total} 个产品`,
    },
    github: {
      sectionTitle: 'GitHub 开源实验室',
      sectionSubtitle:
        'Ravishton 生态体系发起与维护的开源项目，实时同步 GitHub 仓库指标。',
      viewSource: '查看源码',
      starsLabel: 'stars',
      forksLabel: 'forks',
      openSourceText: '开源项目',
      copyClone: '复制克隆命令',
      copiedClone: '已复制',
      emptyTitle: '未找到匹配的开源仓库',
      emptyDesc: '当前搜索关键词没有匹配的 GitHub 仓库。',
      showingCount: (count, total) => `显示 ${count} / ${total} 个仓库`,
    },
    company: {
      sectionTitle: '关于母公司 Ravishton',
      sectionLead:
        '精简高效的多产品控股架构：专注实用工具价值、敏捷交付与透明开源工程。',
      overviewParagraph:
        'Ravishton 摒弃臃肿庞大的单体平台模式，将旗下产品打造为各自独立、定位清晰的技术单元——汇聚 Sonnestra 工具平台、TrafficGenX 压力测试与 AI-LIVE 开源项目。',
      imageCaption: 'Ravishton · 多产品架构与软件工程研发中心',
      imageAlt: '黄昏时分极简现代风格的 Ravishton 建筑外观',
      principlesTitle: '核心运营准则',
      principles: [
        {
          index: '01.',
          title: '独立自主的产品单元',
          detail: '每个平台拥有专属域名、独立迭代节奏与明确的用户定位。',
        },
        {
          index: '02.',
          title: '性能与稳定性优先',
          detail: '精简中间抽象层，确保网页工具响应迅捷、持久可靠。',
        },
        {
          index: '03.',
          title: '持续深耕开源生态',
          detail: '在 GitHub 长期维护并分享高质量的社区开源软件。',
        },
      ],
      factsTitle: '企业概览',
      facts: [
        { label: '母公司品牌', value: 'Ravishton' },
        { label: '运营模式', value: 'Product Studio & Tech Holding' },
        { label: '核心矩阵', value: 'Sonnestra · TrafficGenX · AI-LIVE' },
        { label: '支持语言', value: 'Tiếng Việt · English · 中文' },
      ],
    },
    modal: {
      close: '关闭弹窗',
      categoryWeb: 'Ravishton 旗下网页产品',
      categoryGithub: 'GitHub 开源仓库',
      domainLabel: '访问地址',
      tagsLabel: '分类标签',
      cloneLabel: '克隆命令',
      languageLabel: '主要语言',
      licenseLabel: '开源协议',
      updatedLabel: '最近更新',
      detailTitle: '详细介绍',
      gallery: {
        label: '产品图片',
        viewLarge: '查看大图',
        close: '关闭',
        prev: '上一张',
        next: '下一张',
      },
    },
    footer: {
      tagline: '研发并运营务实高效的网页工具生态与开源软件的母公司。',
      ecosystemHeading: '产品矩阵',
      navigationHeading: '页面导航',
      copyright: '© 2026 Ravishton. 保留所有权利。',
      holdingNote: 'Parent Holding · Web Platforms & Open Source',
    },
  },
};
