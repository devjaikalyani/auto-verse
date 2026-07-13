import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Zap, Timer, Star } from 'lucide-react';
import { Car, TYPE_COLORS, accentAlpha, avIndex, starRating, carThumb } from '../../lib/catalog';
import { useAppStore } from '../../store';
import CarImage from './CarImage';

interface CarCardProps {
  car: Car;
  index?: number;
}

/**
 * Fleet card: telemetry-framed tile that deep-links to /car/:id.
 * The heart toggles the collection without leaving the grid.
 */
const CarCard: React.FC<CarCardProps> = ({ car, index = 0 }) => {
  const { favorites, toggleFavorite } = useAppStore();
  const isFavorite = favorites.includes(car.id);
  const typeColor = TYPE_COLORS[car.type];
  const av = avIndex(car);
  const stars = starRating(car);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, delay: (index % 8) * 0.05, ease: [0.22, 1, 0.36, 1] }}
      className="frame-corners panel panel-hover group relative"
    >
      <Link to={`/car/${car.id}`} className="block">
        {/* Image */}
        <div className="aspect-[16/10] overflow-hidden relative">
          <CarImage
            src={carThumb(car)}
            alt={`${car.brand} ${car.name}`}
            brand={car.brand}
            name={car.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.06] grayscale-[35%] group-hover:grayscale-0"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-carbon-950/90 via-carbon-950/10 to-transparent" />

          {/* Index readout */}
          <span className="absolute top-3 left-3 font-mono text-[9px] tracking-[0.28em] text-[color:var(--text-ghost)]">
            {String(index + 1).padStart(3, '0')}
          </span>

          {/* Type chip */}
          <span
            className="absolute top-3 right-3 font-mono text-[9px] font-semibold uppercase tracking-[0.2em] px-2 py-0.5 border backdrop-blur-sm"
            style={{
              color: typeColor,
              borderColor: accentAlpha(typeColor, 0.4),
              background: accentAlpha(typeColor, 0.1),
            }}
          >
            {car.type}
          </span>

          {car.popular && (
            <span className="absolute bottom-3 left-4 font-mono text-[9px] font-bold uppercase tracking-[0.3em] text-volt">
              Icon
            </span>
          )}

          {/* AV index badge */}
          <span className="absolute bottom-3 right-3 flex items-center font-mono text-[10px] font-bold tabular-nums">
            <span className="px-1.5 py-0.5 bg-carbon-950/80 border border-volt/40 text-[color:var(--text-lo)] backdrop-blur-sm">
              AV
            </span>
            <span className="px-1.5 py-0.5 bg-volt text-carbon-950 border border-volt">
              {av}
            </span>
          </span>
        </div>

        {/* Body */}
        <div className="p-4 pt-3">
          <p className="font-mono text-[9px] uppercase tracking-[0.3em] text-[color:var(--text-ghost)] mb-1">
            {car.brand} / {car.year}
          </p>
          <h3 className="display-type text-base text-paper group-hover:text-volt transition-colors truncate">
            {car.name}
          </h3>
          <div className="flex items-center gap-0.5 mt-1.5">
            {Array.from({ length: 5 }, (_, i) => (
              <Star
                key={i}
                className={`w-2.5 h-2.5 ${i < stars ? 'text-volt fill-volt' : 'text-white/15'}`}
              />
            ))}
          </div>

          <div className="flex items-center gap-5 mt-3 pt-3 border-t border-[color:var(--line)]">
            <span className="flex items-center gap-1.5 font-mono text-[11px] tabular-nums text-[color:var(--text-lo)]">
              <Zap className="w-3 h-3 text-volt" />
              {car.specs.horsepower} HP
            </span>
            <span className="flex items-center gap-1.5 font-mono text-[11px] tabular-nums text-[color:var(--text-lo)]">
              <Timer className="w-3 h-3 text-volt" />
              {car.specs.zeroToHundredKmh}s
            </span>
            <span className="ml-auto font-mono text-[9px] uppercase tracking-[0.2em] text-[color:var(--text-ghost)]">
              {car.country}
            </span>
          </div>
        </div>
      </Link>

      {/* Favorite toggle */}
      <button
        type="button"
        aria-label={isFavorite ? 'Remove from collection' : 'Add to collection'}
        onClick={() => toggleFavorite(car.id)}
        className={`absolute top-11 right-3 p-2 border backdrop-blur-sm transition-all ${
          isFavorite
            ? 'bg-volt/15 text-volt border-volt/50'
            : 'bg-carbon-950/60 text-[color:var(--text-ghost)] border-[color:var(--line)] opacity-0 group-hover:opacity-100 hover:text-volt hover:border-volt/40'
        }`}
      >
        <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`} />
      </button>
    </motion.div>
  );
};

export default CarCard;
