import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronDown, Search, Boxes, Scale, Heart, ArrowRight } from 'lucide-react';
import {
  queryFleet, fleetStats, allBrands, ALL_TYPES, CarType, SortKey,
} from '../lib/catalog';
import { useAppStore } from '../store';
import GarageStage from '../components/3d/GarageStage';
import CarModel from '../components/3d/CarModel';
import StageBoundary from '../components/3d/StageBoundary';
import CarCard from '../components/ui/CarCard';
import CountUp from '../components/ui/CountUp';

const HERO_CAR_ID = 'ferrari-sf90';

// ─── Hero telemetry stat ──────────────────────────────────────────────────────

const HeroStat: React.FC<{ value: number; decimals?: number; suffix: string; label: string; delay: number }> = ({
  value, decimals = 0, suffix, label, delay,
}) => (
  <motion.div
    initial={{ opacity: 0, y: 14 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6, delay }}
    className="flex flex-col gap-1"
  >
    <span className="font-mono text-2xl md:text-3xl font-bold tabular-nums text-paper leading-none">
      <CountUp to={value} decimals={decimals} duration={1.6} />
      <span className="text-volt">{suffix}</span>
    </span>
    <span className="tele-label">{label}</span>
  </motion.div>
);

// ─── Landing ──────────────────────────────────────────────────────────────────

const Landing: React.FC = () => {
  const { setPaletteOpen } = useAppStore();
  const [search, setSearch] = useState('');
  const [type, setType] = useState<CarType | 'All'>('All');
  const [sort, setSort] = useState<SortKey>('name');

  const stats = useMemo(() => fleetStats(), []);
  const fleet = useMemo(() => queryFleet({ search, type, sort }), [search, type, sort]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="w-full"
    >
      {/* ══ HERO: the neon garage ══════════════════════════════════════════ */}
      <section className="relative h-[100svh] min-h-[560px] overflow-hidden">
        <div className="absolute inset-0">
          <StageBoundary>
            <GarageStage accent="#D8FF3D" autoRotate rotateSpeed={0.45} cameraPosition={[5.2, 1.6, 7.4]}>
              <CarModel carId={HERO_CAR_ID} disableExplode />
            </GarageStage>
          </StageBoundary>
        </div>

        {/* Overlay copy */}
        <div className="absolute inset-0 z-20 pointer-events-none flex flex-col">
          <div className="flex-1" />
          <div className="px-5 md:px-10 pb-24 md:pb-16 bg-gradient-to-t from-carbon-950 via-carbon-950/55 to-transparent pt-28">
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="tele-label !text-volt mb-4"
            >
              The interactive automotive encyclopedia
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.25 }}
              className="display-type text-[clamp(2.8rem,9vw,7.5rem)] text-paper"
            >
              Auto<span className="text-volt">Verse</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.4 }}
              className="text-[color:var(--text-lo)] text-sm md:text-base max-w-md mt-4 leading-relaxed"
            >
              Walk into the garage. Orbit the world's greatest machines in
              cinematic 3D, tear every one down to its pistons, and settle
              rivalries head to head.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.55 }}
              className="flex items-center gap-3 mt-7 pointer-events-auto flex-wrap"
            >
              <a href="#fleet" className="btn-volt">
                Enter the fleet
                <ArrowRight className="w-4 h-4" />
              </a>
              <button type="button" onClick={() => setPaletteOpen(true)} className="btn-ghost">
                <Search className="w-3.5 h-3.5" />
                Search
              </button>
            </motion.div>

            {/* Telemetry row */}
            <div className="flex items-end gap-8 md:gap-14 mt-10 flex-wrap">
              <HeroStat value={stats.machines} suffix="" label="Machines" delay={0.7} />
              <HeroStat value={stats.brands} suffix="" label="Marques" delay={0.8} />
              <HeroStat value={stats.peakHorsepower} suffix=" HP" label="Peak output" delay={0.9} />
              <HeroStat value={stats.quickestSprint} decimals={1} suffix="s" label="Quickest 0-100" delay={1.0} />
            </div>
          </div>
        </div>

        {/* Scroll cue */}
        <a
          href="#fleet"
          className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30 text-[color:var(--text-ghost)] hover:text-volt transition-colors"
          aria-label="Scroll to fleet"
        >
          <ChevronDown className="w-5 h-5 animate-bounce" />
        </a>
      </section>

      {/* ══ Brand marquee ═══════════════════════════════════════════════════ */}
      <section className="border-y border-[color:var(--line)] py-4 overflow-hidden marquee-mask bg-carbon-900/40">
        <div className="flex w-max animate-marquee gap-14 pr-14">
          {[...allBrands(), ...allBrands()].map((brand, i) => (
            <span
              key={`${brand}-${i}`}
              className="display-type text-sm text-[color:var(--text-ghost)] whitespace-nowrap tracking-[0.3em]"
            >
              {brand}
            </span>
          ))}
        </div>
      </section>

      {/* ══ FLEET ═══════════════════════════════════════════════════════════ */}
      <section id="fleet" className="grid-bg relative px-5 md:px-10 py-16 md:py-24 max-w-[1500px] mx-auto scroll-mt-16">
        <div className="flex items-end justify-between gap-6 flex-wrap mb-8">
          <div>
            <p className="tele-label mb-3">01 / The fleet</p>
            <h2 className="display-type text-3xl md:text-5xl text-paper">
              Pick your <span className="text-volt">machine</span>
            </h2>
          </div>
          <span className="font-mono text-[11px] tabular-nums text-[color:var(--text-ghost)] uppercase tracking-[0.2em]">
            {fleet.length} / {stats.machines} shown
          </span>
        </div>

        {/* Filter bar */}
        <div className="flex flex-col lg:flex-row gap-3 lg:items-center mb-10">
          {/* Search */}
          <div className="flex items-center gap-3 px-4 h-11 panel focus-within:border-volt/50 transition-colors lg:w-72">
            <Search className="w-4 h-4 text-volt shrink-0" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Filter by name, brand, year"
              className="flex-1 bg-transparent border-none outline-none text-sm text-paper placeholder:text-[color:var(--text-ghost)] min-w-0"
            />
          </div>

          {/* Type chips */}
          <div className="flex gap-1.5 overflow-x-auto scrollbar-thin py-0.5">
            {(['All', ...ALL_TYPES] as const).map(t => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`px-3.5 h-11 lg:h-9 font-mono text-[10px] uppercase tracking-[0.18em] border whitespace-nowrap transition-colors ${
                  type === t
                    ? 'bg-volt text-carbon-950 border-volt font-bold'
                    : 'border-[color:var(--line)] text-[color:var(--text-lo)] hover:border-[color:var(--line-strong)] hover:text-paper'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="flex-1" />

          {/* Sort */}
          <select
            value={sort}
            onChange={e => setSort(e.target.value as SortKey)}
            className="h-11 lg:h-9 px-3 bg-carbon-900 border border-[color:var(--line)] text-[color:var(--text-lo)] font-mono text-[10px] uppercase tracking-[0.18em] outline-none hover:border-[color:var(--line-strong)] transition-colors cursor-pointer"
          >
            <option value="name">Sort: A to Z</option>
            <option value="power">Sort: Horsepower</option>
            <option value="speed">Sort: 0-100 time</option>
            <option value="year">Sort: Newest</option>
          </select>
        </div>

        {/* Grid */}
        {fleet.length === 0 ? (
          <div className="panel py-20 text-center">
            <p className="display-type text-xl text-paper mb-2">No machines found</p>
            <p className="text-sm text-[color:var(--text-lo)]">
              Nothing matches "{search}". Try a different name, brand, or class.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {fleet.map((car, i) => (
              <CarCard key={car.id} car={car} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* ══ Feature band ═════════════════════════════════════════════════════ */}
      <section className="border-t border-[color:var(--line)] px-5 md:px-10 py-16 md:py-24 max-w-[1500px] mx-auto">
        <p className="tele-label mb-3">02 / What's inside</p>
        <h2 className="display-type text-3xl md:text-5xl text-paper mb-10">
          Built for the <span className="text-volt">obsessed</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              icon: Boxes,
              title: 'Tear it down',
              copy: 'Click any component to pull it out of the car, then keep drilling: engine block, pistons, rings. Every layer explains how it actually works.',
              to: `/car/${HERO_CAR_ID}`,
              cta: 'Open the garage',
            },
            {
              icon: Scale,
              title: 'Settle rivalries',
              copy: 'Two machines, side by side, in twin 3D bays. Spec deltas, performance meters, and a verdict on every line that matters.',
              to: '/compare',
              cta: 'Compare legends',
            },
            {
              icon: Heart,
              title: 'Build your collection',
              copy: 'Heart the machines you would park in your own garage. Your collection lives on this device and is always one tap away.',
              to: '/collection',
              cta: 'View collection',
            },
          ].map(({ icon: Icon, title, copy, to, cta }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="frame-corners panel panel-hover p-6 flex flex-col gap-4 group"
            >
              <div className="w-10 h-10 border border-volt/30 bg-volt/10 flex items-center justify-center">
                <Icon className="w-5 h-5 text-volt" />
              </div>
              <h3 className="display-type text-lg text-paper">{title}</h3>
              <p className="text-sm text-[color:var(--text-lo)] leading-relaxed flex-1">{copy}</p>
              <Link
                to={to}
                className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-volt w-fit group-hover:gap-3 transition-all"
              >
                {cta} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ══ Footer ═══════════════════════════════════════════════════════════ */}
      <footer className="border-t border-[color:var(--line)] px-5 md:px-10 py-10">
        <div className="max-w-[1500px] mx-auto flex flex-col md:flex-row items-start md:items-center gap-6 justify-between">
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 bg-volt" />
            <span className="display-type text-xs tracking-[0.24em] pl-[0.24em] text-paper">AutoVerse</span>
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[color:var(--text-ghost)]">
            Every machine. Every part. Every story.
          </p>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[color:var(--text-ghost)]">
            Placeholder 3D models / real scans arriving via Sketchfab
          </p>
        </div>
      </footer>
    </motion.div>
  );
};

export default Landing;
