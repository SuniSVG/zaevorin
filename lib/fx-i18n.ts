import type { Locale } from './i18n';

export const fxText: Record<Locale, { festiveLabel: string; festiveAria: string; backTop: string }> = {
  vi: { festiveLabel: 'Hiệu ứng lễ', festiveAria: 'Bật hoặc tắt hiệu ứng mùa lễ', backTop: 'Lên đầu trang' },
  en: { festiveLabel: 'Festive FX', festiveAria: 'Turn festive effects on or off', backTop: 'Back to top' },
  zh: { festiveLabel: '节日特效', festiveAria: '开启或关闭节日特效', backTop: '回到顶部' },
};
