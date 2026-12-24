import Link from 'next/link';
import type { LegalDocument } from '@/lib/legal-content';
import { LEGAL_DATE_LABEL, LEGAL_VERSION } from '@/lib/legal';

export default function LegalDocumentView({ doc }: { doc: LegalDocument }) {
  return (
    <main className="max-w-3xl mx-auto px-6 py-12">
      <nav aria-label="Breadcrumb" className="text-xs font-mono text-neutral-500">
        <Link href="/" className="hover:text-blue-600">Ravishton</Link> / <span>{doc.title}</span>
      </nav>

      <h1 className="mt-6 font-display text-3xl sm:text-4xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
        {doc.title}
      </h1>
      <p className="mt-3 text-xs font-mono text-neutral-500">
        Phiên bản {LEGAL_VERSION} · Có hiệu lực từ {LEGAL_DATE_LABEL}
      </p>
      <p className="mt-6 text-base leading-relaxed text-neutral-700 dark:text-neutral-300">{doc.intro}</p>

      <div className="mt-10 space-y-10">
        {doc.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="font-display text-xl font-semibold text-neutral-900 dark:text-neutral-100">
              {section.heading}
            </h2>
            {section.paragraphs?.map((p, i) => (
              <p key={`p-${i}`} className="mt-3 leading-relaxed text-neutral-700 dark:text-neutral-300">{p}</p>
            ))}
            {section.items && (
              <ul className="mt-3 list-disc pl-5 space-y-2 leading-relaxed text-neutral-700 dark:text-neutral-300">
                {section.items.map((item, i) => <li key={`i-${i}`}>{item}</li>)}
              </ul>
            )}
            {section.closing?.map((p, i) => (
              <p key={`c-${i}`} className="mt-3 leading-relaxed text-neutral-700 dark:text-neutral-300">{p}</p>
            ))}
          </section>
        ))}
      </div>

      <p className="mt-14 border-t border-neutral-200 dark:border-neutral-800 pt-6 text-xs text-neutral-500">
        Bản tiếng Việt là bản có giá trị pháp lý. Các phiên bản ngôn ngữ khác chỉ mang tính tham khảo.
      </p>
    </main>
  );
}
