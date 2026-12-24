'use client';

import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { Locale } from '@/lib/i18n';
import { driveImageUrl, getImageAlt, type ToolImage } from '@/lib/tools';

export interface GalleryLabels {
  label: string;
  viewLarge: string;
  close: string;
  prev: string;
  next: string;
}

interface ToolGalleryProps {
  images: ToolImage[];
  locale: Locale;
  labels: GalleryLabels;
  name: string;
}

interface GalleryItem {
  index: number;
  thumb: string;
  full: string;
  alt: string;
}

export default function ToolGallery({ images, locale, labels, name }: ToolGalleryProps) {

  const items: GalleryItem[] = [];
  images.forEach((image, index) => {
    const thumb = driveImageUrl(image.src, 800);
    const full = driveImageUrl(image.src, 1600);
    if (thumb && full) {
      items.push({ index, thumb, full, alt: getImageAlt(image, locale, name) });
    }
  });

  // Ảnh không tải được (chưa chia sẻ, hết quota Drive...) sẽ bị ẩn thay vì hiện icon vỡ.
  const [failed, setFailed] = useState<Set<number>>(() => new Set());
  const visible = items.filter((item) => !failed.has(item.index));

  // Vị trí ảnh đang mở trong lightbox (theo danh sách `visible`), null = đóng.
  const [openAt, setOpenAt] = useState<number | null>(null);

  useEffect(() => {
    if (openAt === null) return;
    document.body.dataset.lightboxOpen = 'true';

    const count = visible.length;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenAt(null);
      } else if (e.key === 'ArrowRight' && count > 0) {
        setOpenAt((i) => (i === null ? null : (i + 1) % count));
      } else if (e.key === 'ArrowLeft' && count > 0) {
        setOpenAt((i) => (i === null ? null : (i - 1 + count) % count));
      }
    };
    // Capture: xử lý trước listener của modal cha, và modal cha sẽ bỏ qua Escape nhờ cờ trên body.
    window.addEventListener('keydown', onKey, true);
    return () => {
      delete document.body.dataset.lightboxOpen;
      window.removeEventListener('keydown', onKey, true);
    };
  }, [openAt, visible.length]);

  if (visible.length === 0) return null;

  const current = openAt !== null ? visible[openAt] : null;

  const markFailed = (index: number) =>
    setFailed((prev) => new Set(prev).add(index));

  return (
    <div>
      <p className="text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-2">
        {labels.label}
      </p>

      <ul className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-2 -mx-1 px-1">
        {visible.map((item, position) => (
          <li key={item.index} className="snap-start shrink-0 w-[min(100%,20rem)]">
            <button
              type="button"
              onClick={() => setOpenAt(position)}
              aria-label={`${labels.viewLarge}: ${item.alt}`}
              className="block w-full aspect-video overflow-hidden rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-950 cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.thumb}
                alt={item.alt}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => markFailed(item.index)}
                className="w-full h-full object-cover"
              />
            </button>
          </li>
        ))}
      </ul>

      {current && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={current.alt}
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-8 bg-black/85"
          onClick={() => setOpenAt(null)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={current.full}
            alt={current.alt}
            referrerPolicy="no-referrer"
            onError={() => markFailed(current.index)}
            onClick={(e) => e.stopPropagation()}
            className="max-h-full max-w-full object-contain rounded-md"
          />

          <button
            type="button"
            onClick={() => setOpenAt(null)}
            aria-label={labels.close}
            className="absolute top-4 right-4 p-2 rounded-lg text-white/90 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>

          {visible.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenAt((i) => (i === null ? null : (i - 1 + visible.length) % visible.length));
                }}
                aria-label={labels.prev}
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-lg text-white/90 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <ChevronLeft className="w-7 h-7" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenAt((i) => (i === null ? null : (i + 1) % visible.length));
                }}
                aria-label={labels.next}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-lg text-white/90 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <ChevronRight className="w-7 h-7" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
