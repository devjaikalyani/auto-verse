import React from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Search, Heart } from 'lucide-react';
import { useAppStore } from '../../store';
import CommandPalette from '../ui/CommandPalette';

const NAV_LINKS = [
  { to: '/', label: 'Fleet' },
  { to: '/registry', label: 'Registry' },
  { to: '/compare', label: 'Compare' },
  { to: '/collection', label: 'Collection' },
];

const Shell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { favorites, setPaletteOpen } = useAppStore();
  const { pathname } = useLocation();

  return (
    <div className="w-full min-h-screen relative">
      <nav className="nav-bar fixed top-0 inset-x-0 h-16 z-[100] flex items-center px-5 md:px-8 gap-6">
        {/* Wordmark */}
        <Link to="/" className="flex items-center gap-3 group shrink-0">
          <span className="w-2.5 h-2.5 bg-volt group-hover:rotate-45 transition-transform duration-300" />
          <span className="display-type text-[15px] tracking-[0.24em] pl-[0.24em] text-paper">
            AutoVerse
          </span>
        </Link>

        {/* Links */}
        <div className="flex items-center gap-1 ml-2 md:ml-8">
          {NAV_LINKS.map(({ to, label }) => {
            const active = to === '/'
              ? pathname === '/' || pathname.startsWith('/car')
              : pathname === to || pathname.startsWith(`${to}/`);
            return (
              <NavLink
                key={to}
                to={to}
                className={`relative px-3 md:px-4 py-2 font-mono text-[10px] md:text-[11px] uppercase tracking-[0.22em] transition-colors ${
                  active ? 'text-volt' : 'text-[color:var(--text-lo)] hover:text-paper'
                }`}
              >
                {label}
                {to === '/collection' && favorites.length > 0 && (
                  <span className="absolute -top-0.5 right-0 min-w-[16px] h-4 px-1 bg-volt text-carbon-950 text-[9px] font-bold flex items-center justify-center">
                    {favorites.length}
                  </span>
                )}
                {active && <span className="absolute bottom-0 left-3 right-3 h-px bg-volt" />}
              </NavLink>
            );
          })}
        </div>

        <div className="flex-1" />

        {/* Search trigger */}
        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          className="flex items-center gap-3 h-9 px-3 md:px-4 border border-[color:var(--line)] text-[color:var(--text-lo)] hover:border-volt/60 hover:text-paper transition-colors"
        >
          <Search className="w-3.5 h-3.5" />
          <span className="hidden md:inline text-xs">Search the fleet</span>
          <kbd className="hidden md:inline font-mono text-[9px] uppercase tracking-widest border border-[color:var(--line)] px-1.5 py-0.5 text-[color:var(--text-ghost)]">
            Cmd K
          </kbd>
        </button>

        {/* Collection shortcut (mobile) */}
        <Link
          to="/collection"
          className="md:hidden relative p-2 text-[color:var(--text-lo)] hover:text-volt transition-colors"
          aria-label="Collection"
        >
          <Heart className="w-4 h-4" />
        </Link>
      </nav>

      <CommandPalette />

      <main className="relative z-10 w-full">
        {children}
      </main>
    </div>
  );
};

export default Shell;
