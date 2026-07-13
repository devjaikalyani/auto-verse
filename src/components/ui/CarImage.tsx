import React, { useState } from 'react';

interface CarImageProps {
  src?: string;
  alt: string;
  brand: string;
  name: string;
  className?: string;
  /** 'card' renders a full branded fallback tile, 'thumb' a compact one. */
  size?: 'card' | 'thumb';
}

/**
 * Car photo with a branded fallback. Placeholder photo URLs rot over time,
 * so a dead image degrades into a designed carbon tile instead of a broken
 * image icon.
 */
const CarImage: React.FC<CarImageProps> = ({
  src, alt, brand, name, className = '', size = 'card',
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className={`relative overflow-hidden bg-gradient-to-br from-carbon-750 via-carbon-900 to-carbon-950 ${className}`}>
        {size === 'card' ? (
          <>
            <div className="absolute inset-0 grid-bg opacity-70" />
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 p-3 text-center">
              <span className="display-type text-xl text-white/30 leading-none truncate max-w-full">
                {brand}
              </span>
              <span className="font-mono text-[9px] uppercase tracking-[0.3em] text-volt/70 truncate max-w-full">
                {name}
              </span>
            </div>
            <span className="absolute bottom-0 left-0 right-0 h-px bg-volt/30" />
          </>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="font-mono text-[9px] font-bold text-volt/70">
              {brand.slice(0, 3).toUpperCase()}
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export default CarImage;
