/**
 * Cờ tính năng. Hiện tất cả công cụ đều miễn phí (0đ), nên nạp tiền bị ẩn.
 * Chỉ bật ENABLE_TOPUP=true khi thật sự thu phí, và phải có Điều khoản thanh toán tương ứng.
 */
export function isTopupEnabled(): boolean {
  return process.env.ENABLE_TOPUP === 'true';
}
