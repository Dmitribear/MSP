import { useState, useCallback } from 'react';
import { AppContext, AppState, Screen, SortKey } from './store/useAppStore';
import { Header } from './components/Header';
import { HomePage } from './pages/HomePage';
import { ResultsPage } from './pages/ResultsPage';
import { MapPage } from './pages/MapPage';
import { ClinicPage } from './pages/ClinicPage';
import { ComparePage } from './pages/ComparePage';
import { CatalogPage } from './pages/CatalogPage';

const INITIAL: AppState = {
  screen: 'home',
  query: 'Общий анализ крови (ОАК)',
  clinicId: 'olymp',
  activeSvc: 0,
  sort: 'cheap',
  priceMax: 5000,
  onlyOpen: false,
  onlyOnline: false,
  minRating: 0,
  favs: { olymp: true },
  compare: { olymp: true, invitro: true, gippokrat: true },
  dropdown: false,
};

export default function App() {
  const [state, setState] = useState<AppState>(INITIAL);
  const set = useCallback(<K extends keyof AppState>(key: K, val: AppState[K]) =>
    setState(s => ({ ...s, [key]: val })), []);

  const go = useCallback((screen: Screen) => {
    setState(s => ({ ...s, screen, dropdown: false }));
    window.scrollTo(0, 0);
  }, []);

  const ctx = {
    ...state,
    go,
    setQuery:     (q: string)    => set('query', q),
    setClinicId:  (id: string)   => set('clinicId', id),
    setActiveSvc: (i: number)    => set('activeSvc', i),
    setSort:      (s: SortKey)   => set('sort', s),
    setPriceMax:  (n: number)    => set('priceMax', n),
    setOnlyOpen:  (v: boolean)   => set('onlyOpen', v),
    setOnlyOnline:(v: boolean)   => set('onlyOnline', v),
    setMinRating: (v: number)    => set('minRating', v),
    setDropdown:  (v: boolean)   => set('dropdown', v),
    toggleFav:    (id: string)   => setState(s => ({ ...s, favs: { ...s.favs, [id]: !s.favs[id] } })),
    toggleCompare:(id: string)   => setState(s => ({ ...s, compare: { ...s.compare, [id]: !s.compare[id] } })),
    resetFilters: ()             => setState(s => ({ ...s, priceMax:5000, onlyOpen:false, onlyOnline:false, minRating:0 })),
  };

  const screens: Record<Screen, React.ReactElement> = {
    home:    <HomePage />,
    results: <ResultsPage />,
    map:     <MapPage />,
    clinic:  <ClinicPage />,
    compare: <ComparePage />,
    catalog: <CatalogPage />,
  };

  return (
    <AppContext.Provider value={ctx}>
      <div style={{ minHeight: '100vh', background: state.screen === 'map' ? '#fff' : 'var(--bg)' }}>
        <Header />
        <main>{screens[state.screen]}</main>
      </div>
    </AppContext.Provider>
  );
}
