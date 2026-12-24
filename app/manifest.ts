import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Ravishton – Tập đoàn Công nghệ & Hệ sinh thái Số',
    short_name: 'Ravishton',
    description:
      'Ravishton phát triển và vận hành hệ sinh thái công cụ web Sonnestra, kiểm thử lưu lượng TrafficGenX và dự án mã nguồn mở AI-LIVE.',
    start_url: '/',
    display: 'standalone',
    background_color: '#fafafa',
    theme_color: '#0a0a0a',
    icons: [
      {
        src: '/icon.png',
        sizes: '512x512',
        type: 'image/png',
      },
      {
        src: '/apple-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
  };
}
