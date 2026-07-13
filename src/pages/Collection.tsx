import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ArrowRight, Zap, Timer } from 'lucide-react';
import { useAppStore } from '../store';
import { allCars, fleetStats } from '../lib/catalog';
import CarCard from '../components/ui/CarCard';

const Collection: React.FC = () => {
  const { favorites } = useAppStore();
  const collection = allCars().filter(c => favorites.includes(c.id));

  const totalHp = collection.reduce((s, c) => s + c.specs.horsepower, 0);
  const best = collection.length
    ? Math.min(...collection.map(c => c.specs.zeroToHundredKmh))
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="grid-bg pt-24 px-5 md:px-10 pb-16 w-full min-h-screen max-w-[1500px] mx-auto"
    >
      {/* Header */}
      <div className="flex items-end justify-between gap-6 flex-wrap mb-10">
        <div>
          <p className="tele-label mb-3">03 / Private garage</p>
          <h1 className="display-type text-3xl md:text-5xl text-paper">
            Your <span className="text-volt">collection</span>
          </h1>
        </div>

        {collection.length > 0 && (
          <div className="flex items-center gap-8">
            <div className="text-right">
              <p className="font-mono text-xl font-bold tabular-nums text-paper leading-none">
                {collection.length} / {fleetStats().machines}
              </p>
              <p className="tele-label mt-1">Machines</p>
            </div>
            <div className="text-right">
              <p className="font-mono text-xl font-bold tabular-nums text-paper leading-none flex items-center gap-1.5 justify-end">
                <Zap className="w-4 h-4 text-volt" />
                {totalHp.toLocaleString()}
              </p>
              <p className="tele-label mt-1">Combined HP</p>
            </div>
            <div className="text-right">
              <p className="font-mono text-xl font-bold tabular-nums text-paper leading-none flex items-center gap-1.5 justify-end">
                <Timer className="w-4 h-4 text-volt" />
                {best}s
              </p>
              <p className="tele-label mt-1">Best 0-100</p>
            </div>
          </div>
        )}
      </div>

      {collection.length === 0 ? (
        <div className="frame-corners frame-corners--on panel py-20 px-8 text-center flex flex-col items-center max-w-xl mx-auto">
          <div className="w-14 h-14 border border-[color:var(--line-strong)] flex items-center justify-center mb-5">
            <Heart className="w-6 h-6 text-[color:var(--text-ghost)]" />
          </div>
          <h2 className="display-type text-xl text-paper mb-2">The bay is empty</h2>
          <p className="text-[color:var(--text-lo)] text-sm mb-8 max-w-sm leading-relaxed">
            Heart any machine in the fleet or inside its garage and it will be
            parked here, waiting for you.
          </p>
          <Link to="/" className="btn-volt">
            Enter the fleet <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {collection.map((car, i) => (
            <CarCard key={car.id} car={car} index={i} />
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default Collection;
