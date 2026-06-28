import { useState } from 'react';
import { useApp } from '../store/useAppStore';
import { SERVICES, CATEGORIES, ARTICLES, HERO_CHIPS } from '../data/mock';
import { fmt, round10 } from '../lib/format';
import { Footer } from '../components/Footer';

const TABS = ['Анализы', 'Приёмы врачей', 'Диагностика', 'Процедуры'];
const TAB_CAT: Record<string, string> = {
  'Анализы': 'Лаборатория',
  'Приёмы врачей': 'Приёмы врачей',
  'Диагностика': 'Диагностика',
  'Процедуры': 'Процедуры',
};
const CITIES = ['Алматы', 'Астана', 'Шымкент', 'Караганда', 'Актобе', 'Тараз', 'Павлодар', 'Усть-Каменогорск'];
const CATS   = ['Все категории', 'Лаборатория', 'Терапевт', 'Диагностика', 'Процедуры', 'Стоматология'];
const MAX_PRICE = 50000;

export function HomePage() {
  const { go, setQuery, query, dropdown, setDropdown, priceMax, setPriceMax } = useApp();

  const [activeTab, setActiveTab]   = useState('Анализы');
  const [city, setCity]             = useState('Караганда');
  const [category, setCategory]     = useState('Лаборатория');
  const [openPanel, setOpenPanel]   = useState<'query'|'city'|'cat'|'price'|null>(null);
  const [priceInput, setPriceInput] = useState(String(priceMax));

  const popular = SERVICES.slice(0, 8).map(s => ({
    ...s,
    from: fmt(round10(s.base * 0.69)),
    count: 8,
  }));

  const closeAll = () => setOpenPanel(null);

  const goSearch = (q?: string) => {
    if (q) setQuery(q);
    go('results');
    setDropdown(false);
    closeAll();
  };

  const applyPrice = () => {
    const n = parseInt(priceInput.replace(/\D/g, ''), 10);
    if (!isNaN(n) && n > 0) setPriceMax(Math.min(n, MAX_PRICE));
    closeAll();
  };

  const fieldStyle = (active: boolean): React.CSSProperties => ({
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    padding: '8px 16px',
    borderRadius: 13,
    cursor: 'pointer',
    background: active ? '#f0f8f3' : 'transparent',
    transition: 'background .15s',
  });

  return (
    <div className="anim-up">
      {/* ── HERO ─────────────────────────────────────────────── */}
      <section style={{ position:'relative', background:'linear-gradient(180deg,#ffffff 0%,#f1f7f3 100%)', borderBottom:'1px solid var(--border)' }}>
        <div style={{ position:'absolute', top:-120, right:-80, width:520, height:520, borderRadius:'50%', background:'radial-gradient(circle,#e2f0e8 0%,rgba(226,240,232,0) 70%)' }} />
        <div style={{ position:'absolute', bottom:-160, left:-100, width:480, height:480, borderRadius:'50%', background:'radial-gradient(circle,#eaf3ee 0%,rgba(234,243,238,0) 70%)' }} />

        <div style={{ position:'relative', maxWidth:1080, margin:'0 auto', padding:'78px 28px 30px', textAlign:'center' }}>
          

          <h1 style={{ fontSize:54, lineHeight:1.04, fontWeight:800, letterSpacing:'-1.8px', margin:'0 0 18px', color:'#15392b' }}>
            Сравните цены на медицину<br/>и выберите самую выгодную
          </h1>
          <p style={{ fontSize:19, lineHeight:1.5, color:'var(--text-muted)', maxWidth:620, margin:'0 auto 38px' }}>
            Анализы, приёмы врачей, УЗИ и процедуры — все клиники Казахстана в одном месте. Находите лучшую цену за несколько секунд.
          </p>

          {/* Search panel */}
          <div style={{ position:'relative', maxWidth:980, margin:'0 auto', textAlign:'left' }}>
            {/* Tabs */}
            <div style={{ display:'inline-flex', gap:4, padding:5, background:'#eef4f0', borderRadius:16, marginBottom:14 }}>
              {TABS.map(t => (
                <button key={t} onClick={() => { setActiveTab(t); setCategory(TAB_CAT[t]); setOpenPanel(null); }} style={{ padding:'9px 18px', borderRadius:12, border:'none', outline:'none', background: t===activeTab ? '#fff' : 'transparent', fontSize:14.5, fontWeight:600, color: t===activeTab ? '#15402f' : 'var(--text-muted)', boxShadow: t===activeTab ? '0 2px 8px -2px rgba(22,57,43,.2)' : 'none', cursor:'pointer', transition:'all .15s' }}>
                  {t}
                </button>
              ))}
            </div>

            {/* Overlay to close panels */}
            {openPanel && <div onClick={closeAll} style={{ position:'fixed', inset:0, zIndex:40 }} />}

            {/* Big search box */}
            <div style={{ display:'flex', alignItems:'stretch', gap:10, background:'#fff', border:'1px solid var(--border-2)', borderRadius:20, padding:10, boxShadow:'0 18px 50px -22px rgba(22,57,43,.28)', position:'relative', zIndex:41 }}>

              {/* Что ищете */}
              <div onClick={() => setOpenPanel(openPanel==='query' ? null : 'query')} style={{ ...fieldStyle(openPanel==='query'), flex: 1.7 }}>
                <span style={{ fontSize:11, fontWeight:600, color:'var(--text-dim)', textTransform:'uppercase', letterSpacing:'.4px' }}>Что ищете?</span>
                <span style={{ fontSize:16, fontWeight:600, color:'var(--text)', marginTop:2 }}>{query}</span>
              </div>

              <div style={{ width:1, background:'var(--bg-alt)', margin:'8px 0' }} />

              {/* Город */}
              <div onClick={() => setOpenPanel(openPanel==='city' ? null : 'city')} style={fieldStyle(openPanel==='city')}>
                <span style={{ fontSize:11, fontWeight:600, color:'var(--text-dim)', textTransform:'uppercase', letterSpacing:'.4px' }}>Город</span>
                <span style={{ fontSize:16, fontWeight:600, color:'var(--text)', marginTop:2 }}>{city}</span>
              </div>

              <div style={{ width:1, background:'var(--bg-alt)', margin:'8px 0' }} />

              {/* Категория */}
              <div onClick={() => setOpenPanel(openPanel==='cat' ? null : 'cat')} style={fieldStyle(openPanel==='cat')}>
                <span style={{ fontSize:11, fontWeight:600, color:'var(--text-dim)', textTransform:'uppercase', letterSpacing:'.4px' }}>Категория</span>
                <span style={{ fontSize:16, fontWeight:600, color:'var(--text)', marginTop:2 }}>{category}</span>
              </div>

              <div style={{ width:1, background:'var(--bg-alt)', margin:'8px 0' }} />

              {/* Цена */}
              <div onClick={() => { setOpenPanel(openPanel==='price' ? null : 'price'); setPriceInput(String(priceMax)); }} style={fieldStyle(openPanel==='price')}>
                <span style={{ fontSize:11, fontWeight:600, color:'var(--text-dim)', textTransform:'uppercase', letterSpacing:'.4px' }}>Цена, ₸</span>
                <span style={{ fontSize:16, fontWeight:600, color:'var(--text)', marginTop:2 }}>до {fmt(priceMax)}</span>
              </div>

              <button onClick={() => goSearch()} style={{ display:'flex', alignItems:'center', gap:9, padding:'0 30px', borderRadius:14, border:'none', background:'var(--accent)', color:'#fff', fontSize:16, fontWeight:700, boxShadow:'0 10px 24px -8px rgba(46,125,91,.6)', cursor:'pointer', whiteSpace:'nowrap' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="#fff" strokeWidth="2.1"/><path d="M20 20l-3.5-3.5" stroke="#fff" strokeWidth="2.1" strokeLinecap="round"/></svg>
                Найти предложения
              </button>
            </div>

            {/* Dropdown: Что ищете */}
            {openPanel==='query' && (
              <div className="anim-up" style={{ position:'absolute', zIndex:42, top:'calc(100% + 8px)', left:0, width:560, background:'#fff', border:'1px solid var(--border)', borderRadius:20, boxShadow:'var(--shadow-xl)', padding:14 }}>
                <div style={{ display:'flex', gap:8, padding:'4px 4px 14px' }}>
                  {[{ label:'Рядом со мной', icon:'◎', bg:'#e8f1ec', fg:'var(--accent)', screen:'map' as const },
                    { label:'Дешевле всего', icon:'₸', bg:'#fff1dd', fg:'#c4923d', screen:'results' as const },
                    { label:'Весь каталог',  icon:'≣', bg:'var(--bg-alt)', fg:'var(--text-mid)', screen:'catalog' as const }
                  ].map(q => (
                    <button key={q.label} onClick={() => { go(q.screen); closeAll(); }} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:8, padding:'14px 8px', borderRadius:14, border:'1px solid var(--border-light)', background:'var(--surface-2)', cursor:'pointer' }}>
                      <span style={{ width:38, height:38, borderRadius:11, background:q.bg, display:'flex', alignItems:'center', justifyContent:'center', color:q.fg, fontSize:18, fontWeight:700 }}>{q.icon}</span>
                      <span style={{ fontSize:13, fontWeight:600, color:'var(--text-mid)', textAlign:'center', lineHeight:1.2 }}>{q.label}</span>
                    </button>
                  ))}
                </div>
                <div style={{ fontSize:12, fontWeight:700, color:'var(--text-dim)', textTransform:'uppercase', letterSpacing:'.5px', padding:'8px 10px 6px' }}>Популярные услуги</div>
                {SERVICES.filter(s => s.cat === TAB_CAT[activeTab]).slice(0,5).map(s => (
                  <button key={s.name} onClick={() => goSearch(s.name)} style={{ width:'100%', display:'flex', alignItems:'center', gap:13, padding:'11px 10px', borderRadius:12, border:'none', background:'none', textAlign:'left', cursor:'pointer' }}>
                    <span style={{ width:38, height:38, borderRadius:11, background:'var(--bg-alt)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="var(--accent)" strokeWidth="1.9"/><path d="M20 20l-3.5-3.5" stroke="var(--accent)" strokeWidth="1.9" strokeLinecap="round"/></svg>
                    </span>
                    <span style={{ flex:1 }}>
                      <span style={{ display:'block', fontSize:15, fontWeight:600, color:'var(--text)' }}>{s.name}</span>
                      <span style={{ display:'block', fontSize:13, color:'var(--text-label)' }}>{s.cat}</span>
                    </span>
                    <span style={{ fontSize:14, fontWeight:600, color:'var(--accent)', whiteSpace:'nowrap' }}>от {fmt(round10(s.base*0.69))}</span>
                  </button>
                ))}
              </div>
            )}

            {/* Dropdown: Город */}
            {openPanel==='city' && (
              <div className="anim-up" style={{ position:'absolute', zIndex:42, top:'calc(100% + 8px)', left:200, width:240, background:'#fff', border:'1px solid var(--border)', borderRadius:16, boxShadow:'var(--shadow-xl)', padding:8 }}>
                {CITIES.map(c => (
                  <button key={c} onClick={() => { setCity(c); closeAll(); }} style={{ width:'100%', textAlign:'left', padding:'11px 14px', borderRadius:10, border:'none', background: c===city ? '#f0f8f3' : 'none', fontSize:15, fontWeight: c===city ? 700 : 500, color: c===city ? 'var(--accent)' : 'var(--text)', cursor:'pointer' }}>
                    {c}
                  </button>
                ))}
              </div>
            )}

            {/* Dropdown: Категория */}
            {openPanel==='cat' && (
              <div className="anim-up" style={{ position:'absolute', zIndex:42, top:'calc(100% + 8px)', left:380, width:220, background:'#fff', border:'1px solid var(--border)', borderRadius:16, boxShadow:'var(--shadow-xl)', padding:8 }}>
                {CATS.map(c => (
                  <button key={c} onClick={() => { setCategory(c); closeAll(); }} style={{ width:'100%', textAlign:'left', padding:'11px 14px', borderRadius:10, border:'none', background: c===category ? '#f0f8f3' : 'none', fontSize:15, fontWeight: c===category ? 700 : 500, color: c===category ? 'var(--accent)' : 'var(--text)', cursor:'pointer' }}>
                    {c}
                  </button>
                ))}
              </div>
            )}

            {/* Dropdown: Цена */}
            {openPanel==='price' && (
              <div className="anim-up" style={{ position:'absolute', zIndex:42, top:'calc(100% + 8px)', right:0, width:280, background:'#fff', border:'1px solid var(--border)', borderRadius:16, boxShadow:'var(--shadow-xl)', padding:18 }}>
                <div style={{ fontSize:13, fontWeight:700, color:'var(--text-dim)', marginBottom:12 }}>Максимальная цена, ₸</div>
                <input
                  type="number"
                  min={0}
                  max={MAX_PRICE}
                  value={priceInput}
                  onChange={e => setPriceInput(e.target.value)}
                  onKeyDown={e => e.key==='Enter' && applyPrice()}
                  autoFocus
                  style={{ width:'100%', padding:'10px 14px', borderRadius:10, border:'1.5px solid var(--border-2)', fontSize:16, fontWeight:600, color:'var(--text)', outline:'none', boxSizing:'border-box', marginBottom:10 }}
                />
                <input
                  type="range"
                  min={0}
                  max={MAX_PRICE}
                  step={500}
                  value={priceInput || 0}
                  onChange={e => setPriceInput(e.target.value)}
                  style={{ width:'100%', accentColor:'var(--accent)', marginBottom:14 }}
                />
                <div style={{ display:'flex', gap:8 }}>
                  {[5000,10000,20000,50000].map(p => (
                    <button key={p} onClick={() => setPriceInput(String(p))} style={{ flex:1, padding:'7px 0', borderRadius:8, border:`1.5px solid ${String(p)===priceInput ? 'var(--accent)' : 'var(--border)'}`, background: String(p)===priceInput ? '#f0f8f3' : '#fff', fontSize:12, fontWeight:600, color: String(p)===priceInput ? 'var(--accent)' : 'var(--text-mid)', cursor:'pointer' }}>
                      {p>=1000 ? `${p/1000}к` : p}
                    </button>
                  ))}
                </div>
                <button onClick={applyPrice} style={{ marginTop:12, width:'100%', padding:'11px', borderRadius:10, border:'none', background:'var(--accent)', color:'#fff', fontSize:15, fontWeight:700, cursor:'pointer' }}>
                  Применить
                </button>
              </div>
            )}
          </div>

          {/* Popular chips */}
          <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:24, marginTop:22, flexWrap:'wrap' }}>
            <span style={{ fontSize:13, color:'var(--text-label)' }}>Популярное:</span>
            {HERO_CHIPS.map(c => (
              <button key={c} onClick={() => goSearch(c)} style={{ padding:'8px 15px', borderRadius:100, border:'1px solid #dce7e1', background:'#fff', fontSize:13.5, fontWeight:600, color:'var(--text-mid)' }}>
                {c}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── POPULAR SERVICES ─────────────────────────────────── */}
      <section style={{ maxWidth:'var(--max-w)', margin:'0 auto', padding:'64px 28px 8px' }}>
        <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', marginBottom:26 }}>
          <div>
            <h2 style={{ fontSize:30, fontWeight:800, letterSpacing:'-.9px', margin:'0 0 6px', color:'#15392b' }}>Популярные услуги</h2>
            <p style={{ fontSize:16, color:'var(--text-muted)', margin:0 }}>Цены «от» среди всех клиник Караганды</p>
          </div>
          <button onClick={() => go('catalog')} style={{ display:'flex', alignItems:'center', gap:7, padding:'11px 18px', borderRadius:12, border:'1px solid #dce7e1', background:'#fff', fontSize:14, fontWeight:600, color:'var(--accent)' }}>
            Весь каталог
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M5 12h14M13 6l6 6-6 6" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16 }}>
          {popular.map(p => (
            <button key={p.name} onClick={() => goSearch(p.name)} style={{ textAlign:'left', background:'#fff', border:'1px solid var(--border)', borderRadius:18, padding:20, cursor:'pointer', transition:'transform .15s,box-shadow .15s' }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.transform='translateY(-3px)'; (e.currentTarget as HTMLButtonElement).style.boxShadow='0 16px 36px -20px rgba(22,57,43,.35)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.transform=''; (e.currentTarget as HTMLButtonElement).style.boxShadow=''; }}
            >
              <span style={{ display:'inline-flex', alignItems:'center', gap:6, fontSize:11.5, fontWeight:600, color:'var(--text-label)', background:'var(--surface-2)', borderRadius:8, padding:'4px 9px', marginBottom:38 }}>{p.cat}</span>
              <span style={{ display:'block', fontSize:16.5, fontWeight:700, color:'var(--text)', lineHeight:1.25, marginBottom:14, minHeight:42 }}>{p.name}</span>
              <span style={{ display:'flex', alignItems:'baseline', justifyContent:'space-between' }}>
                <span><span style={{ fontSize:13, color:'var(--text-label)' }}>от </span><span style={{ fontSize:21, fontWeight:800, color:'#15392b', letterSpacing:'-.5px' }}>{p.from}</span></span>
                <span style={{ fontSize:12.5, fontWeight:600, color:'var(--accent)' }}>{p.count} клиник</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* ── CATEGORIES ───────────────────────────────────────── */}
      <section style={{ maxWidth:'var(--max-w)', margin:'0 auto', padding:'48px 28px 8px' }}>
        <h2 style={{ fontSize:30, fontWeight:800, letterSpacing:'-.9px', margin:'0 0 22px', color:'#15392b' }}>Категории</h2>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16 }}>
          {CATEGORIES.map(c => (
            <button key={c.name} onClick={() => go('catalog')} style={{ position:'relative', overflow:'hidden', textAlign:'left', background:c.bg, border:`1px solid ${c.border}`, borderRadius:20, padding:24, minHeight:160, display:'flex', flexDirection:'column', justifyContent:'space-between', transition:'transform .15s', cursor:'pointer' }}
              onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.transform='translateY(-3px)'}
              onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.transform=''}
            >
              <span style={{ width:46, height:46, borderRadius:13, background:'#fff', display:'flex', alignItems:'center', justifyContent:'center' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d={c.d} stroke="var(--accent)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </span>
              <span>
                <span style={{ display:'block', fontSize:19, fontWeight:700, color:'#15392b', marginBottom:3 }}>{c.name}</span>
                <span style={{ display:'block', fontSize:14, color:'var(--text-sub)' }}>{c.count} услуг</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS ─────────────────────────────────────── */}
      <section style={{ maxWidth:'var(--max-w)', margin:'0 auto', padding:'56px 28px 8px' }}>
        <div style={{ background:'#15392b', borderRadius:28, padding:'48px 44px', color:'#fff', position:'relative', overflow:'hidden' }}>
          <div style={{ position:'absolute', top:-80, right:-40, width:360, height:360, borderRadius:'50%', background:'radial-gradient(circle,rgba(46,125,91,.45) 0%,rgba(46,125,91,0) 70%)' }} />
          <h2 style={{ fontSize:30, fontWeight:800, letterSpacing:'-.9px', margin:'0 0 36px', position:'relative' }}>Как это работает</h2>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:28, position:'relative' }}>
            {[
              { n:'1', title:'Введите услугу',   text:'Начните вводить название анализа или приёма — подскажем по справочнику из 18 000 услуг.' },
              { n:'2', title:'Сравните цены',    text:'Покажем все клиники с актуальными ценами, экономией от средней и датой обновления.' },
              { n:'3', title:'Запишитесь выгодно', text:'Постройте маршрут, запишитесь онлайн или подпишитесь на снижение цены.' },
            ].map(s => (
              <div key={s.n}>
                <span style={{ display:'flex', alignItems:'center', justifyContent:'center', width:44, height:44, borderRadius:13, background:'rgba(255,255,255,.1)', fontSize:18, fontWeight:800, color:'#9fe3c4', marginBottom:18 }}>{s.n}</span>
                <h3 style={{ fontSize:19, fontWeight:700, margin:'0 0 8px' }}>{s.title}</h3>
                <p style={{ fontSize:15, lineHeight:1.55, color:'#aec7bb', margin:0 }}>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── JOURNAL ──────────────────────────────────────────── */}
      <section style={{ maxWidth:'var(--max-w)', margin:'0 auto', padding:'56px 28px 8px' }}>
        <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', marginBottom:24 }}>
          <div>
            <h2 style={{ fontSize:30, fontWeight:800, letterSpacing:'-.9px', margin:'0 0 6px', color:'#15392b' }}>Журнал</h2>
            <p style={{ fontSize:16, color:'var(--text-muted)', margin:0 }}>Полезные материалы о здоровье и ценах</p>
          </div>
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:18 }}>
          {ARTICLES.map(a => (
            <a key={a.title} href="#" style={{ display:'block', background:'#fff', border:'1px solid var(--border)', borderRadius:20, overflow:'hidden', transition:'box-shadow .15s' }}
               onMouseEnter={e => (e.currentTarget as HTMLAnchorElement).style.boxShadow='0 18px 40px -24px rgba(22,57,43,.35)'}
               onMouseLeave={e => (e.currentTarget as HTMLAnchorElement).style.boxShadow=''}
            >
              <div style={{ height:150, background:a.bg, position:'relative', overflow:'hidden' }}>
                <div style={{ position:'absolute', inset:0, backgroundImage:'repeating-linear-gradient(135deg,rgba(255,255,255,.18) 0 2px,transparent 2px 13px)' }} />
                <span style={{ position:'absolute', left:16, top:16, fontSize:11.5, fontWeight:700, color:'#15392b', background:'rgba(255,255,255,.9)', borderRadius:8, padding:'5px 10px' }}>{a.tag}</span>
              </div>
              <div style={{ padding:20 }}>
                <h3 style={{ fontSize:17.5, fontWeight:700, lineHeight:1.3, color:'var(--text)', margin:'0 0 10px' }}>{a.title}</h3>
                <p style={{ fontSize:14, lineHeight:1.5, color:'var(--text-muted)', margin:'0 0 14px' }}>{a.excerpt}</p>
                <span style={{ display:'flex', alignItems:'center', justifyContent:'space-between', fontSize:12.5, color:'var(--text-label)' }}>
                  <span>{a.read}</span>
                  <span style={{ color:'var(--accent)', fontWeight:600 }}>{a.src}</span>
                </span>
              </div>
            </a>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}
