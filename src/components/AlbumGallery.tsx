import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import ResilientImage from './ResilientImage';
import { withBase } from '../utils/url';

export interface AlbumPhotoItem {
  id: string;
  src: string;
  alt: string;
  title: string;
  caption: string;
  location: string;
  timeOfDay: string;
  dayLabel: string;
  featured?: boolean;
}

interface AlbumGalleryProps {
  albumTitle: string;
  photos: AlbumPhotoItem[];
}

export default function AlbumGallery({ albumTitle, photos }: AlbumGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveIndex(null);
      } else if (event.key === 'ArrowRight') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % photos.length
        );
      } else if (event.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + photos.length) % photos.length
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, photos.length]);

  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;

  return (
    <div>
      {/* Editorial Asymmetric Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {photos.map((photo, index) => {
          const isWide = index === 0 || (photo.featured && photos.length > 2 && index === 1);
          return (
            <figure
              key={photo.id}
              className={`${
                isWide && index === 0 ? 'md:col-span-12' : 'md:col-span-6'
              } group`}
            >
              <button
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Inspect photograph: ${photo.title}`}
                className="relative block w-full text-left rounded-xl overflow-hidden bg-[#E5EBE8] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0D6E5B]"
              >
                <ResilientImage
                  src={photo.src}
                  alt={photo.alt}
                  title={photo.title}
                  loading={index === 0 ? 'eager' : 'lazy'}
                  containerClassName={
                    index === 0 ? 'aspect-[16/9] w-full' : 'aspect-[4/3] w-full'
                  }
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
                <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#11221E]/85 text-white text-xs font-medium backdrop-blur-xs opacity-90 group-hover:opacity-100 transition-opacity">
                  <Expand className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Inspect Frame</span>
                </span>
              </button>

              <figcaption className="mt-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="max-w-2xl">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#4E5E58]">
                    <span className="font-semibold text-[#0D6E5B] tabular-nums">
                      Frame {String(index + 1).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{photo.dayLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{photo.location}</span>
                    <span aria-hidden="true">·</span>
                    <span>{photo.timeOfDay}</span>
                  </div>
                  <h3 className="mt-1.5 font-display text-xl font-semibold text-[#11221E]">
                    {photo.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#4E5E58] leading-relaxed">
                    {photo.caption}
                  </p>
                </div>
              </figcaption>
            </figure>
          );
        })}
      </div>

      {/* Lightbox Modal */}
      {activePhoto && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${albumTitle} — ${activePhoto.title}`}
          className="fixed inset-0 z-50 bg-[#0B1512]/95 backdrop-blur-sm flex flex-col justify-between p-4 sm:p-8"
        >
          {/* Top Bar */}
          <div className="max-w-[1280px] w-full mx-auto flex items-center justify-between gap-4 text-sm text-[#DCE5E2]">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm">
              <span className="font-semibold text-white">{albumTitle}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums text-[#9DB3AC]">
                {String(activeIndex + 1).padStart(2, '0')} /{' '}
                {String(photos.length).padStart(2, '0')}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-white bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
              <span>Close</span>
            </button>
          </div>

          {/* Active Image */}
          <div className="max-w-[1160px] w-full mx-auto my-4 flex-1 flex items-center justify-center relative min-h-0">
            <img
              src={withBase(activePhoto.src)}
              alt={activePhoto.alt}
              referrerPolicy="no-referrer"
              className="max-h-[68vh] w-auto max-w-full rounded-lg object-contain"
            />
          </div>

          {/* Caption & Navigation */}
          <div className="max-w-[1160px] w-full mx-auto border-t border-white/15 pt-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#9DB3AC]">
                <span>{activePhoto.dayLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{activePhoto.location}</span>
                <span aria-hidden="true">·</span>
                <span>{activePhoto.timeOfDay}</span>
              </div>
              <p className="mt-1 font-display text-lg sm:text-xl font-medium text-white">
                {activePhoto.title}
              </p>
              <p className="mt-1 text-sm text-[#C3D3CE] leading-relaxed">
                {activePhoto.caption}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((activeIndex - 1 + photos.length) % photos.length)
                }
                className="inline-flex items-center gap-1 px-4 py-2.5 rounded-lg text-xs font-medium text-white bg-white/10 hover:bg-white/20 transition-colors cursor-pointer whitespace-nowrap"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex((activeIndex + 1) % photos.length)}
                className="inline-flex items-center gap-1 px-4 py-2.5 rounded-lg text-xs font-medium text-white bg-white/10 hover:bg-white/20 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
