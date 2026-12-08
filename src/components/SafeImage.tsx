import React, { useState, useEffect } from 'react';
import { LOCAL_ASSETS } from '../data/catalog';

interface SafeImageProps {
  src: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  fallbackSrc = LOCAL_ASSETS.taupeHijab,
  alt,
  className = '',
  loading = 'lazy',
}) => {
  const [currentSrc, setCurrentSrc] = useState(src || fallbackSrc);
  const [failedAll, setFailedAll] = useState(false);

  useEffect(() => {
    setCurrentSrc(src || fallbackSrc);
    setFailedAll(false);
  }, [src, fallbackSrc]);

  if (failedAll) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-surface-container via-surface-container-low to-surface-container-high text-on-surface-variant p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="font-serif text-lg tracking-widest text-secondary">ZM</span>
        <span className="text-xs mt-1 line-clamp-2 max-w-[140px]">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={currentSrc}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      className={className}
      onError={() => {
        if (currentSrc !== fallbackSrc) {
          setCurrentSrc(fallbackSrc);
        } else {
          setFailedAll(true);
        }
      }}
    />
  );
};
