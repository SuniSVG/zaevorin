import type { Metadata } from 'next';
import LegalDocumentView from '@/components/legal/LegalDocumentView';
import { getLegalEntity } from '@/lib/legal';
import { securityDocument } from '@/lib/legal-content';

export const metadata: Metadata = {
  title: 'Chính sách an toàn thông tin | Ravishton',
  description: 'Các biện pháp bảo mật của Ravishton và cách báo cáo lỗ hổng.',
  alternates: { canonical: '/security' },
};

export default function SecurityPage() {
  return <LegalDocumentView doc={securityDocument(getLegalEntity())} />;
}
