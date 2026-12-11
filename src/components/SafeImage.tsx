import { useEffect, useState, type CSSProperties } from 'react';
import { Accessibility } from 'lucide-react';

interface SafeImageProps {
  src: string;
  srcSet?: string;
  sizes?: string;
  alt: string;
  className?: string;
  style?: CSSProperties;
  fallbackLabel?: string;
  loading?: 'lazy' | 'eager';
  decoding?: 'async' | 'sync' | 'auto';
  fetchPriority?: 'high' | 'low' | 'auto';
  objectPosition?: string;
  width?: number;
  height?: number;
}

export function SafeImage({
  src,
  srcSet,
  sizes,
  alt,
  className = '',
  style,
  fallbackLabel = 'HAKASI',
  loading = 'lazy',
  decoding = 'async',
  fetchPriority,
  objectPosition,
  width,
  height,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F5F8FC] to-[#DDF3FF] text-[#073A9B] p-4 ${className}`}
      >
        <Accessibility className="w-10 h-10 opacity-60 mb-2" aria-hidden="true" />
        <span className="text-xs font-medium text-[#47607B] text-center">{fallbackLabel}</span>
      </div>
    );
  }

  const mergedStyle: CSSProperties | undefined =
    objectPosition || style
      ? { ...(objectPosition ? { objectPosition } : {}), ...style }
      : undefined;

  return (
    <img
      src={src}
      srcSet={srcSet}
      sizes={sizes}
      alt={alt}
      loading={loading}
      decoding={decoding}
      fetchPriority={fetchPriority}
      width={width}
      height={height}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      style={mergedStyle}
    />
  );
}
