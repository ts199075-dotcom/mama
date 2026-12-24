import { useState } from 'react';
import type { FamilyPhoto } from '../data/photos';

interface CroppedPhotoProps {
  photo: FamilyPhoto;
  className?: string;
  /** When true, container matches the exact cropped photo aspect ratio (no clipped faces, no black bars). */
  matchNativeRatio?: boolean;
  /** Target container ratio (width/height) when matchNativeRatio is false. Defaults to 4/3. */
  containerRatio?: number;
  priority?: boolean;
}

/**
 * Displays any uploaded phone-screenshot photo cleanly cropped to its exact measured
 * non-black photo bounds with zero letterbox bars and a graceful fallback container.
 */
export function CroppedPhoto({
  photo,
  className = '',
  matchNativeRatio = true,
  containerRatio = 4 / 3,
  priority = false,
}: CroppedPhotoProps) {
  const [failed, setFailed] = useState(false);

  const heightScalePct = (photo.naturalHeight / photo.cropHeight) * 100;
  const topOffsetPct = (-photo.cropY / photo.cropHeight) * 100;
  const croppedRatio = photo.naturalWidth / photo.cropHeight;

  if (failed) {
    return (
      <div
        className={`relative flex items-center justify-center bg-gradient-to-br from-[#3B1830] via-[#281121] to-[#1C0D18] text-center p-6 ${className}`}
        style={
          matchNativeRatio
            ? { aspectRatio: `${photo.naturalWidth} / ${photo.cropHeight}` }
            : undefined
        }
      >
        <div>
          <p className="font-display text-xl text-[#F9A8D4]">{photo.title}</p>
          <p className="mt-1 text-xs text-[#DBC1CC]">{photo.categoryLabel}</p>
        </div>
      </div>
    );
  }

  if (matchNativeRatio) {
    return (
      <div
        className={`relative overflow-hidden bg-[#24111F] ${className}`}
        style={{ aspectRatio: `${photo.naturalWidth} / ${photo.cropHeight}` }}
      >
        <img
          src={photo.src}
          alt={photo.title}
          loading={priority ? 'eager' : 'lazy'}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="absolute left-0 w-full max-w-none select-none transition-transform duration-700 ease-out"
          style={{
            height: `${heightScalePct}%`,
            top: `${topOffsetPct}%`,
          }}
        />
      </div>
    );
  }

  // Exact cover calculation: inner box holds the exact cropped photo ratio and overflows cleanly
  const isWiderThanContainer = croppedRatio > containerRatio;
  const focusY = photo.focusY ?? 38;

  return (
    <div className={`relative overflow-hidden bg-[#101728] ${className}`}>
      <div
        className="absolute left-1/2 -translate-x-1/2 overflow-hidden"
        style={
          isWiderThanContainer
            ? {
                height: '100%',
                top: 0,
                aspectRatio: `${photo.naturalWidth} / ${photo.cropHeight}`,
              }
            : {
                width: '100%',
                top: `${focusY}%`,
                transform: `translate(-50%, -${focusY}%)`,
                aspectRatio: `${photo.naturalWidth} / ${photo.cropHeight}`,
              }
        }
      >
        <img
          src={photo.src}
          alt={photo.title}
          loading={priority ? 'eager' : 'lazy'}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="absolute left-0 w-full max-w-none select-none"
          style={{
            height: `${heightScalePct}%`,
            top: `${topOffsetPct}%`,
          }}
        />
      </div>
    </div>
  );
}
