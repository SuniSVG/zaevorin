import { NextResponse } from 'next/server';
import { detectRequestLocale } from '@/lib/geo';

export async function GET() {
  const result = await detectRequestLocale();
  return NextResponse.json(result, {
    headers: {
      'Cache-Control': 'no-store',
    },
  });
}
