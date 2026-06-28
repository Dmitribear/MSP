import { useApp } from '../store/useAppStore';
import { CLINICS, SERVICES } from '../data/mock';
import { fmt, round10, termLabel } from '../lib/format';

export function ComparePage() {
  const { query, compare, toggleCompare, go, setClinicId } = useApp();

  const svc = SERVICES.find(s => s.name === query) || SERVICES[0];
  const selected = CLINICS.filter(c => compare[c.id]).map(c => ({
    ...c, price: round10(svc.base * c.priceIdx),
  }));

  const avg = selected.length ? round10(selected.reduce((s, c) => s + c.price, 0) / selected.length) : 0;
  const minPrice = selected.length ? Math.min(...selected.map(c => c.price)) : 0;

  if (selected.length === 0) {
    return (
      <div className="anim-up" style={{ maxWidth:800, margin:'80px auto', textAlign:'center', padding:'0 28px' }}>
        <div style={{ fontSize:64, marginBottom:20 }}>⚖️</div>
        <h2 style={{ fontSize:26, fontWeight:800, color:'#15392b', marginBottom:10 }}>Нет клиник для сравнения</h2>
        <p style={{ fontSize:16, color:'var(--text-muted)', marginBottom:24 }}>Добавьте клиники из результатов поиска, нажав на иконку сравнения.</p>
        <button onClick={() => go('results')} style={{ padding:'14px 32px', borderRadius:14, border:'none', background:'var(--accent)', color:'#fff', fontSize:16, fontWeight:700, cursor:'pointer' }}>
          К результатам
        </button>
      </div>
    );
  }

  const rows = [
    { label: 'Цена',          render: (c: typeof selected[0]) => <span style={{ fontSize:18, fontWeight:800, color: c.price === minPrice ? 'var(--accent)' : '#15392b' }}>{fmt(c.price)}</span> },
    { label: 'Экономия',      render: (c: typeof selected[0]) => { const s = Math.round((1-c.price/avg)*100); return <span style={{ fontWeight:600, color: s>0 ? 'var(--accent)' : 'var(--text-label)' }}>{s>0 ? `−${s}%` : '—'}</span>; } },
    { label: 'Рейтинг',       render: (c: typeof selected[0]) => <span>★ {c.rating}</span> },
    { label: 'Отзывов',       render: (c: typeof selected[0]) => <span>{c.reviewCount}</span> },
    { label: 'Расстояние',    render: (c: typeof selected[0]) => <span>{c.dist} км</span> },
    { label: 'График',        render: () => <span>08:00–20:00</span> },
    { label: 'Срок',          render: () => <span>{termLabel(svc.term)}</span> },
    { label: 'Онлайн-запись', render: (c: typeof selected[0]) => <span style={{ color: c.online ? 'var(--accent)' : 'var(--text-label)' }}>{c.online ? '✓ Да' : '—'}</span> },
    { label: 'Источник',      render: (c: typeof selected[0]) => <span style={{ fontSize:12, color:'var(--text-label)' }}>{c.source}</span> },
    { label: 'Обновлено',     render: (c: typeof selected[0]) => <span style={{ fontSize:12, color:'var(--text-label)' }}>{c.updated}</span> },
  ];

  return (
    <div className="anim-up" style={{ maxWidth:'var(--max-w)', margin:'0 auto', padding:'28px 28px 80px' }}>
      <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', marginBottom:22 }}>
        <div>
          <h1 style={{ fontSize:28, fontWeight:800, color:'#15392b', letterSpacing:'-.7px', margin:'0 0 5px' }}>Сравнение клиник</h1>
          <p style={{ fontSize:15, color:'var(--text-muted)', margin:0 }}>«{svc.name}» · {selected.length} клиник</p>
        </div>
        <button onClick={() => go('results')} style={{ display:'flex', alignItems:'center', gap:7, padding:'10px 18px', borderRadius:12, border:'1px solid var(--border-2)', background:'#fff', fontSize:14, fontWeight:600, color:'var(--text-mid)', cursor:'pointer' }}>
          ← К поиску
        </button>
      </div>

      <div style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:22, overflow:'hidden' }}>
        <table style={{ width:'100%', borderCollapse:'collapse' }}>
          <thead>
            <tr style={{ borderBottom:'2px solid var(--bg-alt)' }}>
              <th style={{ width:160, padding:'18px 20px', textAlign:'left', fontSize:13, fontWeight:700, color:'var(--text-dim)', textTransform:'uppercase', letterSpacing:'.4px', background:'var(--bg-alt)' }}>Параметр</th>
              {selected.map(c => (
                <th key={c.id} style={{ padding:'18px 16px', textAlign:'center', background:'#fff', minWidth:200 }}>
                  <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:6 }}>
                    <span style={{ fontSize:15, fontWeight:700, color:'var(--text)' }}>{c.name}</span>
                    <span style={{ fontSize:12.5, color:'var(--text-label)' }}>{c.address}</span>
                    <div style={{ display:'flex', gap:6 }}>
                      <button onClick={() => { setClinicId(c.id); go('clinic'); }} style={{ fontSize:12, fontWeight:600, color:'var(--accent)', border:'1px solid var(--border)', borderRadius:7, padding:'3px 9px', background:'#fff', cursor:'pointer' }}>
                        Открыть
                      </button>
                      <button onClick={() => toggleCompare(c.id)} style={{ fontSize:12, fontWeight:600, color:'var(--text-label)', border:'1px solid var(--border)', borderRadius:7, padding:'3px 9px', background:'#fff', cursor:'pointer' }}>
                        ✕
                      </button>
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, ri) => (
              <tr key={row.label} style={{ background: ri % 2 === 0 ? '#fff' : 'var(--bg-alt)', borderBottom:'1px solid var(--bg-alt)' }}>
                <td style={{ padding:'14px 20px', fontSize:13.5, fontWeight:600, color:'var(--text-mid)', background: ri%2===0 ? 'var(--bg-alt)' : '#f7faf8' }}>{row.label}</td>
                {selected.map(c => (
                  <td key={c.id} style={{ padding:'14px 16px', textAlign:'center', fontSize:14.5 }}>
                    {row.render(c)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Bottom CTA */}
      <div style={{ marginTop:20, background:'linear-gradient(135deg,#15392b,#2e7d5b)', borderRadius:20, padding:'22px 28px', color:'#fff', display:'flex', alignItems:'center', gap:16 }}>
        <div>
          <div style={{ fontSize:17, fontWeight:700, marginBottom:4 }}>Лучшая цена: {fmt(minPrice)}</div>
          <div style={{ fontSize:14, color:'#9fe3c4' }}>Экономия {fmt(avg - minPrice)} от среднего · {selected.find(c => c.price === minPrice)?.name}</div>
        </div>
        <div style={{ flex:1 }} />
        <button onClick={() => { const best = selected.find(c => c.price === minPrice); if (best) { setClinicId(best.id); go('clinic'); } }} style={{ padding:'12px 24px', borderRadius:13, border:'none', background:'rgba(255,255,255,.18)', color:'#fff', fontSize:15, fontWeight:700, cursor:'pointer' }}>
          Открыть выгодную
        </button>
      </div>
    </div>
  );
}
