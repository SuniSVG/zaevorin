/**
 * Phiên bản điều khoản/chính sách hiện hành. Khi nội dung thay đổi có ý nghĩa pháp lý,
 * đổi ngày ở đây (định dạng YYYY-MM-DD). Hệ thống ghi nhận consent theo phiên bản này.
 */
export const LEGAL_VERSION = '2026-12-24';
export const LEGAL_DATE_LABEL = '24/12/2026';

export interface LegalEntity {
  name: string;
  taxCode: string;
  address: string;
  contactEmail: string;
  privacyEmail: string;
}

/**
 * Thông tin pháp nhân lấy từ biến môi trường. Nếu thiếu, trang hiển thị placeholder
 * rõ ràng thay vì một thông tin giả. Chủ sở hữu phải điền trước khi công bố.
 */
export function getLegalEntity(): LegalEntity {
  const pick = (key: string) => process.env[key]?.trim() || `[CHƯA CẤU HÌNH: ${key}]`;
  return {
    name: pick('LEGAL_ENTITY_NAME'),
    taxCode: pick('LEGAL_TAX_CODE'),
    address: pick('LEGAL_ADDRESS'),
    contactEmail: pick('LEGAL_CONTACT_EMAIL'),
    privacyEmail: pick('LEGAL_PRIVACY_EMAIL'),
  };
}
