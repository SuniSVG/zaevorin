import toolsRaw from '@/data/tools.json';

export type ToolType = 'web' | 'github' | 'opensource';

export interface ToolItem {
  id: string;
  name: string;
  description: string;
  descriptionEn?: string;
  descriptionZh?: string;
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
