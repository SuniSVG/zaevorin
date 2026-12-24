import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Xác minh chữ ký webhook dạng: `X-Webhook-Signature: t=<unix>,v1=<hex>`
 * với v1 = HMAC-SHA256(secret, `${t}.${rawBody}`).
 *
 * - So sánh bằng timingSafeEqual (chống timing attack).
 * - Từ chối timestamp lệch quá `toleranceSec` (chống replay).
 * Nếu nhà cung cấp thanh toán dùng cơ chế khác (API key, chữ ký khác), chỉ cần
 * sửa hàm này; phần còn lại của webhook không đổi.
 */
export function verifyWebhookSignature(
  rawBody: string,
  header: string | null,
  secret: string,
  options: { nowSec?: number; toleranceSec?: number } = {},
): boolean {
  if (!header || !secret) return false;

  const nowSec = options.nowSec ?? Math.floor(Date.now() / 1000);
  const tolerance = options.toleranceSec ?? 300;

  let timestamp: number | undefined;
  let signatureHex: string | undefined;
  for (const part of header.split(',')) {
    const idx = part.indexOf('=');
    if (idx < 0) continue;
    const key = part.slice(0, idx).trim();
    const value = part.slice(idx + 1).trim();
    if (key === 't') timestamp = Number(value);
    if (key === 'v1') signatureHex = value;
  }

  if (timestamp === undefined || !Number.isInteger(timestamp)) return false;
  if (!signatureHex || !/^[a-f0-9]{64}$/i.test(signatureHex)) return false;
  if (Math.abs(nowSec - timestamp) > tolerance) return false;

  const expected = createHmac('sha256', secret).update(`${timestamp}.${rawBody}`).digest();
  const received = Buffer.from(signatureHex, 'hex');
  if (expected.length !== received.length) return false;
  return timingSafeEqual(expected, received);
}
