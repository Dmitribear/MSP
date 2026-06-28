import { useApp } from '../store/useAppStore';
import { CLINICS, SERVICES, REVIEWS } from '../data/mock';
import { fmt, round10, termLabel } from '../lib/format';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// Mock history data
const genHistory = (base: number) =>
  ['Янв','Фев','Мар','Апр','Май','Июн'].map((m, i) => ({
    month: m, price: round10(base * (0.92 + Math.sin(i * 0.7) * 0.08)),
  }));

export function ClinicPage() {
  const { clinicId, activeSvc, setActiveSvc, go, favs, toggleFav, compare, toggleCompare } = useApp();

  const clinic = CLINICS.find(c => c.id === clinicId) || CLINICS[0];
  const services = SERVICES.map(s => ({ ...s, price: round10(s.base * clinic.priceIdx) }));
  const active = services[activeSvc] || services[0];
  const histData = genHistory(active.price);
  const isFav = !!favs[clinic.id];
  const isCmp = !!compare[clinic.id];

  return (
    <div className="anim-up" style={{ maxWidth:'var(--max-w)', margin:'0 auto', padding:'28px 28px 80px' }}>
      {/* Breadcrumb */}
      <div style={{ display:'flex', alignItems:'center', gap:6, fontSize:13.5, color:'var(--text-label)', marginBottom:20 }}>
        <button onClick={() => go('home')} style={{ border:'none', background:'none', color:'var(--accent)', fontWeight:600, cursor:'pointer', padding:0 }}>Главная</button>
        <span>/</span>
        <button onClick={() => go('results')} style={{ border:'none', background:'none', color:'var(--accent)', fontWeight:600, cursor:'pointer', padding:0 }}>Результаты</button>
        <span>/</span>
        <span>{clinic.name}</span>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 320px', gap:24, alignItems:'start' }}>
        <div>
          {/* Clinic header */}
          <div style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:22, padding:'26px 28px', marginBottom:18 }}>
            <div style={{ display:'flex', gap:20, alignItems:'flex-start' }}>
              <div style={{ width:72, height:72, borderRadius:18, background:'var(--accent)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, boxShadow:'0 8px 22px rgba(46,125,91,.28)' }}>
                <svg width="38" height="38" viewBox="0 0 24 24" fill="none"><polyline points="3,13 8,13 11,6 14,18 17,13 21,13" stroke="#fff" strokeWidth="2"/></svg>
              </div>
              <div style={{ flex:1 }}>
                <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:8 }}>
                  <h1 style={{ fontSize:24, fontWeight:800, color:'#15392b', margin:0, letterSpacing:'-.5px' }}>{clinic.name}</h1>
                  <span style={{ fontSize:13, fontWeight:600, color: clinic.isOpen ? '#2e7d5b' : '#c0392b', background: clinic.isOpen ? '#e2f3ec' : '#fdecea', padding:'3px 10px', borderRadius:8 }}>{clinic.isOpen ? 'Открыто' : 'Закрыто'}</span>
                  {clinic.online && <span style={{ fontSize:13, fontWeight:600, color:'#1a6fb5', background:'#e3eef8', padding:'3px 10px', borderRadius:8 }}>Онлайн-запись</span>}
                </div>
                <div style={{ fontSize:14, color:'var(--text-label)', marginBottom:10 }}>{clinic.address} · {clinic.dist} км от центра</div>
                <div style={{ display:'flex', gap:22 }}>
                  <span><b style={{ fontSize:17, fontWeight:800, color:'#15392b' }}>{clinic.rating}</b><span style={{ fontSize:13, color:'var(--text-label)' }}> ★ · {clinic.reviewCount} отзывов</span></span>
                  <span style={{ fontSize:14, color:'var(--text-label)' }}>Работает с 08:00 до 20:00</span>
                </div>
              </div>
              <div style={{ display:'flex', gap:8 }}>
                <button onClick={() => toggleFav(clinic.id)} style={{ width:40, height:40, borderRadius:11, border:`1px solid ${isFav ? '#f0a500' : 'var(--border-2)'}`, background: isFav ? '#fff8e6' : '#fff', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
                  <svg width="17" height="17" viewBox="0 0 24 24" fill={isFav ? '#f0a500' : 'none'}><path d="M12 20s-7-4.4-7-9.3A4 4 0 0 1 12 7a4 4 0 0 1 7 3.7C19 15.6 12 20 12 20Z" stroke={isFav ? '#f0a500' : 'var(--text-label)'} strokeWidth="1.7"/></svg>
                </button>
                <button onClick={() => toggleCompare(clinic.id)} style={{ width:40, height:40, borderRadius:11, border:`1px solid ${isCmp ? 'var(--accent)' : 'var(--border-2)'}`, background: isCmp ? '#e6f3ec' : '#fff', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M9 4v16M15 4v16M4 9h16M4 15h16" stroke={isCmp ? 'var(--accent)' : 'var(--text-label)'} strokeWidth="1.8" strokeLinecap="round"/></svg>
                </button>
              </div>
            </div>
          </div>

          {/* Services table */}
          <div style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:22, overflow:'hidden', marginBottom:18 }}>
            <div style={{ padding:'20px 24px 0', borderBottom:'1px solid var(--bg-alt)' }}>
              <h2 style={{ fontSize:19, fontWeight:800, color:'#15392b', margin:'0 0 14px', letterSpacing:'-.4px' }}>Прайс-лист</h2>
            </div>
            <table style={{ width:'100%', borderCollapse:'collapse' }}>
              <thead>
                <tr style={{ background:'var(--bg-alt)' }}>
                  {['Услуга','Категория','Срок','Цена'].map(h => (
                    <th key={h} style={{ padding:'11px 20px', textAlign: h==='Цена' ? 'right' : 'left', fontSize:12, fontWeight:700, color:'var(--text-dim)', textTransform:'uppercase', letterSpacing:'.5px' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {services.map((s, i) => (
                  <tr key={s.name} onClick={() => setActiveSvc(i)} style={{ cursor:'pointer', background: i === activeSvc ? '#f0f7f3' : '#fff', borderBottom:'1px solid var(--bg-alt)', transition:'background .1s' }}>
                    <td style={{ padding:'13px 20px', fontSize:15, fontWeight: i===activeSvc ? 700 : 500, color:'var(--text)' }}>{s.name}</td>
                    <td style={{ padding:'13px 20px', fontSize:13.5, color:'var(--text-label)' }}>{s.cat}</td>
                    <td style={{ padding:'13px 20px', fontSize:13.5, color:'var(--text-label)' }}>{termLabel(s.term)}</td>
                    <td style={{ padding:'13px 20px', textAlign:'right', fontSize:16, fontWeight:700, color:'#15392b' }}>{fmt(s.price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Price history chart */}
          <div style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:22, padding:'22px 24px', marginBottom:18 }}>
            <h2 style={{ fontSize:19, fontWeight:800, color:'#15392b', margin:'0 0 4px', letterSpacing:'-.4px' }}>История цены</h2>
            <p style={{ fontSize:14, color:'var(--text-muted)', margin:'0 0 20px' }}>{active.name}</p>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={histData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e6ece9" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#677d72' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#677d72' }} axisLine={false} tickLine={false} tickFormatter={v => fmt(v)} width={80} />
                <Tooltip formatter={(v: number) => [fmt(v), 'Цена']} />
                <Line type="monotone" dataKey="price" stroke="#2e7d5b" strokeWidth={2.2} dot={{ r: 4, fill: '#2e7d5b' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Reviews */}
          <div style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:22, padding:'22px 24px' }}>
            <h2 style={{ fontSize:19, fontWeight:800, color:'#15392b', margin:'0 0 18px', letterSpacing:'-.4px' }}>Отзывы</h2>
            {REVIEWS.map(r => (
              <div key={r.author} style={{ paddingBottom:18, marginBottom:18, borderBottom:'1px solid var(--bg-alt)' }}>
                <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:8 }}>
                  <div style={{ width:38, height:38, borderRadius:11, background:'var(--accent-dim)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:15, fontWeight:700, color:'var(--accent)' }}>{r.author[0]}</div>
                  <div>
                    <div style={{ fontSize:15, fontWeight:700, color:'var(--text)' }}>{r.author}</div>
                    <div style={{ fontSize:12.5, color:'var(--text-label)' }}>{'★'.repeat(r.stars)}{'☆'.repeat(5-r.stars)} · {r.date}</div>
                  </div>
                </div>
                <p style={{ fontSize:14.5, lineHeight:1.55, color:'var(--text-mid)', margin:0 }}>{r.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Sticky sidebar */}
        <div style={{ position:'sticky', top:'calc(var(--header-h) + 20px)' }}>
          <div style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:22, padding:24, boxShadow:'0 12px 36px -20px rgba(22,57,43,.24)' }}>
            <div style={{ fontSize:13, color:'var(--text-label)', marginBottom:4 }}>Цена на «{active.name}»</div>
            <div style={{ fontSize:32, fontWeight:900, color:'#15392b', letterSpacing:'-.8px', marginBottom:6 }}>{fmt(active.price)}</div>
            <div style={{ fontSize:13, color:'var(--text-muted)', marginBottom:20 }}>Обновлено {clinic.updated}</div>
            <button style={{ width:'100%', padding:'14px 0', borderRadius:14, border:'none', background:'var(--accent)', color:'#fff', fontSize:16, fontWeight:700, cursor:'pointer', boxShadow:'0 8px 22px rgba(46,125,91,.4)', marginBottom:10 }}>
              Записаться онлайн
            </button>
            <button style={{ width:'100%', padding:'12px 0', borderRadius:14, border:'1px solid var(--border-2)', background:'#fff', color:'var(--text-mid)', fontSize:15, fontWeight:600, cursor:'pointer', marginBottom:18 }}>
              Позвонить
            </button>
            <div style={{ borderTop:'1px solid var(--bg-alt)', paddingTop:16 }}>
              {[
                { label:'Срок результата', value: termLabel(active.term) },
                { label:'Онлайн-запись',   value: clinic.online ? 'Да' : 'Нет' },
                { label:'График',          value: '08:00–20:00' },
                { label:'Рейтинг',         value: `${clinic.rating} ★` },
              ].map(row => (
                <div key={row.label} style={{ display:'flex', justifyContent:'space-between', marginBottom:10 }}>
                  <span style={{ fontSize:13.5, color:'var(--text-label)' }}>{row.label}</span>
                  <span style={{ fontSize:13.5, fontWeight:600, color:'var(--text)' }}>{row.value}</span>
                </div>
              ))}
            </div>
            <button onClick={() => go('compare')} style={{ width:'100%', marginTop:6, padding:'11px 0', borderRadius:12, border:'1px solid var(--border-2)', background:'var(--bg-alt)', color:'var(--accent)', fontSize:14, fontWeight:600, cursor:'pointer' }}>
              Добавить в сравнение
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
