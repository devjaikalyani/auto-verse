import React, { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeftRight, Trophy, ExternalLink } from 'lucide-react';
import {
  allCars, getCar, carAccent, avIndex, Car,
} from '../lib/catalog';
import GarageStage from '../components/3d/GarageStage';
import CarModel from '../components/3d/CarModel';
import StageBoundary from '../components/3d/StageBoundary';

// ─── Single comparison bay ────────────────────────────────────────────────────

const Bay: React.FC<{
  side: 'A' | 'B';
  carId: string | null;
  onSelect: (id: string | null) => void;
}> = ({ side, carId, onSelect }) => {
  const [rotate, setRotate] = useState(true);
  const car = getCar(carId ?? undefined);
  const accent = car ? carAccent(car.id) : '#D8FF3D';

  return (
    <div className="frame-corners frame-corners--on panel relative flex flex-col min-h-[340px] lg:min-h-[420px] overflow-hidden">
      {/* Bay header */}
      <div className="relative z-20 flex items-center gap-2 p-3 bg-carbon-950/70 backdrop-blur-md border-b border-[color:var(--line)]">
        <span
          className="w-7 h-7 flex items-center justify-center font-mono text-xs font-bold shrink-0"
          style={{ background: accent, color: '#070708' }}
        >
          {side}
        </span>
        <select
          className="flex-1 min-w-0 h-9 px-2 bg-carbon-900 border border-[color:var(--line)] text-paper font-mono text-[11px] outline-none hover:border-[color:var(--line-strong)] transition-colors cursor-pointer"
          value={carId ?? ''}
          onChange={(e) => onSelect(e.target.value || null)}
        >
          <option value="">Select a machine</option>
          {allCars().map((c) => (
            <option key={c.id} value={c.id}>
              {c.brand} {c.name} ({c.year})
            </option>
          ))}
        </select>
        <button
          type="button"
          title={rotate ? 'Stop rotation' : 'Start rotation'}
          onClick={() => setRotate((r) => !r)}
          className={`h-9 px-3 border font-mono text-[10px] uppercase tracking-widest transition-colors shrink-0 ${
            rotate
              ? 'border-volt/50 text-volt'
              : 'border-[color:var(--line)] text-[color:var(--text-ghost)]'
          }`}
        >
          360
        </button>
      </div>

      {/* Stage */}
      <div className="flex-1 relative">
        {car ? (
          <StageBoundary fallbackImage={car.thumbnail}>
            <GarageStage
              accent={accent}
              autoRotate={rotate}
              quality="lite"
              cameraPosition={[4.2, 1.6, 6.2]}
            >
              <CarModel key={car.id} carId={car.id} accent={accent} disableExplode />
            </GarageStage>
          </StageBoundary>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="tele-label">Empty bay</span>
          </div>
        )}
      </div>

      {/* Bay footer */}
      {car && (
        <div className="relative z-20 flex items-center justify-between gap-3 px-4 py-3 bg-carbon-950/70 backdrop-blur-md border-t border-[color:var(--line)]">
          <div className="min-w-0">
            <p className="font-mono text-[9px] uppercase tracking-[0.28em] text-[color:var(--text-ghost)]">
              {car.brand} / {car.year}
            </p>
            <p className="display-type text-sm text-paper truncate">{car.name}</p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right">
              <p className="tele-label !text-[8px]">AV Index</p>
              <p className="font-mono text-lg font-bold tabular-nums leading-none" style={{ color: accent }}>
                {avIndex(car)}
              </p>
            </div>
            <Link
              to={`/car/${car.id}`}
              title="Open in garage"
              className="p-2 border border-[color:var(--line)] text-[color:var(--text-lo)] hover:text-paper hover:border-[color:var(--line-strong)] transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── Performance duel row ─────────────────────────────────────────────────────

const DuelRow: React.FC<{
  label: string;
  a: number;
  b: number;
  accentA: string;
  accentB: string;
}> = ({ label, a, b, accentA, accentB }) => (
  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 md:gap-5">
    <div className="flex items-center gap-3">
      <span className="font-mono text-xs tabular-nums text-paper w-8 text-right shrink-0">{a}</span>
      <div className="flex-1 h-[5px] bg-white/[0.06] flex justify-end overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          whileInView={{ width: `${a}%` }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="h-full"
          style={{ background: a >= b ? accentA : `${accentA}55` }}
        />
      </div>
    </div>
    <span className="tele-label !tracking-[0.2em] w-20 text-center">{label}</span>
    <div className="flex items-center gap-3">
      <div className="flex-1 h-[5px] bg-white/[0.06] overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          whileInView={{ width: `${b}%` }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="h-full"
          style={{ background: b >= a ? accentB : `${accentB}55` }}
        />
      </div>
      <span className="font-mono text-xs tabular-nums text-paper w-8 shrink-0">{b}</span>
    </div>
  </div>
);

// ─── Compare page ─────────────────────────────────────────────────────────────

const Compare: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const fleet = allCars();

  const aId = params.get('a') ?? fleet[0]?.id ?? null;
  const bId = params.get('b') ?? fleet[1]?.id ?? null;

  const setSide = (side: 'a' | 'b') => (id: string | null) => {
    const next = new URLSearchParams(params);
    if (id) next.set(side, id);
    else next.delete(side);
    setParams(next, { replace: true });
  };

  const swap = () => {
    const next = new URLSearchParams(params);
    if (aId) next.set('b', aId); else next.delete('b');
    if (bId) next.set('a', bId); else next.delete('a');
    setParams(next, { replace: true });
  };

  const carA = getCar(aId ?? undefined);
  const carB = getCar(bId ?? undefined);
  const accentA = carA ? carAccent(carA.id) : '#D8FF3D';
  const accentB = carB ? carAccent(carB.id) : '#2D9BFF';

  const specRows = carA && carB ? buildSpecRows(carA, carB) : [];
  const aWins = specRows.filter(r => r.winner === 'A').length;
  const bWins = specRows.filter(r => r.winner === 'B').length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="grid-bg pt-24 px-5 md:px-10 pb-16 w-full min-h-screen max-w-[1500px] mx-auto"
    >
      {/* Header */}
      <div className="flex items-end justify-between gap-6 flex-wrap mb-8">
        <div>
          <p className="tele-label mb-3">02 / Head to head</p>
          <h1 className="display-type text-3xl md:text-5xl text-paper">
            Settle the <span className="text-volt">rivalry</span>
          </h1>
        </div>
        <button type="button" onClick={swap} className="btn-ghost !py-2.5 !px-4">
          <ArrowLeftRight className="w-3.5 h-3.5" />
          Swap bays
        </button>
      </div>

      {/* Twin bays */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-10">
        <Bay side="A" carId={aId} onSelect={setSide('a')} />
        <Bay side="B" carId={bId} onSelect={setSide('b')} />
      </div>

      {carA && carB && (
        <>
          {/* Verdict strip */}
          <div className="panel flex items-center justify-center gap-6 md:gap-10 py-4 mb-4 flex-wrap px-4">
            <span className="font-mono text-xs text-[color:var(--text-lo)] truncate max-w-[200px]">
              {carA.brand} {carA.name}
            </span>
            <div className="flex items-center gap-3">
              <span className="font-mono text-2xl font-bold tabular-nums" style={{ color: accentA }}>{aWins}</span>
              <Trophy className="w-4 h-4 text-volt" />
              <span className="font-mono text-2xl font-bold tabular-nums" style={{ color: accentB }}>{bWins}</span>
            </div>
            <span className="font-mono text-xs text-[color:var(--text-lo)] truncate max-w-[200px]">
              {carB.brand} {carB.name}
            </span>
          </div>

          {/* Performance duel */}
          <div className="panel p-5 md:p-7 mb-4 flex flex-col gap-4">
            <p className="tele-label mb-1">Performance ratings</p>
            <DuelRow label="Speed" a={carA.performance.speed} b={carB.performance.speed} accentA={accentA} accentB={accentB} />
            <DuelRow label="Accel" a={carA.performance.acceleration} b={carB.performance.acceleration} accentA={accentA} accentB={accentB} />
            <DuelRow label="Handling" a={carA.performance.handling} b={carB.performance.handling} accentA={accentA} accentB={accentB} />
            <DuelRow label="Power" a={carA.performance.power} b={carB.performance.power} accentA={accentA} accentB={accentB} />
          </div>

          {/* Spec diff table */}
          <div className="panel overflow-hidden overflow-x-auto">
            <table className="w-full text-left text-sm min-w-[560px]">
              <thead>
                <tr className="border-b border-[color:var(--line)]">
                  <th className="p-4 tele-label font-normal">Specification</th>
                  <th className="p-4 font-mono text-[10px] uppercase tracking-[0.2em] font-semibold w-[34%]" style={{ color: accentA }}>
                    {carA.brand} {carA.name}
                  </th>
                  <th className="p-4 font-mono text-[10px] uppercase tracking-[0.2em] font-semibold w-[34%]" style={{ color: accentB }}>
                    {carB.brand} {carB.name}
                  </th>
                </tr>
              </thead>
              <tbody>
                {specRows.map(({ label, aText, bText, winner }) => (
                  <tr key={label} className="border-b border-[color:var(--line)] last:border-0 hover:bg-white/[0.03] transition-colors">
                    <td className="p-4 font-mono text-[10px] uppercase tracking-[0.18em] text-[color:var(--text-ghost)]">
                      {label}
                    </td>
                    <td className={`p-4 font-mono tabular-nums text-[13px] ${winner === 'A' ? 'font-bold' : 'text-[color:var(--text-lo)]'}`}
                        style={winner === 'A' ? { color: accentA } : undefined}>
                      {aText}
                    </td>
                    <td className={`p-4 font-mono tabular-nums text-[13px] ${winner === 'B' ? 'font-bold' : 'text-[color:var(--text-lo)]'}`}
                        style={winner === 'B' ? { color: accentB } : undefined}>
                      {bText}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </motion.div>
  );
};

// ─── Spec rows with winners ───────────────────────────────────────────────────

interface SpecRow {
  label: string;
  aText: string;
  bText: string;
  winner: 'A' | 'B' | null;
}

function buildSpecRows(a: Car, b: Car): SpecRow[] {
  const num = (
    label: string, va: number, vb: number,
    fmt: (v: number) => string, lowerWins = false,
  ): SpecRow => ({
    label,
    aText: fmt(va),
    bText: fmt(vb),
    winner: va === vb ? null : (lowerWins ? va < vb : va > vb) ? 'A' : 'B',
  });

  return [
    num('AV Index', avIndex(a), avIndex(b), v => String(v)),
    num('0-100 km/h', a.specs.zeroToHundredKmh, b.specs.zeroToHundredKmh, v => `${v} s`, true),
    num('Horsepower', a.specs.horsepower, b.specs.horsepower, v => `${v} HP`),
    num('Torque', a.specs.torqueNm, b.specs.torqueNm, v => `${v} Nm`),
    num('Weight', a.specs.weightKg, b.specs.weightKg, v => `${v} kg`, true),
    { label: 'Drivetrain', aText: a.specs.drivetrain, bText: b.specs.drivetrain, winner: null },
    { label: 'Fuel', aText: a.specs.fuel, bText: b.specs.fuel, winner: null },
    { label: 'Powertrain', aText: a.engine, bText: b.engine, winner: null },
    { label: 'Origin', aText: a.country, bText: b.country, winner: null },
  ];
}

export default Compare;
