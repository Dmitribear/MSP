import { useApp } from '../store/useAppStore';

const NAV_ITEMS = [
  { label: 'Каталог',       screen: 'catalog' as const },
  { label: 'Карта клиник',  screen: 'map'     as const },
  { label: 'Сравнение',     screen: 'compare' as const },
  { label: 'Журнал',        screen: 'home'    as const },
];

export function Header() {
  const { screen, go, favs, compare } = useApp();
  const favCount = Object.values(favs).filter(Boolean).length;
  const cmpCount = Object.values(compare).filter(Boolean).length;

  return (
    <header style={{
      position: 'sticky', top: 0, zIndex: 60,
      background: 'rgba(248,251,249,.88)',
      backdropFilter: 'blur(14px)',
      WebkitBackdropFilter: 'blur(14px)',
      borderBottom: '1px solid var(--border)',
    }}>
      <div style={{ maxWidth: 'var(--max-w)', margin: '0 auto', padding: '0 28px', height: 'var(--header-h)', display: 'flex', alignItems: 'center', gap: 30 }}>
        {/* Logo */}
        <button onClick={() => go('home')} style={{ display:'flex', alignItems:'center', gap:11, background:'none', border:'none', padding:0 }}>
          <span style={{ width:34, height:34, borderRadius:11, background:'var(--accent)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 4px 12px rgba(46,125,91,.28)', flexShrink:0 }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><polyline points="3,13 8,13 11,6 14,18 17,13 21,13" stroke="#fff" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </span>
          <span style={{ fontSize:20, fontWeight:800, letterSpacing:'-.6px', color:'#16402f' }}>
            medprice<span style={{ color:'var(--text-dim)', fontWeight:600 }}>.kz</span>
          </span>
        </button>

        {/* Nav */}
        <nav style={{ display:'flex', alignItems:'center', gap:4 }}>
          {NAV_ITEMS.map(n => (
            <button key={n.screen} onClick={() => go(n.screen)} style={{
              height:40, padding:'0 14px', borderRadius:11, border:'none',
              background: screen === n.screen ? 'var(--accent-dim)' : 'transparent',
              fontSize:14.5, fontWeight:600,
              color: screen === n.screen ? '#15402f' : 'var(--text-sub)',
              whiteSpace: 'nowrap',
            }}>
              {n.label}
            </button>
          ))}
        </nav>

        <div style={{ flex:1 }} />

        {/* Right actions */}
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <button style={{ display:'flex', alignItems:'center', gap:7, height:40, padding:'0 14px', borderRadius:11, border:'1px solid var(--border-2)', background:'#fff', fontSize:14, fontWeight:600, color:'var(--text-mid)' }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11Z" stroke="var(--accent)" strokeWidth="1.9"/><circle cx="12" cy="10" r="2.4" stroke="var(--accent)" strokeWidth="1.9"/></svg>
            Караганда
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none"><path d="M6 9l6 6 6-6" stroke="var(--text-label)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>

          {/* Compare */}
          <button onClick={() => go('compare')} title="Сравнение" style={{ position:'relative', width:40, height:40, borderRadius:11, border:'1px solid var(--border-2)', background:'#fff', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M9 4v16M15 4v16M4 9h16M4 15h16" stroke="var(--text-mid)" strokeWidth="1.8" strokeLinecap="round"/></svg>
            {cmpCount > 0 && (
              <span style={{ position:'absolute', top:-6, right:-6, minWidth:18, height:18, padding:'0 5px', borderRadius:9, background:'var(--accent)', color:'#fff', fontSize:11, fontWeight:700, display:'flex', alignItems:'center', justifyContent:'center' }}>
                {cmpCount}
              </span>
            )}
          </button>

          {/* Favourites */}
          <button title="Избранное" style={{ position:'relative', width:40, height:40, borderRadius:11, border:'1px solid var(--border-2)', background:'#fff', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M12 20s-7-4.4-7-9.3A4 4 0 0 1 12 7a4 4 0 0 1 7 3.7C19 15.6 12 20 12 20Z" stroke="var(--text-mid)" strokeWidth="1.7"/></svg>
            {favCount > 0 && (
              <span style={{ position:'absolute', top:-6, right:-6, minWidth:18, height:18, padding:'0 5px', borderRadius:9, background:'var(--warn)', color:'#fff', fontSize:11, fontWeight:700, display:'flex', alignItems:'center', justifyContent:'center' }}>
                {favCount}
              </span>
            )}
          </button>

          <div style={{ width:1, height:24, background:'var(--border-2)', margin:'0 2px' }} />

          {/* User */}
          <button style={{ display:'flex', alignItems:'center', gap:6, height:40, padding:'0 6px', borderRadius:11, border:'1px solid var(--border-2)', background:'#fff' }}>
            <span style={{ width:28, height:28, borderRadius:8, background:'var(--accent-dim)', color:'var(--accent)', fontSize:13, fontWeight:700, display:'flex', alignItems:'center', justifyContent:'center' }}>А</span>
          </button>
        </div>
      </div>
    </header>
  );
}
