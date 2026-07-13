import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, CornerDownLeft, History, Flame, X } from 'lucide-react';
import { useAppStore } from '../../store';
import { allCars, searchCars, TYPE_COLORS, accentAlpha, carThumb, Car } from '../../lib/catalog';
import CarImage from './CarImage';

/**
 * Global command palette. Opens with Cmd/Ctrl+K from anywhere,
 * navigates straight to /car/:id.
 */
const CommandPalette = () => {
  const navigate = useNavigate();
  const { paletteOpen, setPaletteOpen, recentSearches, addRecentSearch } = useAppStore();
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Global shortcut
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setPaletteOpen(!useAppStore.getState().paletteOpen);
      }
      if (e.key === 'Escape') setPaletteOpen(false);
    };
    window.addEventListener('keydown', down);
    return () => window.removeEventListener('keydown', down);
  }, [setPaletteOpen]);

  // Reset on open
  useEffect(() => {
    if (paletteOpen) {
      setQuery('');
      setCursor(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [paletteOpen]);

  const results: Car[] = useMemo(() => {
    if (query.trim()) return searchCars(query, 9);
    const recents = recentSearches
      .map(name => allCars().find(c => c.name === name))
      .filter((c): c is Car => Boolean(c));
    const popular = allCars().filter(c => c.popular && !recents.includes(c));
    return [...recents, ...popular].slice(0, 9);
  }, [query, recentSearches]);

  useEffect(() => setCursor(0), [results.length, query]);

  const select = (car: Car) => {
    addRecentSearch(car.name);
    setPaletteOpen(false);
    navigate(`/car/${car.id}`);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setCursor(c => Math.min(c + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setCursor(c => Math.max(c - 1, 0));
    } else if (e.key === 'Enter' && results[cursor]) {
      select(results[cursor]);
    }
  };

  // Keep the highlighted row in view
  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${cursor}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [cursor]);

  return (
    <AnimatePresence>
      {paletteOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-[300] flex items-start justify-center pt-[14vh] px-4 bg-carbon-950/80 backdrop-blur-sm"
          onClick={() => setPaletteOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.985 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="panel w-full max-w-xl overflow-hidden shadow-[0_24px_80px_rgba(0,0,0,0.7)]"
            onClick={e => e.stopPropagation()}
          >
            {/* Input row */}
            <div className="flex items-center gap-3 px-5 h-14 border-b border-[color:var(--line)]">
              <Search className="w-4 h-4 text-volt shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Search the fleet: name, brand, type, country, year"
                className="flex-1 bg-transparent border-none outline-none text-sm text-paper placeholder:text-[color:var(--text-ghost)]"
              />
              <button
                type="button"
                onClick={() => setPaletteOpen(false)}
                className="p-1 text-[color:var(--text-ghost)] hover:text-paper transition-colors"
                aria-label="Close search"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Section label */}
            <div className="px-5 pt-3 pb-1 flex items-center gap-2">
              {query.trim() ? (
                <span className="tele-label">Results</span>
              ) : (
                <>
                  {recentSearches.length > 0
                    ? <History className="w-3 h-3 text-[color:var(--text-ghost)]" />
                    : <Flame className="w-3 h-3 text-[color:var(--text-ghost)]" />}
                  <span className="tele-label">
                    {recentSearches.length > 0 ? 'Recent and popular' : 'Popular machines'}
                  </span>
                </>
              )}
            </div>

            {/* Results */}
            <div ref={listRef} className="max-h-[46vh] overflow-y-auto pb-2 scrollbar-thin">
              {results.length === 0 ? (
                <div className="px-5 py-8 text-center text-sm text-[color:var(--text-lo)]">
                  Nothing in the fleet matches "{query}"
                </div>
              ) : (
                results.map((car, i) => (
                  <button
                    key={car.id}
                    type="button"
                    data-index={i}
                    onClick={() => select(car)}
                    onMouseEnter={() => setCursor(i)}
                    className={`w-full text-left px-5 py-2.5 flex items-center gap-4 transition-colors ${
                      i === cursor ? 'bg-white/[0.06]' : ''
                    }`}
                  >
                    <CarImage
                      src={carThumb(car)}
                      alt=""
                      brand={car.brand}
                      name={car.name}
                      size="thumb"
                      className="w-14 h-9 object-cover shrink-0 border border-[color:var(--line)]"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-paper truncate">
                        {car.brand} {car.name}
                      </div>
                      <div className="font-mono text-[10px] text-[color:var(--text-ghost)] tracking-wider uppercase">
                        {car.year} / {car.specs.horsepower} HP / {car.country}
                      </div>
                    </div>
                    <span
                      className="font-mono text-[9px] uppercase tracking-widest px-2 py-0.5 border shrink-0"
                      style={{
                        color: TYPE_COLORS[car.type],
                        borderColor: accentAlpha(TYPE_COLORS[car.type], 0.4),
                        background: accentAlpha(TYPE_COLORS[car.type], 0.08),
                      }}
                    >
                      {car.type}
                    </span>
                    {i === cursor && <CornerDownLeft className="w-3.5 h-3.5 text-volt shrink-0" />}
                  </button>
                ))
              )}
            </div>

            {/* Footer hints */}
            <div className="px-5 py-2.5 border-t border-[color:var(--line)] flex items-center gap-5">
              {[['Up Down', 'navigate'], ['Enter', 'open'], ['Esc', 'close']].map(([key, act]) => (
                <span key={key} className="font-mono text-[9px] uppercase tracking-widest text-[color:var(--text-ghost)]">
                  <span className="text-[color:var(--text-lo)]">{key}</span> {act}
                </span>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CommandPalette;
