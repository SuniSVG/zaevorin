import { callWithKeys, type EnhanceDeps } from './promptenhance';
import { sanitizeStoryText } from './storytime';

export class ScriptFormatError extends Error {
  constructor(message: string) { super(message); this.name = 'ScriptFormatError'; }
}

export interface ScriptDeps extends EnhanceDeps {
  /** Sau mỗi bước, để worker ghi tiến trình (không bắt buộc). */
  progress?: (msg: string) => void;
}

export const SYSTEM = 'Bạn là biên kịch và đạo diễn hình ảnh cho video ngắn. Chỉ trả về đúng MỘT JSON object theo khung yêu cầu. '
  + 'Không markdown, không lời giải thích, không chữ nào ngoài JSON.';

/** Lấy JSON từ đầu ra model: bỏ hàng rào ``` và chữ thừa quanh object. */
export function parseJsonLoose(text: string): any {
  const t = String(text ?? '').trim().replace(/^```[a-z]*\s*/i, '').replace(/```$/, '').trim();
  const a = t.indexOf('{');
  const b = t.lastIndexOf('}');
  if (a < 0 || b <= a) throw new ScriptFormatError('Không tìm thấy JSON trong đầu ra.');
  try {
    return JSON.parse(t.slice(a, b + 1));
  } catch {
    throw new ScriptFormatError('JSON trong đầu ra không đọc được.');
  }
}

/** Gọi Gemini một bước JSON, thử lại một lần nếu hình dạng sai. */
export async function step<T>(deps: ScriptDeps, prompt: string, validate: (x: any) => T, maxTokens: number): Promise<T> {
  let lastErr: Error | null = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    const p = attempt === 0 ? prompt : `${prompt}\n\nLần trước trả về sai định dạng (${lastErr?.message}). Trả về đúng JSON.`;
    const { text } = await callWithKeys(deps, SYSTEM, p, 0.7, maxTokens);
    try {
      return validate(parseJsonLoose(text));
    } catch (e: any) {
      if (!(e instanceof ScriptFormatError)) throw e;
      lastErr = e;
    }
  }
  throw lastErr ?? new ScriptFormatError('Sai định dạng.');
}

/** Kiểm tra {"prompts": [...]} phải có đúng n chuỗi không rỗng (mỗi chuỗi = 1 scene). */
export function validatePromptList(x: any, n: number, label: string): string[] {
  const list = Array.isArray(x?.prompts) ? x.prompts : null;
  if (!list || list.length !== n) throw new ScriptFormatError(`${label} phải có đúng ${n} prompt.`);
  return list.map((p: any, i: number) => {
    const s = sanitizeStoryText(String(typeof p === 'string' ? p : p?.prompt ?? ''));
    if (!s) throw new ScriptFormatError(`${label} scene ${i + 1} rỗng.`);
    return s;
  });
}
