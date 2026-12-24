import type { Metadata } from 'next';
import LegalDocumentView from '@/components/legal/LegalDocumentView';
import { getLegalEntity } from '@/lib/legal';
import { privacyDocument } from '@/lib/legal-content';

export const metadata: Metadata = {
  title: 'Chính sách bảo mật | Ravishton',
  description: 'Cách Ravishton thu thập, sử dụng và bảo vệ dữ liệu cá nhân của bạn.',
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPage() {
  return <LegalDocumentView doc={privacyDocument(getLegalEntity())} />;
}
