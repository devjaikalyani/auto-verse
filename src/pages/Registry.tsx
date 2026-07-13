import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronDown, Database, ArrowRight } from 'lucide-react';
import { slugify, normalize } from '../lib/slug';
import { allCars } from '../lib/catalog';

interface MakeEntry { name: string; slug: string; models: number; }

const CHUNK_CACHE = new Map<string, Record<string, string[]>>();

export async function loadModels(slug: string): Promise<string[]> {
  const letter = /^[a-z]/.test(slug) ? slug[0] : '0';
  let chunk = CHUNK_CACHE.get(letter);
  if (!chunk) {
    const res = await fetch(`/registry/chunk-${letter}.json`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    chunk = await res.json() as Record<string, string[]>;
    CHUNK_CACHE.set(letter, chunk);
  }
  return chunk[slug] ?? [];
}

/** One expandable make row. */
const MakeRow: React.FC<{ make: MakeEntry; initialOpen?: boolean; filter?: string }> = ({
  make, initialOpen = false, filter = '',
}) => {
  const [open, setOpen] = useState(initialOpen);
  const [models, setModels] = useState<string[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!open || models) return;
    loadModels(make.slug).then(setModels).catch(() => setFailed(true));
  }, [open, models, make.slug]);

  const shown = useMemo(() => {
    if (!models) return [];
    const f = normalize(filter.trim());
    const list = f ? models.filter(m => normalize(m).includes(f)) : models;
    return list.slice(0, 60);
  }, [models, filter]);

  return (
    <div className="panel panel-hover">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-4 px-5 py-3.5 text-left"
      >
        <span className="display-type text-sm text-paper flex-1 truncate">{make.name}</span>
        <span className="font-mono text-[10px] tabular-nums text-[color:var(--text-ghost)] uppercase tracking-[0.2em]">
          {make.models} models
        </span>
        <ChevronDown className={`w-4 h-4 text-[color:var(--text-ghost)] transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-4 flex flex-wrap gap-1.5">
              {failed && <span className="text-xs text-[color:var(--text-lo)]">Could not load model list.</span>}
              {!models && !failed && <span className="tele-label">Loading...</span>}
              {shown.map(model => (
                <Link
                  key={model}
                  to={`/registry/${make.slug}/${slugify(model)}`}
                  className="px-2.5 py-1 border border-[color:var(--line)] font-mono text-[11px] text-[color:var(--text-lo)] hover:border-volt hover:text-volt transition-colors"
                >
                  {model}
                </Link>
              ))}
              {models && models.length > 60 && !filter && (
                <span className="px-2 py-1 font-mono text-[10px] text-[color:var(--text-ghost)]">
                  +{models.length - 60} more (type to filter)
                </span>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Registry: React.FC = () => {
  const [makes, setMakes] = useState<MakeEntry[] | null>(null);
  const [missing, setMissing] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    document.title = 'Registry - AutoVerse';
    fetch('/registry/makes.json')
      .then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(setMakes)
      .catch(() => setMissing(true));
  }, []);

  const totalModels = useMemo(
    () => makes?.reduce((s, m) => s + m.models, 0) ?? 0,
    [makes],
  );

  // Query splits into a make part and an optional model filter
  const [makeMatches, modelFilter] = useMemo((): [MakeEntry[], string] => {
    if (!makes) return [[], ''];
    const q = normalize(query.trim());
    // No query: surface the marques with the deepest catalogues first
    if (!q) return [[...makes].sort((a, b) => b.models - a.models).slice(0, 40), ''];
    const direct = makes.filter(m => normalize(m.name).includes(q));
    if (direct.length > 0) return [direct.slice(0, 40), ''];
    // "ferrari 488": first token(s) match a make, the rest filter its models
    const tokens = q.split(/\s+/);
    for (let cut = tokens.length - 1; cut >= 1; cut--) {
      const makePart = tokens.slice(0, cut).join(' ');
      const rest = tokens.slice(cut).join(' ');
      const hits = makes.filter(m => normalize(m.name).includes(makePart));
      if (hits.length > 0) return [hits.slice(0, 10), rest];
    }
    return [[], ''];
  }, [makes, query]);

  const curatedBrands = useMemo(() => new Set(allCars().map(c => c.brand.toLowerCase())), []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="grid-bg pt-24 px-5 md:px-10 pb-16 w-full min-h-screen max-w-[1100px] mx-auto"
    >
      <div className="flex items-end justify-between gap-6 flex-wrap mb-8">
        <div>
          <p className="tele-label mb-3">04 / The registry</p>
          <h1 className="display-type text-3xl md:text-5xl text-paper">
            Every machine <span className="text-volt">on record</span>
          </h1>
        </div>
        {makes && (
          <div className="text-right">
            <p className="font-mono text-xl font-bold tabular-nums text-paper leading-none">
              {makes.length.toLocaleString()} / {totalModels.toLocaleString()}
            </p>
            <p className="tele-label mt-1">Makes / Models</p>
          </div>
        )}
      </div>

      <p className="text-sm text-[color:var(--text-lo)] max-w-2xl leading-relaxed mb-8">
        The complete passenger-vehicle record, sourced from the US federal
        vehicle database. Machines with the full AutoVerse garage treatment
        live in the <Link to="/" className="text-volt hover:underline">fleet</Link>;
        everything else is here, waiting its turn.
      </p>

      {missing ? (
        <div className="panel py-16 px-8 text-center flex flex-col items-center gap-4">
          <Database className="w-8 h-8 text-[color:var(--text-ghost)]" />
          <p className="display-type text-lg text-paper">Registry data not built yet</p>
          <p className="text-sm text-[color:var(--text-lo)]">
            Run <span className="font-mono text-volt">npm run registry</span> once, then rebuild.
          </p>
        </div>
      ) : !makes ? (
        <div className="flex justify-center py-16">
          <div className="w-9 h-9 rounded-full border-2 border-volt/25 border-t-volt animate-spin" />
        </div>
      ) : (
        <>
          <div className="flex items-center gap-3 px-4 h-12 panel focus-within:border-volt/50 transition-colors mb-6">
            <Search className="w-4 h-4 text-volt shrink-0" />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search any make or model on Earth: Ferrari 488, Peugeot, Lada..."
              className="flex-1 bg-transparent border-none outline-none text-sm text-paper placeholder:text-[color:var(--text-ghost)] min-w-0"
            />
          </div>

          <div className="flex flex-col gap-2">
            {makeMatches.length === 0 && (
              <div className="panel py-12 text-center text-sm text-[color:var(--text-lo)]">
                No make matches "{query}".
              </div>
            )}
            {makeMatches.map(make => (
              <div key={make.slug}>
                <MakeRow
                  make={make}
                  initialOpen={Boolean(modelFilter) || makeMatches.length <= 3}
                  filter={modelFilter}
                />
                {curatedBrands.has(make.name.toLowerCase()) && (
                  <Link
                    to="/"
                    className="flex items-center gap-2 px-5 py-1.5 font-mono text-[9px] uppercase tracking-[0.22em] text-volt/80 hover:text-volt"
                  >
                    Curated {make.name} machines live in the fleet <ArrowRight className="w-3 h-3" />
                  </Link>
                )}
              </div>
            ))}
            {!query && makes.length > 40 && (
              <p className="font-mono text-[10px] text-[color:var(--text-ghost)] text-center py-4 uppercase tracking-[0.2em]">
                Showing 40 of {makes.length.toLocaleString()} makes. Type to search all.
              </p>
            )}
          </div>
        </>
      )}
    </motion.div>
  );
};

export default Registry;
