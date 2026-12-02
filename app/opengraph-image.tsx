import { ImageResponse } from 'next/og';

export const alt = 'Ravishton – Tập đoàn Công nghệ & Hệ sinh thái Số';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#0a0a0b',
          color: '#fafafa',
          padding: '64px 72px',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 22,
            color: '#a3a3a3',
          }}
        >
          <span>Ravishton</span>
          <span style={{ color: '#3b82f6', fontWeight: 600 }}>Parent Company & Ecosystem</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div
            style={{
              fontSize: 72,
              fontWeight: 700,
              lineHeight: 1.05,
              letterSpacing: '-0.02em',
              color: '#ffffff',
            }}
          >
            Ravishton
          </div>
          <div
            style={{
              fontSize: 30,
              lineHeight: 1.4,
              color: '#d4d4d4',
              maxWidth: '940px',
            }}
          >
            Tập đoàn Công nghệ & Hệ sinh thái Số — Vận hành Sonnestra, TrafficGenX và dự án mã nguồn mở AI-LIVE.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 28,
            borderTop: '1px solid #262626',
            paddingTop: 28,
            fontSize: 22,
            color: '#a3a3a3',
          }}
        >
          <span>Sonnestra</span>
          <span>·</span>
          <span>TrafficGenX</span>
          <span>·</span>
          <span>AI-LIVE</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
