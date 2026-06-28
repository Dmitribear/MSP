export interface Clinic {
  id: string;
  name: string;
  priceIdx: number;
  rating: number;
  reviewCount: number;
  dist: number;
  district: string;
  address: string;
  hours: string;
  isOpen: boolean;
  online: boolean;
  site: string;
  phone: string;
  updated: string;
  source: string;
}

export interface Service {
  name: string;
  cat: string;
  base: number;
  term: number;
}

export interface Review {
  author: string;
  date: string;
  text: string;
  stars: number;
}

export const CLINICS: Clinic[] = [
  { id:'olymp',     name:'Олимп',     priceIdx:0.69, rating:4.7, reviewCount:1284, dist:1.2, district:'Юго-Восток', address:'пр. Бухар жырау, 49',    hours:'07:30–20:00',   isOpen:true,  online:true,  site:'olymp.kz',      phone:'+7 (7212) 50-50-50', updated:'сегодня',     source:'olymp.kz' },
  { id:'kdl',       name:'KDL',       priceIdx:0.77, rating:4.6, reviewCount:932,  dist:2.4, district:'Центр',      address:'ул. Ерубаева, 18',        hours:'07:00–19:00',   isOpen:true,  online:true,  site:'kdl.kz',        phone:'+7 (7212) 41-22-00', updated:'сегодня',     source:'kdl.kz' },
  { id:'medel',     name:'МЕДЭЛ',     priceIdx:0.85, rating:4.5, reviewCount:567,  dist:3.1, district:'Михайловка', address:'ул. Гоголя, 40',          hours:'08:00–18:00',   isOpen:false, online:false, site:'medel.kz',      phone:'+7 (7212) 33-18-90', updated:'вчера',       source:'medel.kz' },
  { id:'invitro',   name:'Инвитро',   priceIdx:0.94, rating:4.6, reviewCount:1102, dist:2.0, district:'Центр',      address:'пр. Н. Абдирова, 21',     hours:'07:30–20:00',   isOpen:true,  online:true,  site:'invitro.kz',    phone:'+7 (7212) 90-44-44', updated:'сегодня',     source:'invitro.kz' },
  { id:'helix',     name:'Хеликс',    priceIdx:1.03, rating:4.5, reviewCount:488,  dist:4.2, district:'Юго-Восток', address:'ул. Степной 2, 14',       hours:'08:00–19:00',   isOpen:true,  online:true,  site:'helix.kz',      phone:'+7 (7212) 47-30-30', updated:'2 дня назад', source:'helix.kz' },
  { id:'sunkar',    name:'Сункар',    priceIdx:1.13, rating:4.4, reviewCount:341,  dist:5.0, district:'Майкудук',   address:'ул. Магнитогорская, 7',   hours:'круглосуточно', isOpen:true,  online:true,  site:'sunkar-med.kz', phone:'+7 (7212) 55-77-77', updated:'сегодня',     source:'PDF-прайс' },
  { id:'gippokrat', name:'Гиппократ', priceIdx:1.27, rating:4.8, reviewCount:720,  dist:3.6, district:'Центр',      address:'пр. Республики, 12',      hours:'08:00–21:00',   isOpen:true,  online:false, site:'gippokrat.kz',  phone:'+7 (7212) 42-10-10', updated:'вчера',       source:'gippokrat.kz' },
  { id:'avicenna',  name:'Авиценна',  priceIdx:1.42, rating:4.9, reviewCount:905,  dist:2.8, district:'Центр',      address:'ул. Алиханова, 36',       hours:'08:00–20:00',   isOpen:true,  online:true,  site:'avicenna.kz',   phone:'+7 (7212) 25-60-60', updated:'сегодня',     source:'avicenna.kz' },
];

export const SERVICES: Service[] = [
  { name:'Общий анализ крови (ОАК)',       cat:'Лаборатория',   base:2630,  term:1 },
  { name:'Биохимия крови, расширенная',    cat:'Лаборатория',   base:11900, term:1 },
  { name:'Глюкоза крови',                  cat:'Лаборатория',   base:1100,  term:1 },
  { name:'ТТГ (гормон щитовидной железы)', cat:'Лаборатория',   base:2900,  term:1 },
  { name:'Общий анализ мочи',              cat:'Лаборатория',   base:1300,  term:1 },
  { name:'Витамин D, 25-OH',               cat:'Лаборатория',   base:7800,  term:2 },
  { name:'УЗИ органов брюшной полости',    cat:'Диагностика',   base:6500,  term:0 },
  { name:'УЗИ щитовидной железы',          cat:'Диагностика',   base:4800,  term:0 },
  { name:'ЭКГ с расшифровкой',             cat:'Диагностика',   base:3200,  term:0 },
  { name:'МРТ головного мозга',            cat:'Диагностика',   base:28000, term:0 },
  { name:'Приём терапевта',                cat:'Приёмы врачей', base:6000,  term:0 },
  { name:'Приём кардиолога',               cat:'Приёмы врачей', base:8200,  term:0 },
  { name:'Приём эндокринолога',            cat:'Приёмы врачей', base:7500,  term:0 },
  { name:'Внутримышечная инъекция',        cat:'Процедуры',     base:1200,  term:0 },
];

export const REVIEWS: Review[] = [
  { author:'Айгерим К.', date:'3 дня назад',    stars:5, text:'Сдала анализы быстро, без очереди. Результаты пришли на почту в тот же день — очень удобно.' },
  { author:'Данияр С.',  date:'неделю назад',   stars:5, text:'Цены действительно ниже, чем в соседних клиниках. Через MedPrice нашёл за пару минут.' },
  { author:'Марина В.',  date:'2 недели назад', stars:4, text:'Хорошая клиника, чисто и аккуратно. Немного подождала в регистратуре, но в целом довольна.' },
];

export const ARTICLES = [
  { tag:'Анализы', title:'Как читать результаты ОАК: норма и отклонения',  excerpt:'Разбираем основные показатели общего анализа крови простым языком.',  read:'6 мин чтения', bg:'#cfe2d8', src:'olymp.kz' },
  { tag:'Цены',    title:'Где в Караганде дешевле всего сдать анализы',    excerpt:'Сравнили прайсы 8 лабораторий и нашли разницу до 32%.',               read:'4 мин чтения', bg:'#d7e3ec', src:'medprice.kz' },
  { tag:'Гид',     title:'УЗИ или МРТ: какое обследование выбрать',        excerpt:'Когда достаточно УЗИ, а когда стоит переплатить за МРТ.',             read:'7 мин чтения', bg:'#e2dcee', src:'invitro.kz' },
];

export const HERO_CHIPS = ['Общий анализ крови','УЗИ брюшной полости','Приём терапевта','Витамин D','ЭКГ'];

export const CATEGORIES = [
  { name:'Лаборатория',   count:'1 240', d:'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3', bg:'#eef5f0', border:'#dcebe2' },
  { name:'Диагностика',   count:'860',   d:'M3 12h4l2 5 4-12 2 7h6',                                     bg:'#eef3f6', border:'#dde7ee' },
  { name:'Приёмы врачей', count:'520',   d:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM5 21a7 7 0 0 1 14 0',  bg:'#f3f0f6', border:'#e6dfee' },
  { name:'Процедуры',     count:'430',   d:'M7 7l10 10M9 5l4 4M5 9l4 4M14 14l5 5',                       bg:'#f6f1ee', border:'#eee2dc' },
];
