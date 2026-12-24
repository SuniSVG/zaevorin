'use client';

import { useState } from 'react';
import type { Locale } from '@/lib/i18n';
import { driveImageUrl, getImageAlt, type ToolImage } from '@/lib/tools';

interface ToolCoverProps {
  image: ToolImage;
  locale: Locale;
  fallbackAlt: string;
}

/** Ảnh bìa đầu trang của card. Dùng margin âm để tràn tới mép card (card có padding p-6). */
export default function ToolCover({ image, locale, fallbackAlt }: ToolCoverProps) {
  const [failed, setFailed] = useState(false);
  const src = driveImageUrl(image.src, 800);

  if (!src || failed) return null;

  return (
    <div className="-mx-6 -mt-6 mb-5 aspect-video overflow-hidden rounded-t-xl border-b border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-950">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={getImageAlt(image, locale, fallbackAlt)}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover"
      />
    </div>
  );
}
