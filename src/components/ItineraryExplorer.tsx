import { useState } from 'react';
import { ArrowUpRight, PlaneTakeoff } from 'lucide-react';
import ResilientImage from './ResilientImage';
import { withBase } from '../utils/url';

export interface ItineraryDayItem {
  id: string;
  day: number;
  dayCode: string;
  region: 'hanoi' | 'danang';
  regionLabel: string;
  title: string;
  location: string;
  summary: string;
  meals: string;
  transfer: string;
  stay: string;
  albumSlug?: string;
  coverImage?: string;
  coverAlt?: string;
  schedule: Array<{
    time: string;
    activity: string;
  }>;
}

interface ItineraryExplorerProps {
  days: ItineraryDayItem[];
}

type RegionFilter = 'all' | 'hanoi' | 'danang';

export default function ItineraryExplorer({ days }: ItineraryExplorerProps) {
  const [filter, setFilter] = useState<RegionFilter>('all');

  const visibleDays =
    filter === 'all' ? days : days.filter((entry) => entry.region === filter);

  const filterButtons: Array<{ id: RegionFilter; label: string }> = [
    { id: 'all', label: 'All 7 Days' },
    { id: 'hanoi', label: 'Hanoi · 3 Days' },
    { id: 'danang', label: 'Da Nang · 3 Days' },
  ];

  return (
    <div>
      {/* Filter Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#DCE2DF]">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#0D6E5B]">
            Day-by-day route · Powered by Astro Content Collections
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#11221E] [text-wrap:balance]">
            Three days in the North, three days on the Central Coast.
          </h2>
          <p className="mt-3 text-base text-[#4E5E58] leading-relaxed">
            Hanoi, Ha Long Bay, and Ninh Binh anchor the opening half; a morning domestic flight
            carries you south for Ba Na Hills, Hoi An, and a restorative day on My Khe Beach.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter itinerary by region"
          className="inline-flex items-center gap-1 p-1 bg-[#EEF1F0] rounded-lg self-start md:self-auto shrink-0"
        >
          {filterButtons.map((btn) => {
            const active = filter === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(btn.id)}
                className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D6E5B] ${
                  active
                    ? 'bg-white text-[#11221E] shadow-xs'
                    : 'text-[#4E5E58] hover:text-[#11221E]'
                }`}
              >
                {btn.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Editorial Day Rows */}
      <div className="divide-y divide-[#DCE2DF]">
        {visibleDays.map((item) => (
          <article
            key={item.id}
            className="py-10 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch"
          >
            {/* Visual Column */}
            <div className="lg:col-span-5">
              {item.coverImage ? (
                <ResilientImage
                  src={item.coverImage}
                  alt={item.coverAlt || item.title}
                  title={item.title}
                  containerClassName="relative aspect-[4/3] lg:aspect-auto lg:h-full min-h-[260px] rounded-xl overflow-hidden bg-[#E5EBE8]"
                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                />
              ) : (
                <div className="h-full min-h-[240px] rounded-xl bg-[#11221E] text-[#DCE5E2] p-7 sm:p-8 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-xs text-[#9BB3AC]">
                    <span className="tabular-nums">Day {item.dayCode}</span>
                    <span>Da Nang International Airport</span>
                  </div>
                  <div className="my-6">
                    <PlaneTakeoff
                      className="w-7 h-7 text-[#8EC5B7] mb-4"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <p className="font-display text-2xl font-medium text-white leading-snug">
                      Smooth Morning Departure
                    </p>
                    <p className="mt-2 text-sm text-[#A8BBB5] leading-relaxed">
                      Resort check-out, optional Han Market highland coffee stop, and private
                      chauffeur drop-off timed to your flight.
                    </p>
                  </div>
                  <p className="text-xs text-[#8FA49D] border-t border-white/10 pt-4">
                    6 Nights Completed · Hanoi &amp; Da Nang
                  </p>
                </div>
              )}
            </div>

            {/* Content Column */}
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#4E5E58]">
                  <span className="text-[#0D6E5B] font-semibold tabular-nums">
                    Day {item.dayCode}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{item.regionLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.location}</span>
                </div>

                <h3 className="mt-2.5 font-display text-2xl sm:text-[1.75rem] font-semibold tracking-tight text-[#11221E] leading-snug">
                  {item.title}
                </h3>

                <p className="mt-3 text-[15px] text-[#4E5E58] leading-relaxed max-w-2xl">
                  {item.summary}
                </p>

                {/* Structured Time Slots */}
                <dl className="mt-6 space-y-3.5 border-t border-[#E6ECE9] pt-5">
                  {item.schedule.map((slot) => (
                    <div
                      key={slot.time}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 text-sm"
                    >
                      <dt className="sm:col-span-3 font-semibold text-[#11221E]">
                        {slot.time}
                      </dt>
                      <dd className="sm:col-span-9 text-[#4E5E58] leading-relaxed">
                        {slot.activity}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Clean unboxed logistics footer + Album link */}
              <div className="mt-6 pt-5 border-t border-[#E6ECE9] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#4E5E58]">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <span>{item.meals}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.stay}</span>
                </div>

                {item.albumSlug && (
                  <a
                    href={withBase(`/albums/${item.albumSlug}`)}
                    className="inline-flex items-center gap-1 font-semibold text-[#0D6E5B] hover:text-[#095445] whitespace-nowrap shrink-0 transition-colors"
                  >
                    <span>Open Photo Album</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
