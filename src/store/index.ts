import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AppState {
  favorites: string[];
  recentSearches: string[];
  explodePath: string[];
  autoRotate: boolean;
  showLabels: boolean;
  paletteOpen: boolean;

  setExplodePath: (path: string[]) => void;
  pushExplodePath: (id: string) => void;
  popExplodePath: () => void;
  resetExplodePath: () => void;
  setAutoRotate: (val: boolean) => void;
  setShowLabels: (val: boolean) => void;
  setPaletteOpen: (val: boolean) => void;

  toggleFavorite: (id: string) => void;
  addRecentSearch: (query: string) => void;
  clearRecentSearches: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      favorites: [],
      recentSearches: [],
      explodePath: [],
      autoRotate: true,
      showLabels: true,
      paletteOpen: false,

      setExplodePath: (path) => set({ explodePath: path }),
      pushExplodePath: (id) =>
        set((state) => ({ explodePath: [...state.explodePath, id] })),
      popExplodePath: () =>
        set((state) => ({ explodePath: state.explodePath.slice(0, -1) })),
      resetExplodePath: () => set({ explodePath: [] }),
      setAutoRotate: (val) => set({ autoRotate: val }),
      setShowLabels: (val) => set({ showLabels: val }),
      setPaletteOpen: (val) => set({ paletteOpen: val }),

      toggleFavorite: (id) =>
        set((state) => ({
          favorites: state.favorites.includes(id)
            ? state.favorites.filter((f) => f !== id)
            : [...state.favorites, id],
        })),
      addRecentSearch: (query) =>
        set((state) => ({
          recentSearches: [query, ...state.recentSearches.filter((q) => q !== query)].slice(0, 5),
        })),
      clearRecentSearches: () => set({ recentSearches: [] }),
    }),
    {
      name: 'autoverse-storage',
      partialize: (state) => ({
        favorites: state.favorites,
        recentSearches: state.recentSearches,
        autoRotate: state.autoRotate,
        showLabels: state.showLabels,
      }),
    }
  )
);
