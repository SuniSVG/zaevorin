import type { Locale } from './i18n';

export const PAID_SECTION_COPY: Record<Locale, { title: string; subtitle: string; count: (n: number) => string }> = {
  vi: {
    title: 'Ứng dụng trả phí',
    subtitle: 'Các công cụ cần mở khóa bằng số dư tài khoản. Mỗi công cụ chỉ trừ tiền một lần.',
    count: (n) => `${n} ứng dụng`,
  },
  en: {
    title: 'Paid apps',
    subtitle: 'Tools that require a balance to unlock. Each tool is charged once.',
    count: (n) => `${n} apps`,
  },
  zh: {
    title: '付费应用',
    subtitle: '需使用账户余额解锁的工具，每个工具仅扣费一次。',
    count: (n) => `${n} 个应用`,
  },
};
