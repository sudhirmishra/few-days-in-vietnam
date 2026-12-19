import { useState } from 'react';
import { Compass } from 'lucide-react';
import { withBase } from '../utils/url';

interface ResilientImageProps {
  src?: string;
  alt: string;
  title?: string;
  className?: string;
  containerClassName?: string;
  loading?: 'eager' | 'lazy';
}

export default function ResilientImage({
  src,
  alt,
  title,
  className = 'w-full h-full object-cover',
  containerClassName = 'relative overflow-hidden bg-[#E5EBE8]',
  loading = 'lazy',
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(!src);
  const resolvedSrc = src ? withBase(src) : undefined;

  return (
    <div className={containerClassName}>
      {!hasError && resolvedSrc ? (
        <img
          src={resolvedSrc}
          alt={alt}
          loading={loading}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className={className}
        />
      ) : (
        <div className="w-full h-full min-h-[220px] flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#1B332D] to-[#11221E] text-[#DCE5E2]">
          <Compass className="w-7 h-7 text-[#8FB5A9] mb-3" strokeWidth={1.5} aria-hidden="true" />
          <p className="font-display text-lg font-medium text-white">{title || alt}</p>
          <p className="mt-1 text-xs text-[#9DB3AC]">Vietnam Visual Archive</p>
        </div>
      )}
    </div>
  );
}
