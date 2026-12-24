import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { verifyWebhookSignature } from '@/lib/payment-signature';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_BODY_BYTES = 8 * 1024;

interface IncomingTransfer {
  eventId: string;
  content: string;
  amount: number;
  incoming: boolean;
}

/**
 * Chuẩn hóa payload. Đổi các trường ở đây nếu nhà cung cấp dùng tên khác.
 * Mặc định: { id, content, transferAmount, transferType: 'in' | 'out' }.
 */
function parseTransfer(payload: unknown): IncomingTransfer | null {
  if (!payload || typeof payload !== 'object') return null;
  const o = payload as Record<string, unknown>;

  const eventId =
    typeof o.id === 'string' || typeof o.id === 'number' ? String(o.id) : null;
  const content = typeof o.content === 'string' ? o.content : '';
  const amount = Number(o.transferAmount);
  const incoming = o.transferType === undefined || o.transferType === 'in';

  if (!eventId || eventId.length > 128) return null;
  if (content.length > 1000) return null;
  if (!Number.isSafeInteger(amount) || amount <= 0 || amount > 1_000_000_000) return null;

  return { eventId, content, amount, incoming };
}

const noStore = { 'Cache-Control': 'no-store' };

export async function POST(request: NextRequest) {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET?.trim();
  if (!secret || secret.length < 32) {
    console.error('PAYMENT_WEBHOOK_SECRET is missing or too short');
    return NextResponse.json({ error: 'not_configured' }, { status: 500, headers: noStore });
  }

  const contentLength = Number(request.headers.get('content-length') ?? '0');
  if (contentLength > MAX_BODY_BYTES) {
    return NextResponse.json({ error: 'payload_too_large' }, { status: 413, headers: noStore });
  }

  const rawBody = await request.text();
  if (rawBody.length > MAX_BODY_BYTES) {
    return NextResponse.json({ error: 'payload_too_large' }, { status: 413, headers: noStore });
  }

  const signature = request.headers.get('x-webhook-signature');
  if (!verifyWebhookSignature(rawBody, signature, secret)) {
    console.warn('payment webhook: bad signature');
    return NextResponse.json({ error: 'unauthorized' }, { status: 401, headers: noStore });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400, headers: noStore });
  }

  const transfer = parseTransfer(payload);
  if (!transfer) {
    return NextResponse.json({ error: 'invalid_payload' }, { status: 400, headers: noStore });
  }

  // Tiền ra (transferType = out) không phải tiền nạp: bỏ qua nhưng vẫn trả 200.
  if (!transfer.incoming) {
    return NextResponse.json({ ok: true, ignored: true }, { headers: noStore });
  }

  try {
    const admin = createAdminClient();
    const { error } = await admin.rpc('confirm_topup', {
      p_event_id: transfer.eventId,
      p_content: transfer.content,
      p_amount_vnd: transfer.amount,
    });
    if (error) throw error;
  } catch (err) {
    // 500 để nhà cung cấp thử lại. Không trả chi tiết lỗi.
    console.error('confirm_topup failed', err instanceof Error ? err.message : 'unknown');
    return NextResponse.json({ error: 'retry' }, { status: 500, headers: noStore });
  }

  return NextResponse.json({ ok: true }, { headers: noStore });
}
