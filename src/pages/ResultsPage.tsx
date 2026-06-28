import { useApp } from '../store/useAppStore';
import { CLINICS, SERVICES } from '../data/mock';
import { fmt, round10 } from '../lib/format';

export function ResultsPage() {
  const { query, setQuery, go, setClinicId, sort, setSort, priceMax, setPriceMax, onlyOpen, setOnlyOpen, onlyOnline, setOnlyOnline, minRating, setMinRating, favs, toggleFav, compare, toggleCompare, resetFilters } = useApp();

  const svc = SERVICES.find(s => s.name === query) || SERVICES[0];

  const rows = CLINICS.map(c => ({
    ...c,
    price: round10(svc.base * c.priceIdx),
    savings: Math.round((1 - c.priceIdx / CLINICS.reduce((a, b) => a + b.priceIdx, 0) * CLINICS.length) * 100),
  })).sort((a, b) => sort === 'cheap' ? a.price - b.price : sort === 'rating' ? b.rating - a.rating : 0);

  const avgPrice = round10(svc.base);
  const minPrice = Math.min(...rows.map(r => r.price));

  const filtered = rows.filter(r =>
    r.price <= priceMax &&
    (!onlyOpen || r.isOpen) &&
    (!onlyOnline || r.online) &&
    r.rating >= minRating
  );

  const openClinic = (id: string) => { setClinicId(id); go('clinic'); };

  return (
    <div className="anim-up" style={{ maxWidth:'var(--max-w)', margin:'0 auto', padding:'28px 28px 60px' }}>
      {/* Search bar */}
      <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:18 }}>
        <div style={{ flex:1, display:'flex', alignItems:'center', gap:12, background:'#fff', border:'1px solid var(--border-2)', borderRadius:16, padding:'12px 18px', boxShadow:'0 4px 18px -12px rgba(22,57,43,.22)' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="var(--accent)" strokeWidth="2"/><path d="M20 20l-3.5-3.5" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round"/></svg>
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Услуга или клиника…"
            style={{ flex:1, border:'none', outline:'none', fontSize:16, fontWeight:600, color:'var(--text)', background:'transparent' }} />
          {query && <button onClick={() => setQuery('')} style={{ border:'none', background:'none', color:'var(--text-label)', fontSize:18, lineHeight:1, cursor:'pointer' }}>×</button>}
        </div>
        <button onClick={() => go('map')} style={{ display:'flex', alignItems:'center', gap:8, height:50, padding:'0 18px', borderRadius:16, border:'1px solid var(--border-2)', background:'#fff', fontSize:14, fontWeight:600, color:'var(--text-mid)' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11Z" stroke="var(--accent)" strokeWidth="1.9"/><circle cx="12" cy="10" r="2.4" stroke="var(--accent)" strokeWidth="1.9"/></svg>
          На карте
        </button>
      </div>

      {/* Savings strip */}
      <div style={{ background:'#15392b', color:'#fff', borderRadius:18, padding:'14px 22px', display:'flex', alignItems:'center', gap:18, marginBottom:24, flexWrap:'wrap' }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 2l3.1 6.3 7 1-5.1 4.9 1.2 7L12 18.1 5.8 21.2l1.2-7L2 9.3l7-1z" fill="#9fe3c4"/></svg>
        <span style={{ fontSize:15, fontWeight:600 }}>Найдено <b>{filtered.length}</b> клиник · «{svc.name}»</span>
        <span style={{ margin:'0 4px', opacity:.3 }}>|</span>
        <span style={{ fontSize:14, color:'#9fe3c4' }}>Минимальная цена: <b>{fmt(minPrice)}</b></span>
        <span style={{ margin:'0 4px', opacity:.3 }}>|</span>
        <span style={{ fontSize:14, color:'#9fe3c4' }}>Средняя по рынку: <b>{fmt(avgPrice)}</b></span>
        <div style={{ flex:1 }} />
        <span style={{ fontSize:14, color:'#9fe3c4' }}>Экономия до <b style={{ color:'#9fe3c4' }}>{fmt(avgPrice - minPrice)}</b></span>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'260px 1fr', gap:22 }}>
        {/* Filters */}
        <aside>
          <div style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:18, padding:22, position:'sticky', top:'calc(var(--header-h) + 18px)' }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
              <span style={{ fontSize:16, fontWeight:700, color:'var(--text)' }}>Фильтры</span>
              <button onClick={resetFilters} style={{ fontSize:13, fontWeight:600, color:'var(--accent)', border:'none', background:'none', cursor:'pointer' }}>Сбросить</button>
            </div>

            {/* Sort */}
            <div style={{ marginBottom:22 }}>
              <div style={{ fontSize:12, fontWeight:700, color:'var(--text-dim)', textTransform:'uppercase', letterSpacing:'.5px', marginBottom:10 }}>Сортировка</div>
              {[{ k:'cheap', l:'Сначала дешевле' }, { k:'rating', l:'По рейтингу' }].map(o => (
                <label key={o.k} style={{ display:'flex', alignItems:'center', gap:10, marginBottom:8, cursor:'pointer' }}>
                  <input type="radio" name="sort" checked={sort === o.k} onChange={() => setSort(o.k as any)} style={{ accentColor:'var(--accent)' }} />
                  <span style={{ fontSize:14.5, fontWeight:500, color:'var(--text)' }}>{o.l}</span>
                </label>
              ))}
            </div>

            {/* Price */}
            <div style={{ marginBottom:22 }}>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:12, fontWeight:700, color:'var(--text-dim)', textTransform:'uppercase', letterSpacing:'.5px', marginBottom:10 }}>
                <span>Цена</span><span style={{ color:'var(--accent)', fontSize:13 }}>до {fmt(priceMax)}</span>
              </div>
              <input type="range" min={500} max={15000} step={500} value={priceMax} onChange={e => setPriceMax(+e.target.value)}
                style={{ width:'100%', accentColor:'var(--accent)' }} />
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:12, color:'var(--text-label)', marginTop:5 }}>
                <span>500 ₸</span><span>15 000 ₸</span>
              </div>
            </div>

            {/* Rating */}
            <div style={{ marginBottom:22 }}>
              <div style={{ fontSize:12, fontWeight:700, color:'var(--text-dim)', textTransform:'uppercase', letterSpacing:'.5px', marginBottom:10 }}>Рейтинг</div>
              {[0, 3, 4, 4.5].map(r => (
                <label key={r} style={{ display:'flex', alignItems:'center', gap:10, marginBottom:8, cursor:'pointer' }}>
                  <input type="radio" name="rating" checked={minRating === r} onChange={() => setMinRating(r)} style={{ accentColor:'var(--accent)' }} />
                  <span style={{ fontSize:14.5, fontWeight:500, color:'var(--text)' }}>{r === 0 ? 'Любой' : `от ${r} ★`}</span>
                </label>
              ))}
            </div>

            {/* Toggles */}
            <div>
              <div style={{ fontSize:12, fontWeight:700, color:'var(--text-dim)', textTransform:'uppercase', letterSpacing:'.5px', marginBottom:12 }}>Дополнительно</div>
              {[{ v: onlyOpen, fn: setOnlyOpen, label:'Только открытые' }, { v: onlyOnline, fn: setOnlyOnline, label:'Онлайн-запись' }].map(t => (
                <label key={t.label} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12, cursor:'pointer' }}>
                  <span style={{ fontSize:14.5, fontWeight:500, color:'var(--text)' }}>{t.label}</span>
                  <div onClick={() => t.fn(!t.v)} style={{ width:42, height:24, borderRadius:12, background: t.v ? 'var(--accent)' : '#dde7e2', position:'relative', cursor:'pointer', transition:'background .2s' }}>
                    <div style={{ position:'absolute', top:3, left: t.v ? 21 : 3, width:18, height:18, borderRadius:9, background:'#fff', transition:'left .2s', boxShadow:'0 2px 6px rgba(0,0,0,.18)' }} />
                  </div>
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Results */}
        <div>
          {filtered.length === 0 ? (
            <div style={{ textAlign:'center', padding:'80px 0', color:'var(--text-muted)' }}>
              <div style={{ fontSize:48, marginBottom:12 }}>🔍</div>
              <div style={{ fontSize:18, fontWeight:600 }}>Ничего не найдено</div>
              <div style={{ marginTop:8 }}>Попробуйте изменить фильтры</div>
            </div>
          ) : filtered.map((c, i) => {
            const savePct = Math.round((1 - c.price / avgPrice) * 100);
            const isFav = !!favs[c.id];
            const isCmp = !!compare[c.id];
            return (
              <div key={c.id} style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:20, padding:'20px 22px', marginBottom:14, display:'flex', gap:18 }}>
                {/* Rank badge */}
                <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:6, flexShrink:0, paddingTop:2 }}>
                  <span style={{ width:32, height:32, borderRadius:10, background: i === 0 ? 'var(--accent)' : 'var(--bg-alt)', color: i === 0 ? '#fff' : 'var(--text-label)', fontSize:15, fontWeight:700, display:'flex', alignItems:'center', justifyContent:'center' }}>{i+1}</span>
                </div>

                {/* Clinic info */}
                <div style={{ flex:1 }}>
                  <div style={{ display:'flex', alignItems:'flex-start', gap:10 }}>
                    <div>
                      <button onClick={() => openClinic(c.id)} style={{ border:'none', background:'none', padding:0, fontSize:17.5, fontWeight:700, color:'var(--text)', cursor:'pointer', lineHeight:1.2, textAlign:'left' }}>
                        {c.name}
                      </button>
                      <div style={{ display:'flex', alignItems:'center', gap:8, marginTop:6 }}>
                        <span style={{ fontSize:13, color:'var(--text-label)' }}>{c.address}</span>
                        <span style={{ fontSize:12, fontWeight:600, color: c.isOpen ? '#2e7d5b' : '#c0392b', background: c.isOpen ? '#e2f3ec' : '#fdecea', padding:'2px 8px', borderRadius:6 }}>{c.isOpen ? 'Открыто' : 'Закрыто'}</span>
                        {c.online && <span style={{ fontSize:12, fontWeight:600, color:'#1a6fb5', background:'#e3eef8', padding:'2px 8px', borderRadius:6 }}>Онлайн</span>}
                      </div>
                      <div style={{ display:'flex', gap:8, marginTop:8 }}>
                        <span style={{ fontSize:13, color:'var(--text-label)' }}>★ {c.rating}</span>
                        <span style={{ fontSize:13, color:'var(--text-dim)' }}>·</span>
                        <span style={{ fontSize:13, color:'var(--text-label)' }}>{c.reviewCount} отзывов</span>
                        <span style={{ fontSize:13, color:'var(--text-dim)' }}>·</span>
                        <span style={{ fontSize:13, color:'var(--text-label)' }}>{c.dist} км</span>
                      </div>
                    </div>
                    <div style={{ flex:1 }} />
                    <div style={{ textAlign:'right', flexShrink:0 }}>
                      <div style={{ fontSize:26, fontWeight:800, color:'#15392b', letterSpacing:'-.6px' }}>{fmt(c.price)}</div>
                      {savePct > 0 && <div style={{ fontSize:13, fontWeight:600, color:'#2e7d5b', background:'#e2f3ec', padding:'2px 8px', borderRadius:7, display:'inline-block', marginTop:4 }}>−{savePct}% от средней</div>}
                      <div style={{ fontSize:12, color:'var(--text-label)', marginTop:4 }}>Обновлено {c.updated}</div>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display:'flex', flexDirection:'column', gap:8, flexShrink:0, paddingTop:2 }}>
                  <button onClick={() => openClinic(c.id)} style={{ height:38, padding:'0 16px', borderRadius:11, border:'none', background:'var(--accent)', color:'#fff', fontSize:13.5, fontWeight:700, cursor:'pointer' }}>
                    Открыть
                  </button>
                  <div style={{ display:'flex', gap:6 }}>
                    <button onClick={() => toggleFav(c.id)} title="Избранное" style={{ flex:1, height:34, borderRadius:9, border:`1px solid ${isFav ? '#f0a500' : 'var(--border-2)'}`, background: isFav ? '#fff8e6' : '#fff', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill={isFav ? '#f0a500' : 'none'}><path d="M12 20s-7-4.4-7-9.3A4 4 0 0 1 12 7a4 4 0 0 1 7 3.7C19 15.6 12 20 12 20Z" stroke={isFav ? '#f0a500' : 'var(--text-label)'} strokeWidth="1.7"/></svg>
                    </button>
                    <button onClick={() => toggleCompare(c.id)} title="Сравнить" style={{ flex:1, height:34, borderRadius:9, border:`1px solid ${isCmp ? 'var(--accent)' : 'var(--border-2)'}`, background: isCmp ? '#e6f3ec' : '#fff', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M9 4v16M15 4v16M4 9h16M4 15h16" stroke={isCmp ? 'var(--accent)' : 'var(--text-label)'} strokeWidth="1.8" strokeLinecap="round"/></svg>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
