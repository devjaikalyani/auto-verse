import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate, useSearchParams, Navigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, ChevronLeft, ChevronRight, Heart, Star, RotateCw, Tag, Scale,
  X, BookOpen, Wrench, Lightbulb, ChevronDown, FileText, Boxes, Undo2,
} from 'lucide-react';
import {
  getCar, carAccent, accentAlpha, avIndex, starRating,
  nextCar, prevCar, findPart, modelOverride, carThumb, TYPE_COLORS, Car, Part,
} from '../lib/catalog';
import { getPartIcon } from '../lib/partIcons';
import { useAppStore } from '../store';
import GarageStage from '../components/3d/GarageStage';
import CarModel from '../components/3d/CarModel';
import StageBoundary from '../components/3d/StageBoundary';
import CountUp from '../components/ui/CountUp';
import { playEngineRev } from '../lib/sound';

// ─── Sketchfab embed stage (real scanned models for select cars) ──────────────

const SketchfabStage: React.FC<{ modelId: string }> = ({ modelId }) => {
  const [loaded, setLoaded] = useState(false);
  const src =
    `https://sketchfab.com/models/${modelId}/embed` +
    `?autostart=1&preload=1&ui_infos=0&ui_controls=0&ui_stop=0` +
    `&ui_watermark=0&ui_theme=dark&ui_ar=0&ui_help=0&ui_settings=0&ui_vr=0`;

  return (
    <div className="absolute inset-0 bg-carbon-950">
      {!loaded && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 z-10">
          <div className="w-9 h-9 rounded-full border-2 border-volt/25 border-t-volt animate-spin" />
          <span className="tele-label">Loading scan</span>
        </div>
      )}
      <iframe
        title="3D Car Viewer"
        src={src}
        allow="autoplay; fullscreen; xr-spatial-tracking"
        className={`absolute inset-0 w-full h-full border-0 transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        onLoad={() => setLoaded(true)}
      />
    </div>
  );
};

// ─── Star rating row ──────────────────────────────────────────────────────────

const Stars: React.FC<{ rating: number; accent: string }> = ({ rating, accent }) => (
  <div className="flex items-center gap-1">
    {Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className="w-3.5 h-3.5"
        style={{
          color: i < rating ? accent : 'rgba(244,244,242,0.18)',
          fill: i < rating ? accent : 'transparent',
        }}
      />
    ))}
  </div>
);

// ─── Mini performance meter (HUD stat strip) ──────────────────────────────────

const MiniMeter: React.FC<{ label: string; value: number; accent: string; delay: number }> = ({
  label, value, accent, delay,
}) => (
  <div className="flex flex-col items-center gap-1.5 w-16">
    <span className="font-mono text-lg font-semibold tabular-nums text-paper leading-none">
      <CountUp to={value} duration={1.1} trigger={label + value} />
    </span>
    <div className="w-full h-[3px] bg-white/10 overflow-hidden">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay }}
        className="h-full"
        style={{ background: accent }}
      />
    </div>
    <span className="tele-label !text-[8px] !tracking-[0.2em]">{label}</span>
  </div>
);

// ─── Accordion section within the part detail card ────────────────────────────

const Fold: React.FC<{
  id: string; icon: React.ElementType; title: string;
  open: string | null; setOpen: (v: string | null) => void; children: React.ReactNode;
}> = ({ id, icon: Icon, title, open, setOpen, children }) => (
  <div className="border border-[color:var(--line)] bg-white/[0.03] overflow-hidden">
    <button
      type="button"
      onClick={() => setOpen(open === id ? null : id)}
      className="w-full flex items-center justify-between p-3 text-left hover:bg-white/[0.05] transition-colors"
    >
      <span className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-paper/85">
        <Icon className="w-3.5 h-3.5 text-[var(--car-accent)]" /> {title}
      </span>
      <ChevronDown className={`w-3.5 h-3.5 text-paper/40 transition-transform ${open === id ? 'rotate-180' : ''}`} />
    </button>
    <AnimatePresence>
      {open === id && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="overflow-hidden"
        >
          <div className="px-3 pb-3">{children}</div>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
);

// ─── Part deep-dive card (docked right) ───────────────────────────────────────

const PartDetailCard: React.FC<{
  part: Part;
  onBack: () => void;
  onChild: (id: string) => void;
}> = ({ part, onBack, onChild }) => {
  const [open, setOpen] = useState<string | null>('how');

  return (
    <motion.div
      key={part.id}
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.22 }}
      className="flex flex-col gap-3"
    >
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[color:var(--text-lo)] hover:text-[var(--car-accent)] transition-colors w-fit"
      >
        <Undo2 className="w-3 h-3" /> All components
      </button>

      <div>
        <h4 className="display-type text-base text-[var(--car-accent)]">{part.name}</h4>
        {part.material && (
          <span className="inline-flex mt-1.5 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.18em] text-[color:var(--text-lo)] border border-[color:var(--line-strong)]">
            {part.material}
          </span>
        )}
      </div>

      {part.description && (
        <p className="text-[color:var(--text-lo)] text-xs leading-relaxed">{part.description}</p>
      )}

      {part.howItWorks && (
        <Fold id="how" icon={BookOpen} title="How it works" open={open} setOpen={setOpen}>
          <p className="text-[color:var(--text-lo)] text-[11px] leading-[1.75]">{part.howItWorks}</p>
        </Fold>
      )}

      {part.keyStats && part.keyStats.length > 0 && (
        <Fold id="stats" icon={Wrench} title="Key specs" open={open} setOpen={setOpen}>
          <div className="flex flex-col gap-2">
            {part.keyStats.map((stat) => (
              <div key={stat.label} className="flex items-center justify-between text-[11px]">
                <span className="text-[color:var(--text-ghost)]">{stat.label}</span>
                <span className="font-mono tabular-nums text-paper">{stat.value}</span>
              </div>
            ))}
          </div>
        </Fold>
      )}

      {part.manufacturing && (
        <Fold id="mfg" icon={Wrench} title="Manufacturing" open={open} setOpen={setOpen}>
          <p className="text-[color:var(--text-lo)] text-[11px] leading-[1.75]">{part.manufacturing}</p>
        </Fold>
      )}

      {part.funFact && (
        <div className="p-3 border border-[color:var(--line)] flex gap-2"
          style={{ background: 'color-mix(in srgb, var(--car-accent) 6%, transparent)' }}>
          <Lightbulb className="w-4 h-4 text-[var(--car-accent)] shrink-0 mt-0.5" />
          <p className="text-[11px] leading-[1.65] text-[color:var(--text-lo)]">
            <span className="font-semibold text-[var(--car-accent)]">Did you know? </span>
            {part.funFact}
          </p>
        </div>
      )}

      {part.children && part.children.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <p className="tele-label">Drill deeper</p>
          {part.children.map((child) => {
            const Icon = getPartIcon(child.name);
            return (
              <button
                key={child.id}
                type="button"
                onClick={() => onChild(child.id)}
                className="flex items-start gap-2.5 p-2.5 border border-[color:var(--line)] bg-white/[0.03] hover:border-[var(--car-accent)] transition-colors text-left group"
              >
                <Icon className="w-3.5 h-3.5 text-[var(--car-accent)] shrink-0 mt-0.5 opacity-70" />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-paper/90 group-hover:text-[var(--car-accent)] transition-colors">
                    {child.name}
                  </p>
                  {child.material && (
                    <p className="font-mono text-[9px] uppercase tracking-wider text-[color:var(--text-ghost)] mt-0.5">
                      {child.material}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </motion.div>
  );
};

// ─── Components dock (right-hand HUD panel) ───────────────────────────────────

const PartsDock: React.FC<{ car: Car }> = ({ car }) => {
  const { explodePath, setExplodePath, resetExplodePath, pushExplodePath } = useAppStore();
  const focusedId = explodePath.length > 0 ? explodePath[explodePath.length - 1] : null;
  const focusedPart = focusedId ? findPart(car.parts, focusedId) : null;

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center gap-2 px-4 h-11 border-b border-[color:var(--line)] shrink-0">
        <Boxes className="w-3.5 h-3.5 text-[var(--car-accent)]" />
        <span className="tele-label !text-[color:var(--text-lo)]">Components</span>
        <span className="ml-auto font-mono text-[10px] text-[color:var(--text-ghost)] tabular-nums">
          {String(car.parts.length).padStart(2, '0')}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin p-3">
        <AnimatePresence mode="wait">
          {focusedPart ? (
            <PartDetailCard
              key={focusedPart.id}
              part={focusedPart}
              onBack={resetExplodePath}
              onChild={pushExplodePath}
            />
          ) : (
            <motion.div
              key="grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="grid grid-cols-2 gap-2"
            >
              {car.parts.map((part, i) => {
                const Icon = getPartIcon(part.name);
                return (
                  <motion.button
                    key={part.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: i * 0.05 }}
                    type="button"
                    onClick={() => setExplodePath([part.id])}
                    className="frame-corners text-left p-3 border border-[color:var(--line)] bg-white/[0.03] hover:bg-white/[0.06] transition-colors group"
                  >
                    <div
                      className="w-8 h-8 flex items-center justify-center mb-2 border border-[color:var(--line)] group-hover:border-transparent transition-colors"
                      style={{ background: 'color-mix(in srgb, var(--car-accent) 10%, transparent)' }}
                    >
                      <Icon className="w-4 h-4 text-[var(--car-accent)]" />
                    </div>
                    <div className="text-[11px] font-semibold leading-snug text-paper/90 group-hover:text-[var(--car-accent)] transition-colors">
                      {part.name}
                    </div>
                    {part.material && (
                      <div className="font-mono text-[8px] uppercase tracking-[0.16em] text-[color:var(--text-ghost)] mt-1">
                        {part.material}
                      </div>
                    )}
                  </motion.button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

// ─── Full spec sheet (slide-over) ─────────────────────────────────────────────

const SpecSheet: React.FC<{ car: Car; onClose: () => void }> = ({ car, onClose }) => {
  const rows = [
    { label: '0-100 km/h', value: `${car.specs.zeroToHundredKmh} s`, hi: true },
    { label: 'Horsepower', value: `${car.specs.horsepower} HP`, hi: true },
    { label: 'Torque', value: `${car.specs.torqueNm} Nm`, hi: true },
    { label: 'Weight', value: `${car.specs.weightKg} kg` },
    { label: 'Drivetrain', value: car.specs.drivetrain },
    { label: 'Fuel', value: car.specs.fuel },
    { label: 'Length', value: `${car.specs.lengthMm} mm` },
    { label: 'Width', value: `${car.specs.widthMm} mm` },
    { label: 'Height', value: `${car.specs.heightMm} mm` },
    { label: 'Origin', value: car.country },
    { label: 'Class', value: car.type },
    { label: 'Powertrain', value: car.engine },
  ];

  const enginePart = car.parts.find(p => {
    const n = p.name.toLowerCase();
    return n.includes('engine') || n.includes('powertrain') || n.includes('motor') ||
           n.includes('v12') || n.includes('v8') || n.includes('w16');
  });

  return (
    <motion.div
      initial={{ x: '-100%' }}
      animate={{ x: 0 }}
      exit={{ x: '-100%' }}
      transition={{ type: 'spring', stiffness: 320, damping: 34 }}
      className="absolute top-16 bottom-0 left-0 w-full sm:w-[400px] z-40 panel border-t-0 border-l-0 border-b-0 bg-carbon-950/95 backdrop-blur-xl flex flex-col"
    >
      <div className="flex items-center justify-between px-5 h-12 border-b border-[color:var(--line)] shrink-0">
        <span className="tele-label !text-[color:var(--text-lo)]">Technical sheet</span>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 text-[color:var(--text-ghost)] hover:text-paper transition-colors"
          aria-label="Close spec sheet"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin p-5 flex flex-col gap-5">
        <div className="flex flex-col gap-px">
          {rows.map(({ label, value, hi }, i) => (
            <div
              key={label}
              className={`flex items-center justify-between py-2.5 px-3 ${i % 2 === 0 ? 'bg-white/[0.03]' : ''}`}
            >
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[color:var(--text-ghost)]">
                {label}
              </span>
              <span className={`font-mono font-semibold text-sm tabular-nums text-right ${hi ? 'text-[var(--car-accent)]' : 'text-paper'}`}>
                {value}
              </span>
            </div>
          ))}
        </div>

        {enginePart && (
          <div className="border border-[color:var(--line)] p-4 flex flex-col gap-2.5"
            style={{ background: 'color-mix(in srgb, var(--car-accent) 5%, transparent)' }}>
            <p className="tele-label">Powertrain</p>
            <h4 className="display-type text-sm text-paper">{enginePart.name}</h4>
            {enginePart.description && (
              <p className="text-[color:var(--text-lo)] text-xs leading-relaxed">{enginePart.description}</p>
            )}
            {enginePart.funFact && (
              <p className="text-[11px] leading-[1.65] text-[color:var(--text-lo)] pt-2 border-t border-[color:var(--line)]">
                <span className="font-semibold text-[var(--car-accent)]">Did you know? </span>
                {enginePart.funFact}
              </p>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};

// ─── HUD control button ───────────────────────────────────────────────────────

const HudButton: React.FC<{
  onClick: () => void; active?: boolean; label: string; children: React.ReactNode;
}> = ({ onClick, active = false, label, children }) => (
  <button
    type="button"
    title={label}
    aria-label={label}
    onClick={onClick}
    className={`p-2.5 border backdrop-blur-md transition-all ${
      active
        ? 'text-[var(--car-accent)] border-[var(--car-accent)] bg-carbon-950/60'
        : 'text-[color:var(--text-lo)] border-[color:var(--line-strong)] bg-carbon-950/60 hover:text-paper hover:border-paper/40'
    }`}
  >
    {children}
  </button>
);

// ─── CarDetail: the garage ────────────────────────────────────────────────────

const CarDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  // Studio mode: bare stage with a fixed camera, used by scripts/render-thumbs.mjs
  const studio = searchParams.get('studio') === '1';
  const car = getCar(id);
  const override = car ? modelOverride(car.id) : undefined;

  const {
    favorites, toggleFavorite, explodePath, resetExplodePath,
    autoRotate, setAutoRotate, showLabels, setShowLabels,
  } = useAppStore();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [dockOpen, setDockOpen] = useState(true);

  const accent = useMemo(() => (car ? carAccent(car.id) : '#D8FF3D'), [car]);

  // Fresh state per car
  useEffect(() => {
    if (!car) return;
    resetExplodePath();
    setSheetOpen(false);
    document.title = `${car.brand} ${car.name} - AutoVerse`;
    if (!studio) playEngineRev();
    return () => { document.title = 'AutoVerse - The Interactive Automotive Encyclopedia'; };
  }, [car?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keyboard: arrows switch cars, escape backs out
  useEffect(() => {
    if (!car) return;
    const down = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey) return;
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') navigate(`/car/${nextCar(car.id).id}`);
      if (e.key === 'ArrowLeft') navigate(`/car/${prevCar(car.id).id}`);
      if (e.key === 'Escape') {
        if (useAppStore.getState().explodePath.length > 0) resetExplodePath();
      }
    };
    window.addEventListener('keydown', down);
    return () => window.removeEventListener('keydown', down);
  }, [car, navigate, resetExplodePath]);

  if (!car) return <Navigate to="/" replace />;

  const isFavorite = favorites.includes(car.id);
  const index = avIndex(car);
  const stars = starRating(car);
  const typeColor = TYPE_COLORS[car.type];
  const exploded = explodePath.length > 0;
  const explodedNames = explodePath
    .map(pid => findPart(car.parts, pid)?.name)
    .filter(Boolean) as string[];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="fixed inset-0 overflow-hidden"
      style={{ '--car-accent': accent } as React.CSSProperties}
    >
      {/* ── 3D stage ── */}
      {car.sketchfabId && !studio ? (
        <SketchfabStage key={car.id} modelId={car.sketchfabId} />
      ) : (
        <StageBoundary fallbackImage={carThumb(car)}>
          <GarageStage
            accent={accent}
            autoRotate={studio ? false : autoRotate && !exploded}
            cameraPosition={studio ? [4.6, 1.5, -6.2] : undefined}
          >
            <CarModel key={car.id} carId={car.id} accent={accent} disableExplode={studio} />
          </GarageStage>
        </StageBoundary>
      )}

      {studio ? null : (<>

      {/* ── Top HUD row ── */}
      <div className="absolute top-16 inset-x-0 z-30 pointer-events-none">
        <div className="flex items-center justify-between px-4 md:px-6 pt-4">
          <div className="flex items-center gap-2 pointer-events-auto">
            <Link
              to="/"
              className="flex items-center gap-2 px-3 py-2.5 border border-[color:var(--line-strong)] bg-carbon-950/60 backdrop-blur-md text-[color:var(--text-lo)] hover:text-paper hover:border-paper/40 transition-all font-mono text-[10px] uppercase tracking-[0.2em]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Fleet</span>
            </Link>
            <HudButton onClick={() => navigate(`/car/${prevCar(car.id).id}`)} label="Previous car">
              <ChevronLeft className="w-4 h-4" />
            </HudButton>
            <HudButton onClick={() => navigate(`/car/${nextCar(car.id).id}`)} label="Next car">
              <ChevronRight className="w-4 h-4" />
            </HudButton>
          </div>

          <div className="flex items-center gap-2 pointer-events-auto">
            {!car.sketchfabId && (
              <>
                <HudButton onClick={() => setAutoRotate(!autoRotate)} active={autoRotate} label="Auto rotate">
                  <RotateCw className="w-4 h-4" />
                </HudButton>
                <HudButton onClick={() => setShowLabels(!showLabels)} active={showLabels} label="Part labels">
                  <Tag className="w-4 h-4" />
                </HudButton>
              </>
            )}
            <HudButton
              onClick={() => navigate(`/compare?a=${car.id}`)}
              label="Send to comparison"
            >
              <Scale className="w-4 h-4" />
            </HudButton>
            <HudButton onClick={() => toggleFavorite(car.id)} active={isFavorite} label="Collection">
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
            </HudButton>
          </div>
        </div>

        {/* Explode breadcrumb */}
        <AnimatePresence>
          {exploded && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="flex justify-center mt-3 pointer-events-auto"
            >
              <div className="flex items-center gap-2 px-3 py-2 border border-[color:var(--line-strong)] bg-carbon-950/70 backdrop-blur-md">
                <span className="tele-label">Teardown</span>
                {explodedNames.map((name, i) => (
                  <React.Fragment key={name}>
                    {i > 0 && <ChevronRight className="w-3 h-3 text-[color:var(--text-ghost)]" />}
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--car-accent)]">
                      {name}
                    </span>
                  </React.Fragment>
                ))}
                <button
                  type="button"
                  onClick={resetExplodePath}
                  className="ml-2 flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.2em] text-[color:var(--text-lo)] hover:text-paper transition-colors"
                >
                  <X className="w-3 h-3" /> Reassemble
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Components dock (desktop) ── */}
      <div
        className={`hidden lg:block absolute top-[124px] bottom-[128px] right-5 w-[300px] z-30 transition-transform duration-300 ${
          dockOpen ? '' : 'translate-x-[316px]'
        }`}
      >
        <button
          type="button"
          onClick={() => setDockOpen(!dockOpen)}
          aria-label={dockOpen ? 'Hide components' : 'Show components'}
          className="absolute top-3 -left-9 p-2 border border-[color:var(--line-strong)] border-r-0 bg-carbon-950/70 backdrop-blur-md text-[color:var(--text-lo)] hover:text-[var(--car-accent)] transition-colors"
        >
          <ChevronRight className={`w-4 h-4 transition-transform ${dockOpen ? '' : 'rotate-180'}`} />
        </button>
        <div className="h-full panel bg-carbon-950/70 backdrop-blur-xl">
          <PartsDock car={car} />
        </div>
      </div>

      {/* ── Bottom HUD ── */}
      <div className="absolute bottom-0 inset-x-0 z-30 pointer-events-none">
        <div className="bg-gradient-to-t from-carbon-950 via-carbon-950/70 to-transparent px-4 md:px-6 pb-4 pt-16 flex flex-col md:flex-row md:items-end gap-4 md:gap-6">
          {/* Identity */}
          <div className="pointer-events-auto min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-[0.38em] text-[color:var(--text-lo)] mb-1">
              {car.brand} / {car.year} / {car.country}
            </p>
            <h1 className="display-type text-[clamp(1.7rem,4vw,3.1rem)] text-paper leading-none mb-2 truncate">
              {car.name}
            </h1>
            <div className="flex items-center gap-3 flex-wrap">
              <Stars rating={stars} accent={accent} />
              <span
                className="font-mono text-[9px] font-semibold uppercase tracking-[0.2em] px-2 py-0.5 border"
                style={{
                  color: typeColor,
                  borderColor: accentAlpha(typeColor, 0.4),
                  background: accentAlpha(typeColor, 0.1),
                }}
              >
                {car.type}
              </span>
              <span className="text-[color:var(--text-lo)] text-xs">{car.engine}</span>
            </div>
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[color:var(--text-ghost)] mt-2 hidden md:block">
              {car.sketchfabId
                ? 'Drag to rotate / scroll to zoom'
                : 'Drag to rotate / click a part to tear it down'}
            </p>
            {override?.attribution && (
              <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-[color:var(--text-ghost)] mt-1">
                {override.attribution}
              </p>
            )}
          </div>

          <div className="flex-1" />

          {/* Stat strip */}
          <div className="pointer-events-auto flex items-end gap-4 md:gap-5 flex-wrap">
            <div className="flex items-center gap-4 px-4 py-3 border border-[color:var(--line-strong)] bg-carbon-950/70 backdrop-blur-md">
              <div className="flex flex-col items-center gap-0.5 pr-4 border-r border-[color:var(--line)]">
                <span className="tele-label !text-[8px]">AV Index</span>
                <span
                  className="font-mono text-3xl font-bold tabular-nums leading-none"
                  style={{ color: accent }}
                >
                  <CountUp to={index} duration={1.2} trigger={car.id} />
                </span>
              </div>
              <MiniMeter label="Speed" value={car.performance.speed} accent={accent} delay={0.1} />
              <MiniMeter label="Accel" value={car.performance.acceleration} accent={accent} delay={0.18} />
              <MiniMeter label="Handling" value={car.performance.handling} accent={accent} delay={0.26} />
              <MiniMeter label="Power" value={car.performance.power} accent={accent} delay={0.34} />
            </div>

            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              className="flex items-center gap-2 px-4 py-3.5 border border-[color:var(--line-strong)] bg-carbon-950/70 backdrop-blur-md font-mono text-[10px] uppercase tracking-[0.2em] text-[color:var(--text-lo)] hover:text-[var(--car-accent)] hover:border-[var(--car-accent)] transition-all"
            >
              <FileText className="w-3.5 h-3.5" />
              Spec sheet
            </button>
          </div>
        </div>

        {/* Components (mobile): horizontal tile rail */}
        <div className="lg:hidden pointer-events-auto bg-carbon-950 border-t border-[color:var(--line)] px-4 py-3 overflow-x-auto scrollbar-thin">
          <div className="flex gap-2 w-max">
            {car.parts.map((part) => {
              const Icon = getPartIcon(part.name);
              const active = explodePath[0] === part.id;
              return (
                <button
                  key={part.id}
                  type="button"
                  onClick={() => (active ? resetExplodePath() : useAppStore.getState().setExplodePath([part.id]))}
                  className={`flex items-center gap-2 px-3 py-2 border whitespace-nowrap transition-colors ${
                    active
                      ? 'border-[var(--car-accent)] text-[var(--car-accent)]'
                      : 'border-[color:var(--line)] text-[color:var(--text-lo)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="text-[11px] font-medium">{part.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Spec sheet slide-over ── */}
      <AnimatePresence>
        {sheetOpen && <SpecSheet car={car} onClose={() => setSheetOpen(false)} />}
      </AnimatePresence>

      </>)}
    </motion.div>
  );
};

export default CarDetail;
