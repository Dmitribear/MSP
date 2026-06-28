import { useState } from 'react';
import { useApp } from '../store/useAppStore';
import { SERVICES, CATEGORIES } from '../data/mock';
import { fmt, round10 } from '../lib/format';

export function CatalogPage() {
  const { go, setQuery } = useApp();
  const [search, setSearch] = useState('');
  const [activeCat, setActiveCat] = useState<string | null>(null);

  const filtered = SERVICES.filter(s =>
    (!activeCat || s.cat === activeCat) &&
    (!search || s.name.toLowerCase().includes(search.toLowerCase()))
  );

  const goSearch = (name: string) => { setQuery(name); go('results'); };

  return (
    <div className="anim-up" style={{ maxWidth:'var(--max-w)', margin:'0 auto', padding:'28px 28px 80px' }}>
      <div style={{ marginBottom:26 }}>
        <h1 style={{ fontSize:30, fontWeight:800, color:'#15392b', letterSpacing:'-.8px', margin:'0 0 6px' }}>Каталог услуг</h1>
        <p style={{ fontSize:16, color:'var(--text-muted)', margin:0 }}>Все медицинские услуги с ценами по Казахстану</p>
      </div>

      {/* Search */}
      <div style={{ display:'flex', alignItems:'center', gap:10, background:'#fff', border:'1px solid var(--border-2)', borderRadius:16, padding:'12px 18px', marginBottom:24, boxShadow:'0 4px 18px -12px rgba(22,57,43,.18)' }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="var(--accent)" strokeWidth="2"/><path d="M20 20l-3.5-3.5" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round"/></svg>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Поиск по каталогу…"
          style={{ flex:1, border:'none', outline:'none', fontSize:16, fontWeight:600, color:'var(--text)', background:'transparent' }} />
      </div>

      {/* Category filters */}
      <div style={{ display:'flex', gap:10, flexWrap:'wrap', marginBottom:28 }}>
        <button onClick={() => setActiveCat(null)} style={{ padding:'9px 16px', borderRadius:12, border:`1px solid ${!activeCat ? 'var(--accent)' : 'var(--border)'}`, background: !activeCat ? 'var(--accent)' : '#fff', color: !activeCat ? '#fff' : 'var(--text-mid)', fontSize:14, fontWeight:600, cursor:'pointer' }}>
          Все категории
        </button>
        {CATEGORIES.map(c => (
          <button key={c.name} onClick={() => setActiveCat(c.name === activeCat ? null : c.name)} style={{ padding:'9px 16px', borderRadius:12, border:`1px solid ${activeCat===c.name ? 'var(--accent)' : 'var(--border)'}`, background: activeCat===c.name ? 'var(--accent)' : '#fff', color: activeCat===c.name ? '#fff' : 'var(--text-mid)', fontSize:14, fontWeight:600, cursor:'pointer' }}>
            {c.name}
          </button>
        ))}
      </div>

      {/* Category grid (only when no filter) */}
      {!activeCat && !search && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:32 }}>
          {CATEGORIES.map(c => (
            <button key={c.name} onClick={() => setActiveCat(c.name)} style={{ textAlign:'left', background:'#fff', border:'1px solid var(--border)', borderRadius:18, padding:20, cursor:'pointer', transition:'transform .15s' }}
              onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.transform='translateY(-2px)'}
              onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.transform=''}
            >
              <span style={{ display:'block', fontSize:17, fontWeight:700, color:'#15392b', marginBottom:4 }}>{c.name}</span>
              <span style={{ display:'block', fontSize:13.5, color:'var(--text-muted)' }}>{c.count} услуг</span>
            </button>
          ))}
        </div>
      )}

      {/* Services table */}
      <div style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:22, overflow:'hidden' }}>
        <div style={{ padding:'18px 22px', borderBottom:'1px solid var(--bg-alt)', display:'flex', alignItems:'center', gap:8 }}>
          <span style={{ fontSize:16, fontWeight:700, color:'var(--text)' }}>{filtered.length} услуг</span>
          {activeCat && <span style={{ fontSize:14, color:'var(--text-label)' }}>· {activeCat}</span>}
        </div>
        <table style={{ width:'100%', borderCollapse:'collapse' }}>
          <thead>
            <tr style={{ background:'var(--bg-alt)', borderBottom:'1px solid var(--border-light)' }}>
              {['Услуга','Категория','Клиник','Цена от',''].map(h => (
                <th key={h} style={{ padding:'10px 20px', textAlign: h==='Цена от' ? 'right' : 'left', fontSize:12, fontWeight:700, color:'var(--text-dim)', textTransform:'uppercase', letterSpacing:'.5px' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((s, i) => {
              const minPrice = round10(s.base * 0.69);
              return (
                <tr key={s.name} style={{ borderBottom:'1px solid var(--bg-alt)', background: i%2===0 ? '#fff' : '#fafcfb' }}>
                  <td style={{ padding:'13px 20px', fontSize:15, fontWeight:600, color:'var(--text)' }}>{s.name}</td>
                  <td style={{ padding:'13px 20px' }}>
                    <span style={{ fontSize:12.5, fontWeight:600, color:'var(--text-mid)', background:'var(--bg-alt)', padding:'3px 9px', borderRadius:7 }}>{s.cat}</span>
                  </td>
                  <td style={{ padding:'13px 20px', fontSize:14, color:'var(--text-label)' }}>8 клиник</td>
                  <td style={{ padding:'13px 20px', textAlign:'right', fontSize:16, fontWeight:800, color:'#15392b' }}>от {fmt(minPrice)}</td>
                  <td style={{ padding:'13px 14px' }}>
                    <button onClick={() => goSearch(s.name)} style={{ padding:'8px 16px', borderRadius:10, border:'none', background:'var(--accent)', color:'#fff', fontSize:13, fontWeight:700, cursor:'pointer', whiteSpace:'nowrap' }}>
                      Сравнить →
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div style={{ textAlign:'center', padding:'50px 0', color:'var(--text-muted)' }}>
            Ничего не найдено — попробуйте другой запрос
          </div>
        )}
      </div>
    </div>
  );
}
