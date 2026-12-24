/**
 * Chỉ cho phép chuyển hướng nội bộ (đường dẫn bắt đầu bằng một dấu /).
 * Chặn open redirect kiểu `//evil.com`, `/\evil.com`, hoặc URL tuyệt đối.
 */
export function safeNextPath(value: string | null | undefined, fallback = '/account'): string {
  if (!value || value.length > 512) return fallback;
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return fallback;
  if (/[\u0000-\u001f\u007f]/.test(value)) return fallback;
  return value;
}
