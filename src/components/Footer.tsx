import { useApp } from '../store/useAppStore';

export function Footer() {
  const { go } = useApp();

  return (
    <footer style={{ background:'#fff', borderTop:'1px solid var(--border)', marginTop:64, padding:'48px 28px 32px' }}>
      <div style={{ maxWidth:'var(--max-w)', margin:'0 auto' }}>
        <div style={{ display:'grid', gridTemplateColumns:'1.6fr 1fr 1fr 1fr', gap:32, marginBottom:40 }}>
          {/* Brand */}
          <div>
            <button onClick={() => go('home')} style={{ display:'flex', alignItems:'center', gap:10, background:'none', border:'none', padding:0, marginBottom:14, cursor:'pointer' }}>
              <span style={{ width:32, height:32, borderRadius:10, background:'var(--accent)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><polyline points="3,13 8,13 11,6 14,18 17,13 21,13" stroke="#fff" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </span>
              <span style={{ fontSize:18, fontWeight:800, letterSpacing:'-.5px', color:'#16402f' }}>
                medprice<span style={{ color:'var(--text-dim)', fontWeight:600 }}>.kz</span>
              </span>
            </button>
            <p style={{ fontSize:14, lineHeight:1.6, color:'var(--text-muted)', maxWidth:260, margin:'0 0 16px' }}>
              Агрегатор цен на медицинские услуги в Казахстане. Помогаем находить лучшие предложения.
            </p>
            <div style={{ display:'flex', gap:10 }}>
              {['ТГ', 'ВК', 'ИГ'].map(s => (
                <span key={s} style={{ width:34, height:34, borderRadius:9, background:'var(--bg-alt)', border:'1px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:700, color:'var(--text-mid)', cursor:'pointer' }}>{s}</span>
              ))}
            </div>
          </div>

          {/* Сервис */}
          <div>
            <div style={{ fontSize:13, fontWeight:700, color:'var(--text-dim)', textTransform:'uppercase', letterSpacing:'.5px', marginBottom:14 }}>Сервис</div>
            {[
              { l:'Поиск услуг', s:'results' as const },
              { l:'Карта клиник', s:'map' as const },
              { l:'Сравнение', s:'compare' as const },
              { l:'Каталог', s:'catalog' as const },
            ].map(item => (
              <button key={item.l} onClick={() => go(item.s)} style={{ display:'block', border:'none', background:'none', padding:'5px 0', fontSize:14.5, color:'var(--text-mid)', cursor:'pointer', textAlign:'left', fontWeight:500 }}>
                {item.l}
              </button>
            ))}
          </div>

          {/* Источники */}
          <div>
            <div style={{ fontSize:13, fontWeight:700, color:'var(--text-dim)', textTransform:'uppercase', letterSpacing:'.5px', marginBottom:14 }}>Источники данных</div>
            {['Официальные прайсы','Порталы клиник','Egov.kz','Оцифрованные PDF','Ручная верификация'].map(l => (
              <div key={l} style={{ display:'flex', alignItems:'center', gap:8, padding:'5px 0', fontSize:14.5, color:'var(--text-mid)' }}>
                <span style={{ width:5, height:5, borderRadius:'50%', background:'var(--accent)', flexShrink:0 }} />
                {l}
              </div>
            ))}
          </div>

          {/* Помощь */}
          <div>
            <div style={{ fontSize:13, fontWeight:700, color:'var(--text-dim)', textTransform:'uppercase', letterSpacing:'.5px', marginBottom:14 }}>Помощь</div>
            {['О проекте','Часто задаваемые вопросы','Сообщить об ошибке','Добавить клинику','Связаться с нами'].map(l => (
              <a key={l} href="#" style={{ display:'block', padding:'5px 0', fontSize:14.5, color:'var(--text-mid)', textDecoration:'none', fontWeight:500 }}>
                {l}
              </a>
            ))}
          </div>
        </div>

        <div style={{ borderTop:'1px solid var(--border)', paddingTop:20, display:'flex', alignItems:'center', justifyContent:'space-between', gap:12, flexWrap:'wrap' }}>
          <span style={{ fontSize:13, color:'var(--text-label)' }}>© 2025 MedServicePrice.kz · Данные для информационных целей</span>
          <div style={{ display:'flex', gap:16 }}>
            {['Политика конфиденциальности','Условия использования','Cookies'].map(l => (
              <a key={l} href="#" style={{ fontSize:13, color:'var(--text-label)', textDecoration:'none' }}>{l}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
