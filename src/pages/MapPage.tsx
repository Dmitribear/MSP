import { useApp } from '../store/useAppStore';
import { CLINICS, SERVICES } from '../data/mock';
import { fmt, round10 } from '../lib/format';

export function MapPage() {
  const { clinicId, setClinicId, go, query, favs, toggleFav } = useApp();

  const svc = SERVICES.find(s => s.name === query) || SERVICES[0];
  const rows = CLINICS.map(c => ({ ...c, price: round10(svc.base * c.priceIdx) }));
  const selected = rows.find(c => c.id === clinicId) || rows[0];

  // Simulated map pins (distributed positions for mock)
  const pins: Record<string, { x: number; y: number }> = {
    olymp:      { x: 48,  y: 38 },
    invitro:    { x: 61,  y: 52 },
    gippokrat:  { x: 36,  y: 61 },
    city:       { x: 71,  y: 33 },
    nurmed:     { x: 55,  y: 72 },
    eurolab:    { x: 29,  y: 47 },
    semed:      { x: 66,  y: 63 },
    medexpress: { x: 42,  y: 26 },
  };

  return (
    <div className="anim-up" style={{ display:'flex', height:'calc(100vh - var(--header-h))', overflow:'hidden' }}>
      {/* Clinic list */}
      <aside style={{ width:420, flexShrink:0, background:'#fff', borderRight:'1px solid var(--border)', display:'flex', flexDirection:'column', overflow:'hidden' }}>
        <div style={{ padding:'16px 18px 12px', borderBottom:'1px solid var(--border)' }}>
          <div style={{ fontSize:15, fontWeight:700, color:'var(--text)', marginBottom:10 }}>
            {rows.length} клиник · «{svc.name}»
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:8, background:'var(--bg-alt)', borderRadius:12, padding:'10px 14px' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="var(--accent)" strokeWidth="2"/><path d="M20 20l-3.5-3.5" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round"/></svg>
            <span style={{ fontSize:14, color:'var(--text-muted)' }}>{query}</span>
          </div>
        </div>
        <div style={{ flex:1, overflowY:'auto' }}>
          {rows.map((c, i) => {
            const isSelected = c.id === clinicId;
            const isFav = !!favs[c.id];
            return (
              <div key={c.id} onClick={() => setClinicId(c.id)} style={{ padding:'14px 18px', borderBottom:'1px solid var(--bg-alt)', cursor:'pointer', background: isSelected ? '#f0f7f3' : '#fff', borderLeft: isSelected ? '3px solid var(--accent)' : '3px solid transparent' }}>
                <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:10 }}>
                  <div style={{ flex:1 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:4 }}>
                      <span style={{ width:22, height:22, borderRadius:6, background: i===0 ? 'var(--accent)' : 'var(--bg-alt)', color: i===0 ? '#fff' : 'var(--text-dim)', fontSize:11, fontWeight:700, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>{i+1}</span>
                      <span style={{ fontSize:15, fontWeight:700, color:'var(--text)' }}>{c.name}</span>
                    </div>
                    <div style={{ fontSize:12.5, color:'var(--text-label)', marginLeft:30 }}>{c.address}</div>
                    <div style={{ display:'flex', gap:8, marginTop:5, marginLeft:30 }}>
                      <span style={{ fontSize:12, color:'var(--text-label)' }}>★ {c.rating}</span>
                      <span style={{ fontSize:12, color:'var(--text-dim)' }}>·</span>
                      <span style={{ fontSize:12, color:'var(--text-label)' }}>{c.dist} км</span>
                      {c.isOpen && <span style={{ fontSize:11, fontWeight:600, color:'#2e7d5b', background:'#e2f3ec', padding:'1px 6px', borderRadius:5 }}>Открыто</span>}
                    </div>
                  </div>
                  <div style={{ textAlign:'right', flexShrink:0 }}>
                    <div style={{ fontSize:17, fontWeight:800, color:'#15392b' }}>{fmt(c.price)}</div>
                    <button onClick={e => { e.stopPropagation(); toggleFav(c.id); }} style={{ marginTop:4, border:'none', background:'none', cursor:'pointer', fontSize:16, color: isFav ? '#f0a500' : 'var(--text-dim)' }}>
                      {isFav ? '♥' : '♡'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </aside>

      {/* Mock map */}
      <div style={{ flex:1, position:'relative', background:'#e8f0ec', overflow:'hidden' }}>
        {/* Grid lines to simulate map */}
        <svg style={{ position:'absolute', inset:0, width:'100%', height:'100%' }} preserveAspectRatio="none">
          <defs>
            <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#d8e8dc" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
          {/* Simulate roads */}
          <line x1="0" y1="40%" x2="100%" y2="40%" stroke="#c8ddd0" strokeWidth="4"/>
          <line x1="0" y1="70%" x2="100%" y2="70%" stroke="#c8ddd0" strokeWidth="3"/>
          <line x1="30%" y1="0" x2="30%" y2="100%" stroke="#c8ddd0" strokeWidth="4"/>
          <line x1="65%" y1="0" x2="65%" y2="100%" stroke="#c8ddd0" strokeWidth="3"/>
          <line x1="50%" y1="0" x2="50%" y2="100%" stroke="#d8e8dc" strokeWidth="2"/>
        </svg>

        {/* Pins */}
        {rows.map(c => {
          const p = pins[c.id] || { x:50, y:50 };
          const isSelected = c.id === clinicId;
          return (
            <div key={c.id} onClick={() => setClinicId(c.id)} style={{ position:'absolute', left:`${p.x}%`, top:`${p.y}%`, transform:'translate(-50%,-100%)', cursor:'pointer', zIndex: isSelected ? 10 : 5 }}>
              <div style={{ background: isSelected ? 'var(--accent)' : '#fff', border:`2px solid ${isSelected ? 'var(--accent)' : '#b8d4c4'}`, borderRadius:12, padding:'6px 11px', whiteSpace:'nowrap', fontSize:13, fontWeight:700, color: isSelected ? '#fff' : '#15392b', boxShadow: isSelected ? '0 6px 18px rgba(46,125,91,.42)' : '0 3px 10px rgba(0,0,0,.18)', transition:'all .2s' }}>
                {fmt(c.price)}
              </div>
              <div style={{ width:2, height:8, background: isSelected ? 'var(--accent)' : '#b8d4c4', margin:'0 auto' }} />
              <div style={{ width:6, height:6, borderRadius:'50%', background: isSelected ? 'var(--accent)' : '#b8d4c4', margin:'0 auto' }} />
            </div>
          );
        })}

        {/* Selected clinic popup */}
        {selected && (
          <div className="anim-up" style={{ position:'absolute', bottom:24, left:'50%', transform:'translateX(-50%)', background:'#fff', border:'1px solid var(--border)', borderRadius:22, padding:22, minWidth:380, boxShadow:'0 20px 50px -20px rgba(22,57,43,.38)' }}>
            <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:12 }}>
              <div>
                <div style={{ fontSize:17, fontWeight:700, color:'var(--text)', marginBottom:5 }}>{selected.name}</div>
                <div style={{ fontSize:13, color:'var(--text-label)', marginBottom:8 }}>{selected.address}</div>
                <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                  <span style={{ fontSize:12, fontWeight:600, color: selected.isOpen ? '#2e7d5b' : '#c0392b', background: selected.isOpen ? '#e2f3ec' : '#fdecea', padding:'3px 8px', borderRadius:6 }}>{selected.isOpen ? 'Открыто' : 'Закрыто'}</span>
                  <span style={{ fontSize:12, color:'var(--text-label)', padding:'3px 8px' }}>★ {selected.rating}</span>
                  <span style={{ fontSize:12, color:'var(--text-label)', padding:'3px 8px' }}>{selected.dist} км</span>
                </div>
              </div>
              <div style={{ textAlign:'right', flexShrink:0 }}>
                <div style={{ fontSize:24, fontWeight:800, color:'#15392b', letterSpacing:'-.5px' }}>{fmt(selected.price)}</div>
                <button onClick={() => go('clinic')} style={{ marginTop:8, padding:'8px 18px', borderRadius:11, border:'none', background:'var(--accent)', color:'#fff', fontSize:13.5, fontWeight:700, cursor:'pointer', display:'block', width:'100%' }}>
                  Открыть страницу
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
