import toolsRaw from '@/data/tools.json';
import type { Locale } from './i18n';

export type ToolType = 'web' | 'github' | 'opensource';

/**
 * Ảnh minh họa của sản phẩm.
 * Hiện đang lưu trên Google Drive (file phải để chế độ "Bất kỳ ai có liên kết").
 * `src` có thể là File ID hoặc toàn bộ link chia sẻ dạng https://drive.google.com/file/d/ID/view
 */
export interface ToolImage {
  src: string;
  alt?: string;
  altEn?: string;
  altZh?: string;
}

export interface ToolItem {
  id: string;
  name: string;
  description: string;
  descriptionEn?: string;
  descriptionZh?: string;
  /** Mô tả chi tiết, nhiều đoạn cách nhau bằng một dòng trống (\n\n). */
  detailedDescription?: string;
  detailedDescriptionEn?: string;
  detailedDescriptionZh?: string;
  images?: ToolImage[];
  /**
   * Công cụ trả phí: URL thật lưu trong DB (tool_gated_urls), để `url` là chuỗi rỗng.
   * Client chỉ thấy đường dẫn /api/tools/[id]/open, và route này kiểm tra quyền trước khi chuyển hướng.
   */
  paid?: boolean;
  url: string;
  type: ToolType;
  tags: string[];
  icon?: string;
  featured?: boolean;
  language?: string;
  stars?: number;
  forks?: number;
  updatedAt?: string;
  license?: string;
}

export function getAllTools(): ToolItem[] {
  return toolsRaw as ToolItem[];
}

export function getWebTools(items: ToolItem[] = getAllTools()): ToolItem[] {
  return items.filter((item) => item.type === 'web');
}

export function getGithubRepos(items: ToolItem[] = getAllTools()): ToolItem[] {
  return items.filter((item) => item.type !== 'web');
}

export function getUniqueTags(items: ToolItem[]): string[] {
  const tagSet = new Set<string>();
  for (const item of items) {
    for (const tag of item.tags) {
      tagSet.add(tag);
    }
  }
  return Array.from(tagSet).sort((a, b) => a.localeCompare(b));
}

export function extractHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

/** Đường dẫn để mở công cụ. Công cụ trả phí đi qua route kiểm tra quyền. */
export function openHref(tool: ToolItem): string {
  return tool.paid ? `/api/tools/${tool.id}/open` : tool.url;
}

/* ---------- Ảnh & mô tả chi tiết ---------- */

/** Lấy File ID từ File ID thuần hoặc từ link Google Drive. */
export function extractDriveFileId(src: string): string | null {
  const value = src.trim();
  if (/^[A-Za-z0-9_-]{20,}$/.test(value)) return value;
  const match =
    value.match(/\/d\/([A-Za-z0-9_-]+)/) ?? value.match(/[?&]id=([A-Za-z0-9_-]+)/);
  return match ? match[1] : null;
}

/**
 * Chuyển link Drive thành URL ảnh có thể nhúng trong <img>.
 * Đây là điểm duy nhất cần sửa khi chuyển sang host ảnh khác sau này.
 */
export function driveImageUrl(src: string, width = 1200): string | null {
  const id = extractDriveFileId(src);
  return id ? `https://drive.google.com/thumbnail?id=${id}&sz=w${width}` : null;
}

export function getImageAlt(image: ToolImage, locale: Locale, fallback: string): string {
  if (locale === 'zh') return image.altZh || image.alt || fallback;
  if (locale === 'en') return image.altEn || image.alt || fallback;
  return image.alt || fallback;
}

export function getDetailedDescription(item: ToolItem, locale: Locale): string | undefined {
  if (locale === 'zh') return item.detailedDescriptionZh || item.detailedDescription;
  if (locale === 'en') return item.detailedDescriptionEn || item.detailedDescription;
  return item.detailedDescription;
}

export function splitParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}
