export type PackageId = 'couple' | 'solo';

export interface PackageOption {
  id: PackageId;
  name: string;
  tagline: string;
  minPrice: number;
  maxPrice: number;
  unitLabel: string;
  perPersonNote: string;
  savingsNote?: string;
  highlights: string[];
}

export const TRIP_PACKAGES: Record<PackageId, PackageOption> = {
  solo: {
    id: 'solo',
    name: 'Solo Explorer',
    tagline: 'Private room throughout Hanoi and Da Nang with full guided access.',
    minPrice: 99000,
    maxPrice: 110000,
    unitLabel: 'per person',
    perPersonNote: 'Single-occupancy 4-star boutique rooms',
    highlights: [
      '6 nights in 4-star Hanoi Old Quarter & My Khe beachfront stays',
      'Included Hanoi to Da Nang domestic flight with 20kg baggage',
      'Ha Long Bay cruise, Ninh Binh boat & Ba Na Hills Golden Bridge tickets',
      'Hoi An basket boat, lantern walk & private airport transfers',
    ],
  },
  couple: {
    id: 'couple',
    name: 'Couple Escape',
    tagline: 'Built for two — shared boutique suites, private transfers, and maximum savings.',
    minPrice: 130000,
    maxPrice: 150000,
    unitLabel: 'for 2 travelers',
    perPersonNote: '₹65,000–₹75,000 per person · Save ₹68,000–₹70,000 vs two solo bookings',
    savingsNote: 'Most popular · Best value for pairs',
    highlights: [
      '6 nights in king-bed boutique suites across Hanoi & My Khe Beach',
      '2 domestic Hanoi to Da Nang flights with 20kg checked luggage each',
      'Ha Long Bay cruise, Ninh Binh sampan & Ba Na Hills cable car for two',
      'Hoi An twilight lantern boat + beachfront farewell dinner for two',
    ],
  },
};

export interface InclusionGroup {
  number: string;
  title: string;
  items: string[];
}

export const INCLUSION_GROUPS: InclusionGroup[] = [
  {
    number: '01.',
    title: 'Boutique Stays & Domestic Flight',
    items: [
      '3 nights in Hanoi Old Quarter (4-star boutique hotel near Hoan Kiem Lake)',
      '3 nights in Da Nang (4-star coastal resort steps from My Khe Beach)',
      'Direct Hanoi (HAN) to Da Nang (DAD) domestic flight with 20kg check-in baggage',
    ],
  },
  {
    number: '02.',
    title: 'Signature Excursions & Entry Tickets',
    items: [
      'Full-day Ha Long Bay luxury cruise with Sung Sot Cave & Luon Cave kayaking',
      'Full-day Ninh Binh excursion: Hoa Lu Citadel, Trang An boat & Mua Cave peak',
      'Sun World Ba Na Hills round-trip cable car, Golden Bridge & French Village',
      'Hoi An Cam Thanh coconut basket boat, Ancient Town heritage pass & river lantern',
    ],
  },
  {
    number: '03.',
    title: 'Curated Meals & Private Transfers',
    items: [
      'Daily buffet breakfast at both Hanoi and Da Nang hotels (6 mornings)',
      'Ha Long Bay seafood lunch, Ninh Binh regional lunch & Ba Na Hills highland lunch',
      'Welcome Hanoi egg coffee walk, Hoi An specialty dinner & My Khe farewell dinner',
      'All private AC airport pickups, expressway transfers & coastal chauffeured drives',
    ],
  },
  {
    number: '04.',
    title: 'Dedicated Concierge & Clarity',
    items: [
      'English-speaking local guides across Hanoi, Ha Long, Ninh Binh, Ba Na & Hoi An',
      'Vietnam e-Visa documentation assistance before departure',
      'Excluded for transparency: international return flights, personal shopping & optional spa',
    ],
  },
];

export interface TravelerReview {
  quote: string;
  name: string;
  meta: string;
  outcome: string;
}

export const TRAVELER_REVIEWS: TravelerReview[] = [
  {
    quote:
      'We were worried seven days across North and Central Vietnam would feel rushed. Having the Hanoi–Da Nang flight, Ha Long Bay expressway van, and My Khe beach rest day built in made every transition effortless.',
    name: 'Ananya & Rohan Mehta',
    meta: 'Couple Escape · Bengaluru · Traveled October 2026',
    outcome: 'Estimated at ₹1,30,000–₹1,50,000 total — saved up to ₹70,000 compared to planning solo tiers.',
  },
  {
    quote:
      'Traveling solo to Vietnam felt completely smooth from Noi Bai pickup to Da Nang drop-off. Ninh Binh at sunset and the blue-hour lantern boat in Hoi An were easily the two highlights of my year.',
    name: 'Karthik Subramanian',
    meta: 'Solo Explorer · Chennai · Traveled September 2026',
    outcome: 'Confirmed callback in 10 minutes with custom vegetarian meals arranged across all 7 days.',
  },
];

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function formatINRRange(min: number, max: number): string {
  return `${formatINR(min)} – ${formatINR(max)}`;
}
