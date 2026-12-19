import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import ResilientImage from './ResilientImage';
import { withBase } from '../utils/url';

export interface AlbumSummaryItem {
  slug: string;
  order: number;
  title: string;
  subtitle: string;
  region: 'hanoi' | 'danang';
  regionLabel: string;
  daysCovered: string;
  location: string;
  cameraNotes: string;
  coverImage: string;
  coverAlt: string;
  photoCount: number;
}

interface AlbumsGridProps {
  albums: AlbumSummaryItem[];
}

type AlbumFilter = 'all' | 'hanoi' | 'danang';

export default function AlbumsGrid({ albums }: AlbumsGridProps) {
  const [regionFilter, setRegionFilter] = useState<AlbumFilter>('all');

  const filtered =
    regionFilter === 'all'
      ? albums
      : albums.filter((album) => album.region === regionFilter);

  const tabs: Array<{ id: AlbumFilter; label: string }> = [
    { id: 'all', label: 'All Albums' },
    { id: 'hanoi', label: 'Hanoi & North' },
    { id: 'danang', label: 'Da Nang & Coast' },
  ];

  return (
    <div>
      {/* Interactive Filter Control */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-[#DCE2DF]">
        <p className="text-sm text-[#4E5E58] tabular-nums">
          Showing {filtered.length} of {albums.length} curated destination albums
        </p>

        <div
          role="tablist"
          aria-label="Filter albums by region"
          className="inline-flex items-center gap-1 p-1 bg-[#EEF1F0] rounded-lg self-start sm:self-auto"
        >
          {tabs.map((tab) => {
            const active = regionFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setRegionFilter(tab.id)}
                className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D6E5B] ${
                  active
                    ? 'bg-white text-[#11221E] shadow-xs'
                    : 'text-[#4E5E58] hover:text-[#11221E]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Asymmetric Editorial Album Grid */}
      <div className="mt-10 grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10">
        {filtered.map((album, idx) => {
          const isLarge = filtered.length > 2 && (idx === 0 || idx === 3);
          return (
            <article
              key={album.slug}
              className={`${
                isLarge ? 'md:col-span-7' : 'md:col-span-5'
              } group flex flex-col justify-between bg-white border border-[#DCE2DF] rounded-2xl overflow-hidden transition-colors duration-150 hover:border-[#B6C5BF]`}
            >
              <a
                href={withBase(`/albums/${album.slug}`)}
                className="block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D6E5B]"
              >
                <ResilientImage
                  src={album.coverImage}
                  alt={album.coverAlt}
                  title={album.title}
                  loading={idx < 2 ? 'eager' : 'lazy'}
                  containerClassName="aspect-[16/10] w-full overflow-hidden bg-[#E5EBE8]"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </a>

              <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#4E5E58]">
                    <span className="font-semibold text-[#0D6E5B]">{album.regionLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{album.daysCovered}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{album.photoCount} frames</span>
                  </div>

                  <h2 className="mt-2.5 font-display text-2xl font-semibold tracking-tight text-[#11221E]">
                    <a
                      href={withBase(`/albums/${album.slug}`)}
                      className="hover:text-[#0D6E5B] transition-colors"
                    >
                      {album.title}
                    </a>
                  </h2>

                  <p className="mt-2.5 text-sm text-[#4E5E58] leading-relaxed">
                    {album.subtitle}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#E6ECE9] flex items-center justify-between gap-4 text-xs">
                  <span className="text-[#4E5E58] truncate">{album.cameraNotes}</span>
                  <a
                    href={withBase(`/albums/${album.slug}`)}
                    className="inline-flex items-center gap-1 font-semibold text-[#0D6E5B] group-hover:text-[#095445] whitespace-nowrap shrink-0"
                  >
                    <span>View Album</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
