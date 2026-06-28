import { createContext, useContext } from 'react';

export type Screen = 'home' | 'results' | 'map' | 'clinic' | 'compare' | 'catalog';
export type SortKey = 'cheap' | 'exp' | 'rating';

export interface AppState {
  screen: Screen;
  query: string;
  clinicId: string;
  activeSvc: number;
  sort: SortKey;
  priceMax: number;
  onlyOpen: boolean;
  onlyOnline: boolean;
  minRating: number;
  favs: Record<string, boolean>;
  compare: Record<string, boolean>;
  dropdown: boolean;
}

export interface AppActions {
  go: (screen: Screen) => void;
  setQuery: (q: string) => void;
  setClinicId: (id: string) => void;
  setActiveSvc: (i: number) => void;
  setSort: (s: SortKey) => void;
  setPriceMax: (n: number) => void;
  setOnlyOpen: (v: boolean) => void;
  setOnlyOnline: (v: boolean) => void;
  setMinRating: (v: number) => void;
  toggleFav: (id: string) => void;
  toggleCompare: (id: string) => void;
  setDropdown: (v: boolean) => void;
  resetFilters: () => void;
}

export type AppCtx = AppState & AppActions;

// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
export const AppContext = createContext<AppCtx>(null!);
export const useApp = () => useContext(AppContext);
