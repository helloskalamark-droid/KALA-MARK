import React, { useState } from 'react';

interface ProtectedImageProps {
  src: string;
  alt: string;
  className?: string;
  watermarked?: boolean;
  watermarkViewBox?: string;
}

export const ProtectedImage: React.FC<ProtectedImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-contain rounded-sm bg-light-surface-container-lowest',
  watermarked = false,
  watermarkViewBox = '0 0 200 200',
}) => {
  const [hasError, setHasError] = useState(false);

  return (
    <>
      {watermarked && (
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full z-10 text-light-on-surface opacity-15"
          viewBox={watermarkViewBox}
          preserveAspectRatio="none"
        >
          <g
            transform={
              watermarkViewBox === '0 0 240 240'
                ? 'rotate(-24 120 120)'
                : 'rotate(-24 100 100)'
            }
            fill="currentColor"
            fontFamily="Fira Code, monospace"
            fontSize={watermarkViewBox === '0 0 240 240' ? '11' : '10'}
            fontWeight="600"
            letterSpacing="2"
          >
            {watermarkViewBox === '0 0 240 240' ? (
              <>
                <text x="-10" y="40">KALA MARK · PREVIEW</text>
                <text x="15" y="95">KALA MARK · PREVIEW</text>
                <text x="-15" y="150">KALA MARK · PREVIEW</text>
                <text x="10" y="205">KALA MARK · PREVIEW</text>
              </>
            ) : (
              <>
                <text x="-10" y="35">KALA MARK · PREVIEW</text>
                <text x="10" y="80">KALA MARK · PREVIEW</text>
                <text x="-15" y="125">KALA MARK · PREVIEW</text>
                <text x="5" y="170">KALA MARK · PREVIEW</text>
              </>
            )}
          </g>
        </svg>
      )}

      {!hasError ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className={className}
        />
      ) : (
        <div
          role="img"
          aria-label={alt}
          className="w-full h-full rounded-sm bg-gradient-to-br from-light-surface-container-low via-light-surface to-light-surface-container flex flex-col items-center justify-center p-4 text-center gap-2 border border-light-outline-variant"
        >
          <svg
            className="w-10 h-10 text-light-primary"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
          >
            <rect
              x="2"
              y="2"
              width="28"
              height="28"
              rx="8"
              stroke="currentColor"
              strokeWidth="2.5"
            />
            <path
              d="M10 22L16 10L22 22"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="16" cy="18" r="2" fill="#D99B26" />
          </svg>
          <span className="font-label text-label-sm text-light-on-surface-variant">
            {alt}
          </span>
        </div>
      )}
    </>
  );
};
