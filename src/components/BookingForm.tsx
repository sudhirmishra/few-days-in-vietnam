import { useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  Minus,
  PhoneCall,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { formatINRRange, TRIP_PACKAGES, type PackageId } from '../data/tripConfig';

interface ConfirmedBooking {
  referenceId: string;
  createdAt: string;
  packageId: PackageId;
  units: number;
  travelerCount: number;
  totalMinAmount: number;
  totalMaxAmount: number;
  fullName: string;
  countryCode: string;
  phoneNumber: string;
  departureDate: string;
  notes: string;
}

const STORAGE_KEY = 'velari_vietnam_booking_v1';

const COUNTRY_CODES = [
  { code: '+91', label: '+91 (IN)' },
  { code: '+1', label: '+1 (US/CA)' },
  { code: '+44', label: '+44 (UK)' },
  { code: '+65', label: '+65 (SG)' },
  { code: '+971', label: '+971 (AE)' },
  { code: '+61', label: '+61 (AU)' },
];

function getDefaultDepartureDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 30);
  return date.toISOString().split('T')[0];
}

function generateBookingRef(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `VV-2026-${suffix}`;
}

export default function BookingForm() {
  const [packageId, setPackageId] = useState<PackageId>('couple');
  const [units, setUnits] = useState<number>(1);
  const [fullName, setFullName] = useState<string>('');
  const [countryCode, setCountryCode] = useState<string>('+91');
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [departureDate, setDepartureDate] = useState<string>(getDefaultDepartureDate);
  const [notes, setNotes] = useState<string>('');
  const [errors, setErrors] = useState<{ fullName?: string; phoneNumber?: string }>({});
  const [confirmation, setConfirmation] = useState<ConfirmedBooking | null>(null);
  const [copiedRef, setCopiedRef] = useState<boolean>(false);

  // Sync saved booking confirmation from localStorage and listen for Pricing CTA selections
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ConfirmedBooking & { totalAmount?: number };
        if (parsed && parsed.referenceId) {
          if (typeof parsed.totalMinAmount === 'number' && typeof parsed.totalMaxAmount === 'number') {
            setConfirmation(parsed);
          } else if (typeof parsed.totalAmount === 'number') {
            setConfirmation({
              ...parsed,
              totalMinAmount: parsed.totalAmount,
              totalMaxAmount: parsed.totalAmount,
            });
          }
        }
      }
    } catch {
      // Ignore storage read errors
    }

    const params = new URLSearchParams(window.location.search);
    const paramPkg = params.get('package');
    if (paramPkg === 'solo' || paramPkg === 'couple') {
      setPackageId(paramPkg);
    }

    const handleSelectPackage = (event: Event) => {
      const customEvent = event as CustomEvent<{ packageId: PackageId }>;
      const nextPkg = customEvent.detail?.packageId;
      if (nextPkg === 'solo' || nextPkg === 'couple') {
        setPackageId(nextPkg);
        setUnits(1);
        setConfirmation(null);
      }
    };

    window.addEventListener('velari:select-package', handleSelectPackage);
    return () => window.removeEventListener('velari:select-package', handleSelectPackage);
  }, []);

  const selectedPackage = TRIP_PACKAGES[packageId];
  const travelerCount = packageId === 'couple' ? units * 2 : units;
  const totalMinAmount = selectedPackage.minPrice * units;
  const totalMaxAmount = selectedPackage.maxPrice * units;
  const formattedTotalRange = formatINRRange(totalMinAmount, totalMaxAmount);

  const validateAndSubmit = (event: FormEvent) => {
    event.preventDefault();

    const nextErrors: { fullName?: string; phoneNumber?: string } = {};
    const trimmedName = fullName.trim();
    const digitsOnly = phoneNumber.replace(/\D/g, '');

    if (trimmedName.length < 2) {
      nextErrors.fullName = 'Please enter your full name so our specialist can greet you.';
    }

    if (digitsOnly.length < 8 || digitsOnly.length > 15) {
      nextErrors.phoneNumber = 'Enter a valid 10-digit mobile number for your confirmation call.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});

    const nextBooking: ConfirmedBooking = {
      referenceId: generateBookingRef(),
      createdAt: new Date().toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      packageId,
      units,
      travelerCount,
      totalMinAmount,
      totalMaxAmount,
      fullName: trimmedName,
      countryCode,
      phoneNumber: phoneNumber.trim(),
      departureDate,
      notes: notes.trim(),
    };

    setConfirmation(nextBooking);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextBooking));
    } catch {
      // Ignore storage write errors
    }
  };

  const handleCopyReference = async () => {
    if (!confirmation) return;
    try {
      await navigator.clipboard.writeText(confirmation.referenceId);
      setCopiedRef(true);
      window.setTimeout(() => setCopiedRef(false), 2000);
    } catch {
      setCopiedRef(false);
    }
  };

  const handleDownloadPass = () => {
    if (!confirmation) return;
    const pkg = TRIP_PACKAGES[confirmation.packageId];
    const lines = [
      'VELARI VIETNAM — INSTANT BOOKING CONFIRMATION',
      '===========================================',
      `Booking Reference : ${confirmation.referenceId}`,
      `Status            : Confirmed (Priority Callback Queued)`,
      `Booked On         : ${confirmation.createdAt}`,
      '',
      'TRAVELER DETAILS',
      `Name              : ${confirmation.fullName}`,
      `Callback Phone    : ${confirmation.countryCode} ${confirmation.phoneNumber}`,
      `Preferred Date    : ${confirmation.departureDate}`,
      '',
      'TRIP & PACKAGE SUMMARY',
      `Route             : 7 Days / 6 Nights — Hanoi (3D) & Da Nang (3D) + Departure`,
      `Highlights        : Hanoi · Ha Long Bay · Ninh Binh -> Ba Na Hills · Hoi An · My Khe Beach`,
      `Selected Package  : ${pkg.name} (${formatINRRange(pkg.minPrice, pkg.maxPrice)} ${pkg.unitLabel})`,
      `Quantity          : ${confirmation.units} ${confirmation.packageId === 'couple' ? 'couple(s)' : 'traveler(s)'} (${confirmation.travelerCount} guests total)`,
      `Estimated Cost    : ${formatINRRange(confirmation.totalMinAmount, confirmation.totalMaxAmount)}`,
      confirmation.notes ? `Notes             : ${confirmation.notes}` : '',
      '',
      'NEXT STEP',
      'A dedicated Vietnam trip planner will call your number within 15 minutes (9 AM – 9 PM IST) to finalize flights and hotel preferences. Zero advance payment was charged today.',
    ].filter(Boolean);

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${confirmation.referenceId}-Vietnam-Itinerary-Pass.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleResetBooking = () => {
    setConfirmation(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage remove errors
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
      {/* Left Summary Column */}
      <div className="lg:col-span-5">
        <p className="text-xs font-semibold text-[#0D6E5B]">
          Instant Reservation · Zero Upfront Payment
        </p>
        <h2 className="mt-2.5 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#11221E] [text-wrap:balance]">
          Leave your phone number for instant confirmation.
        </h2>
        <p className="mt-3 text-base text-[#4E5E58] leading-relaxed">
          Lock in the ₹99,000–₹1,10,000 solo range or ₹1,30,000–₹1,50,000 couple range right now. You will receive an
          instant digital booking reference on screen, followed by a brief confirmation call from
          our Vietnam planner within 15 minutes.
        </p>

        {/* Live Selected Trip Summary */}
        <div className="mt-8 pt-6 border-t border-[#DCE2DF] space-y-4">
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-sm text-[#4E5E58]">Selected Tier</span>
            <span className="text-sm font-semibold text-[#11221E]">
              {selectedPackage.name}
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-sm text-[#4E5E58]">Duration &amp; Route</span>
            <span className="text-sm font-medium text-[#11221E] tabular-nums">
              7 Days · Hanoi (3D) + Da Nang (3D)
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-sm text-[#4E5E58]">Travelers</span>
            <span className="text-sm font-medium text-[#11221E] tabular-nums">
              {travelerCount} {travelerCount === 1 ? 'Guest' : 'Guests'}
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-4 pt-4 border-t border-[#DCE2DF]">
            <span className="text-sm font-semibold text-[#11221E]">Estimated Total</span>
            <span className="font-display text-2xl font-semibold text-[#0D6E5B] tabular-nums">
              {formattedTotalRange}
            </span>
          </div>
          {packageId === 'couple' && (
            <p className="text-xs text-[#0D6E5B] font-medium tabular-nums">
              Includes ₹68,000–₹70,000 couple savings per pair · ₹65,000–₹75,000 per person
            </p>
          )}
        </div>

        {/* 3 Clear Steps After Submission */}
        <ol className="mt-8 pt-6 border-t border-[#DCE2DF] space-y-3 text-sm text-[#4E5E58]">
          <li className="flex gap-3">
            <span className="font-semibold text-[#11221E] tabular-nums">01.</span>
            <span>Receive your instant booking reference and downloadable itinerary pass.</span>
          </li>
          <li className="flex gap-3">
            <span className="font-semibold text-[#11221E] tabular-nums">02.</span>
            <span>Get a 5-minute callback on your phone to confirm departure flights &amp; meals.</span>
          </li>
          <li className="flex gap-3">
            <span className="font-semibold text-[#11221E] tabular-nums">03.</span>
            <span>Pay only after hotel vouchers and Hanoi–Da Nang flight timings are approved.</span>
          </li>
        </ol>
      </div>

      {/* Right Interactive Form / Instant Confirmation Pass */}
      <div className="lg:col-span-7">
        {confirmation ? (
          <div
            role="status"
            aria-live="polite"
            className="bg-white border border-[#DCE2DF] rounded-2xl p-6 sm:p-9"
          >
            {/* Header Status */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E6ECE9]">
              <div className="flex items-center gap-3">
                <CheckCircle2
                  className="w-7 h-7 text-[#0D6E5B] shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-semibold text-[#0D6E5B]">
                    Instant Confirmation Issued
                  </p>
                  <h3 className="font-display text-2xl font-semibold text-[#11221E]">
                    Your Vietnam Spot Is Reserved
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyReference}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#DCE2DF] bg-[#F8F9F8] hover:bg-[#EEF1F0] text-xs font-semibold text-[#11221E] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span className="tabular-nums">{confirmation.referenceId}</span>
                {copiedRef ? (
                  <Check className="w-3.5 h-3.5 text-[#0D6E5B]" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-[#4E5E58]" aria-hidden="true" />
                )}
                <span>{copiedRef ? 'Copied' : 'Copy ID'}</span>
              </button>
            </div>

            {/* Callback Guarantee Notice */}
            <div className="mt-6 rounded-xl bg-[#EEF4F2] p-4 sm:p-5 flex items-start gap-3.5">
              <PhoneCall
                className="w-5 h-5 text-[#0D6E5B] mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <div className="text-sm text-[#11221E] leading-relaxed">
                <p className="font-semibold">
                  Callback confirmed for {confirmation.countryCode} {confirmation.phoneNumber}
                </p>
                <p className="mt-0.5 text-[#4E5E58]">
                  Our Hanoi &amp; Da Nang trip specialist will call you within 15 minutes with
                  flight connections and your personalized 7-day voucher pack.
                </p>
              </div>
            </div>

            {/* Pass Metadata Grid */}
            <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 text-sm">
              <div>
                <dt className="text-xs text-[#4E5E58]">Lead Traveler</dt>
                <dd className="mt-1 font-semibold text-[#11221E]">{confirmation.fullName}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#4E5E58]">Selected Package</dt>
                <dd className="mt-1 font-semibold text-[#11221E]">
                  {TRIP_PACKAGES[confirmation.packageId].name} · {confirmation.travelerCount}{' '}
                  {confirmation.travelerCount === 1 ? 'Guest' : 'Guests'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#4E5E58]">Preferred Start Date</dt>
                <dd className="mt-1 font-semibold text-[#11221E] tabular-nums">
                  {confirmation.departureDate}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#4E5E58]">Estimated Package Total</dt>
                <dd className="mt-1 font-display text-xl font-semibold text-[#0D6E5B] tabular-nums">
                  {formatINRRange(confirmation.totalMinAmount, confirmation.totalMaxAmount)}
                </dd>
              </div>
            </dl>

            {/* Route Stamp */}
            <div className="mt-6 pt-5 border-t border-[#E6ECE9] text-xs text-[#4E5E58]">
              <p className="font-semibold text-[#11221E]">Included 7-Day Route</p>
              <p className="mt-1.5 leading-relaxed">
                Day 01 Hanoi · Day 02 Ha Long Bay · Day 03 Ninh Binh · Day 04 Ba Na Hills · Day 05
                Hoi An · Day 06 My Khe Beach · Day 07 Departure
              </p>
              {confirmation.notes && (
                <p className="mt-2 text-[#11221E]">
                  <span className="text-[#4E5E58]">Notes: </span>
                  {confirmation.notes}
                </p>
              )}
            </div>

            {/* Pass Actions */}
            <div className="mt-7 pt-6 border-t border-[#E6ECE9] flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleDownloadPass}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0D6E5B] hover:bg-[#095445] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download Confirmation Pass</span>
              </button>

              <button
                type="button"
                onClick={handleResetBooking}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-[#4E5E58] hover:text-[#11221E] border border-[#DCE2DF] hover:border-[#B8C4BF] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Modify Details</span>
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={validateAndSubmit}
            noValidate
            className="bg-white border border-[#DCE2DF] rounded-2xl p-6 sm:p-9 space-y-6"
          >
            {/* Package Selector */}
            <div>
              <span className="block text-xs font-semibold text-[#11221E] mb-2.5">
                Choose Your Package
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(['couple', 'solo'] as PackageId[]).map((id) => {
                  const pkg = TRIP_PACKAGES[id];
                  const active = packageId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setPackageId(id);
                        setUnits(1);
                      }}
                      className={`text-left p-4 rounded-xl border transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D6E5B] ${
                        active
                          ? 'border-[#0D6E5B] bg-[#EEF5F3]'
                          : 'border-[#DCE2DF] bg-[#F8F9F8] hover:border-[#B6C4BF]'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-sm font-semibold text-[#11221E]">{pkg.name}</span>
                        <span className="font-display text-lg font-semibold text-[#0D6E5B] tabular-nums">
                          {formatINRRange(pkg.minPrice, pkg.maxPrice)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#4E5E58] tabular-nums">
                        {pkg.unitLabel}
                        {id === 'couple' ? ' · ₹65,000–₹75,000 / guest' : ' · Private room'}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Primary Phone Number Field */}
            <div>
              <label
                htmlFor="booking-phone"
                className="block text-xs font-semibold text-[#11221E] mb-2"
              >
                Phone Number (WhatsApp / Call Confirmation)
              </label>
              <div className="flex gap-2.5">
                <select
                  aria-label="Country dialing code"
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="w-28 sm:w-32 px-3 py-3 text-sm font-medium text-[#11221E] bg-[#F8F9F8] border border-[#DCE2DF] rounded-lg focus:outline-none focus:border-[#0D6E5B] tabular-nums"
                >
                  {COUNTRY_CODES.map((item) => (
                    <option key={item.code} value={item.code}>
                      {item.label}
                    </option>
                  ))}
                </select>
                <input
                  id="booking-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="98765 43210"
                  value={phoneNumber}
                  onChange={(e) => {
                    setPhoneNumber(e.target.value);
                    if (errors.phoneNumber) {
                      setErrors((prev) => ({ ...prev, phoneNumber: undefined }));
                    }
                  }}
                  aria-invalid={Boolean(errors.phoneNumber)}
                  aria-describedby={errors.phoneNumber ? 'phone-error' : undefined}
                  className={`flex-1 min-w-0 px-4 py-3 text-sm text-[#11221E] bg-[#F8F9F8] border rounded-lg tabular-nums placeholder:text-[#7E8E88] focus:outline-none focus:bg-white transition-colors ${
                    errors.phoneNumber
                      ? 'border-[#B42318] focus:border-[#B42318]'
                      : 'border-[#DCE2DF] focus:border-[#0D6E5B]'
                  }`}
                />
              </div>
              {errors.phoneNumber && (
                <p id="phone-error" className="mt-1.5 text-xs font-medium text-[#B42318]">
                  {errors.phoneNumber}
                </p>
              )}
            </div>

            {/* Full Name & Departure Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="booking-name"
                  className="block text-xs font-semibold text-[#11221E] mb-2"
                >
                  Full Name
                </label>
                <input
                  id="booking-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Priya Sharma"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (errors.fullName) {
                      setErrors((prev) => ({ ...prev, fullName: undefined }));
                    }
                  }}
                  aria-invalid={Boolean(errors.fullName)}
                  aria-describedby={errors.fullName ? 'name-error' : undefined}
                  className={`w-full px-4 py-3 text-sm text-[#11221E] bg-[#F8F9F8] border rounded-lg placeholder:text-[#7E8E88] focus:outline-none focus:bg-white transition-colors ${
                    errors.fullName
                      ? 'border-[#B42318] focus:border-[#B42318]'
                      : 'border-[#DCE2DF] focus:border-[#0D6E5B]'
                  }`}
                />
                {errors.fullName && (
                  <p id="name-error" className="mt-1.5 text-xs font-medium text-[#B42318]">
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="booking-date"
                  className="block text-xs font-semibold text-[#11221E] mb-2"
                >
                  Preferred Departure Date
                </label>
                <input
                  id="booking-date"
                  type="date"
                  value={departureDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setDepartureDate(e.target.value)}
                  className="w-full px-4 py-3 text-sm text-[#11221E] bg-[#F8F9F8] border border-[#DCE2DF] rounded-lg tabular-nums focus:outline-none focus:bg-white focus:border-[#0D6E5B]"
                />
              </div>
            </div>

            {/* Guest / Couple Quantity Stepper */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4 border-y border-[#E6ECE9]">
              <div>
                <p className="text-xs font-semibold text-[#11221E]">
                  {packageId === 'couple' ? 'Number of Couples' : 'Number of Travelers'}
                </p>
                <p className="text-xs text-[#4E5E58] mt-0.5 tabular-nums">
                  {travelerCount} {travelerCount === 1 ? 'guest' : 'guests'} total ·{' '}
                  {formattedTotalRange}
                </p>
              </div>

              <div className="inline-flex items-center gap-3 self-start sm:self-auto">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={units <= 1}
                  onClick={() => setUnits((prev) => Math.max(1, prev - 1))}
                  className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#DCE2DF] text-[#11221E] hover:bg-[#EEF1F0] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <Minus className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="w-8 text-center text-sm font-semibold text-[#11221E] tabular-nums">
                  {units}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={units >= 6}
                  onClick={() => setUnits((prev) => Math.min(6, prev + 1))}
                  className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#DCE2DF] text-[#11221E] hover:bg-[#EEF1F0] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Optional Preferences */}
            <div>
              <label
                htmlFor="booking-notes"
                className="block text-xs font-semibold text-[#11221E] mb-2"
              >
                Departure City or Preferences (Optional)
              </label>
              <input
                id="booking-notes"
                type="text"
                placeholder="e.g. Flying from Mumbai, vegetarian meals, anniversary room setup"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-4 py-3 text-sm text-[#11221E] bg-[#F8F9F8] border border-[#DCE2DF] rounded-lg placeholder:text-[#7E8E88] focus:outline-none focus:bg-white focus:border-[#0D6E5B]"
              />
            </div>

            {/* Attractive Primary CTA */}
            <div className="pt-1">
              <button
                type="submit"
                className="w-full py-3.5 px-6 text-sm sm:text-base font-semibold text-white bg-[#0D6E5B] hover:bg-[#095445] rounded-xl transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D6E5B]"
              >
                Confirm Booking &amp; Request Callback — {formattedTotalRange}
              </button>
              <p className="mt-3 text-xs text-center text-[#4E5E58]">
                Instant booking reference on submit · Free date changes up to 21 days before travel.
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
