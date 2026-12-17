import React, { useEffect, useRef, useState } from 'react';

interface ProgressiveImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  decorative?: boolean;
}

export const ProgressiveImage: React.FC<ProgressiveImageProps> = ({
  src,
  alt,
  className = '',
  imgClassName = 'w-full h-full object-cover',
  priority = false,
  decorative = false,
}) => {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  const hasPositionClass = /\b(absolute|fixed|sticky|static)\b/.test(className);

  return (
    <div
      className={`${hasPositionClass ? '' : 'relative'} overflow-hidden bg-gradient-to-br from-[#12163D] via-[#261838] to-[#3B2118] ${className}`}
    >
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-gradient-to-tr from-[#1B1740]/80 via-[#8F4A2C]/25 to-[#F5C542]/15"
        />
      )}
      <img
        ref={imgRef}
        src={src}
        alt={decorative ? '' : alt}
        aria-hidden={decorative ? true : undefined}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={`${imgClassName} transition-all duration-500 ease-out will-change-transform ${
          loaded ? 'blur-0 scale-100 opacity-100' : 'blur-md scale-105 opacity-75'
        }`}
      />
    </div>
  );
};
