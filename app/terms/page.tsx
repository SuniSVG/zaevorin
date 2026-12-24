import type { Metadata } from 'next';
import LegalDocumentView from '@/components/legal/LegalDocumentView';
import { getLegalEntity } from '@/lib/legal';
import { termsDocument } from '@/lib/legal-content';

export const metadata: Metadata = {
  title: 'Điều khoản sử dụng | Ravishton',
  description: 'Điều khoản sử dụng website và các công cụ của Ravishton.',
  alternates: { canonical: '/terms' },
};

export default function TermsPage() {
  return <LegalDocumentView doc={termsDocument(getLegalEntity())} />;
}
