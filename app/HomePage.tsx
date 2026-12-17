"use client";

import { useState, useRef, useEffect } from 'react';
import { translations } from './translations';
import winesData from './wines.json';
import GlobeMap from './GlobeMap';
import Icon from './Icon';
import { trackEvent } from './analytics';
import SiteFooter from './SiteFooter';
import { whereToBuy } from './whereToBuy';

// ── Captura de leads en descargas de fichas: DESACTIVADA por decisión del cliente ──
// Sin una access key real de Web3Forms los correos capturados no llegan a nadie,
// así que no se le piden datos al usuario. Para reactivar el mini-modal:
//   1. Conseguir la access key en web3forms.com (llega al correo del dueño).
//   2. Pegarla en WEB3FORMS_ACCESS_KEY.
//   3. Cambiar LEAD_CAPTURE_ENABLED a true.
// El evento de analítica ficha_download NO depende de este flag y sigue activo.
const LEAD_CAPTURE_ENABLED = false;
const WEB3FORMS_ACCESS_KEY = "[PEGAR_KEY_NUEVA_DE_HB]";

const argWines = winesData.filter(w => w.badge === 'ARG');
const usaWines = winesData.filter(w => w.badge === 'USA');
const espWines = winesData.filter(w => w.badge === 'ESP');
const mexWines = winesData.filter(w => w.badge === 'MEX');

const argGroups = [
  { group: "Pascual Toso Estate", wines: argWines.filter(w => {
      const n = w.name.toUpperCase();
      return n.includes('PASCUAL TOSO') && !n.includes('RESERVE') && !n.includes('RESERVA') && !n.includes('ALTA') && !n.includes('GRAN') && !n.includes('PEDREGAL') && !n.includes('MAGDALENA') && !n.includes('135');
  }) },
  { group: "Pascual Toso Reserva", wines: argWines.filter(w => {
      const n = w.name.toUpperCase();
      return n.includes('PASCUAL TOSO') && (n.includes('RESERVE') || n.includes('RESERVA')) && !n.includes('ALTA') && !n.includes('PEDREGAL') && !n.includes('MAGDALENA') && !n.includes('135');
  }) },
  { group: "Pascual Toso Alta", wines: argWines.filter(w => {
      const n = w.name.toUpperCase();
      return n.includes('PASCUAL TOSO') && n.includes('ALTA') && !n.includes('PEDREGAL') && !n.includes('MAGDALENA') && !n.includes('135');
  }) },
  { group: "Pascual Toso Gran", wines: argWines.filter(w => {
      const n = w.name.toUpperCase();
      return n.includes('PASCUAL TOSO') && n.includes('GRAN') && !n.includes('PEDREGAL') && !n.includes('MAGDALENA') && !n.includes('135');
  }) },
  { group: "Pascual Toso PREMIUM (Finca Pedregal y Magdalena Toso)", wines: argWines.filter(w => {
      const n = w.name.toUpperCase();
      return n.includes('PEDREGAL') || n.includes('MAGDALENA') || n.includes('135');
  }) },
  { group: "Don Aparo (Mendoza)", wines: argWines.filter(w => w.name.toUpperCase().includes('DON APARO')).sort((a, b) => {
      const nA = a.name.toUpperCase();
      const nB = b.name.toUpperCase();
      const getOrder = (n: string) => {
        if (n.includes('BLEND')) return 10;
        if (n.includes('BRUT')) return 20;
        return 30;
      };
      const scoreA = getOrder(nA);
      const scoreB = getOrder(nB);
      if (scoreA !== scoreB) return scoreA - scoreB;
      return nA.localeCompare(nB);
  }) },
  { group: "El Secreto (Kosher)", wines: argWines.filter(w => w.name.toUpperCase().includes('EL SECRETO')) },
].filter(g => g.wines.length > 0);

const espGroups = [
  { 
    group: "Rioja — Campo Alto", 
    wines: espWines.filter(w => w.name.toUpperCase().includes('CAMPO ALTO')).sort((a, b) => {
      const getOrder = (n: string) => n.includes('JOVEN') ? 1 : n.includes('CRIANZA') ? 2 : 3;
      return getOrder(a.name.toUpperCase()) - getOrder(b.name.toUpperCase());
    })
  },
  { 
    group: "Rioja — Valdelamillo", 
    wines: espWines.filter(w => w.name.toUpperCase().includes('VALDELAMILLO'))
  },
  { 
    group: "Rioja — Valdelacierva Clásica", 
    wines: espWines.filter(w => {
      const n = w.name.toUpperCase();
      return n.includes('VALDELACIERVA') && !n.includes('MONTEPEDRIZA') && !n.includes('CANTOGORDO');
    }).sort((a, b) => {
      const getOrder = (n: string) => n.includes('CRIANZA') ? 1 : n.includes('RESERVA') ? 2 : 3;
      return getOrder(a.name.toUpperCase()) - getOrder(b.name.toUpperCase());
    })
  },
  { 
    group: "Rioja — Valdelacierva Premium (Montepedriza y Cantogordo)", 
    wines: espWines.filter(w => {
      const n = w.name.toUpperCase();
      return n.includes('VALDELACIERVA') && (n.includes('MONTEPEDRIZA') || n.includes('CANTOGORDO'));
    })
  },
  { 
    group: "Rioja — Dominio del Challao (Virna y Angelita)", 
    wines: espWines.filter(w => w.name.toUpperCase().includes('CHALLAO') || w.name.toUpperCase().includes('VIRNA') || w.name.toUpperCase().includes('ANGELITA'))
  },

  { 
    group: "Ribera del Duero — Catania y Viña Gormaz", 
    wines: espWines.filter(w => {
      const n = w.name.toUpperCase();
      return n.includes('CATANIA') || n.includes('GORMAZ');
    }).sort((a, b) => {
      const getOrder = (n: string) => n.includes('JOVEN') ? 1 : n.includes('CRIANZA') ? 2 : 3;
      return getOrder(a.name.toUpperCase()) - getOrder(b.name.toUpperCase());
    })
  },
  { 
    group: "Ribera del Duero — 12 Linajes y Anier", 
    wines: espWines.filter(w => {
      const n = w.name.toUpperCase();
      return n.includes('LINAJES') || n.includes('ANIER');
    }).sort((a, b) => {
      const getOrder = (n: string) => n.includes('ROBLE') ? 1 : n.includes('CRIANZA') ? 2 : n.includes('RESERVA') ? 3 : 4;
      return getOrder(a.name.toUpperCase()) - getOrder(b.name.toUpperCase());
    })
  },
  { 
    group: "Rueda", 
    wines: espWines.filter(w => w.name.toUpperCase().includes('GARCIGRANDE') || w.name.toUpperCase().includes('RUEDA'))
  }
].filter(g => g.wines.length > 0);

const usaGroups = [
  { group: "Lapis Luna (Lodi, California)", wines: usaWines.filter(w => w.name.toUpperCase().includes('LAPIS LUNA')) },
  { group: "DNA VINEYARDS (Mendocino, California)", wines: usaWines.filter(w => w.name.toUpperCase().includes('DNA')) }
].filter(g => g.wines.length > 0);

const mexWinesGroups = [
  { group: "Décima", wines: mexWines.filter(w => w.name.toUpperCase().includes('DÉCIMA') || w.name.toUpperCase().includes('DECIMA')) },
  { group: "Primera Piedra", wines: mexWines.filter(w => w.name.toUpperCase().includes('PRIMERA PIEDRA')) },
  { group: "Tocho Norte", wines: mexWines.filter(w => w.name.toUpperCase().includes('TOCHO')) }
].filter(g => g.wines.length > 0);

const mexDestiladosGroups = [
  { group: "Bacanora (Sonora)", wines: mexWines.filter(w => w.name.toUpperCase().includes('BACANORA')) }
].filter(g => g.wines.length > 0);

// Los nombres de vinos no se traducen; tipos y regiones de la data sí
const typeEn: Record<string, string> = {
  'Vino Tinto': 'Red Wine',
  'Vino Blanco': 'White Wine',
  'Vino Rosado': 'Rosé Wine',
};
const countryEn: Record<string, string> = {
  'España': 'Spain',
  'México': 'Mexico',
};
const trType = (type: string, lang: 'es' | 'en') => (lang === 'en' ? (typeEn[type] || type) : type);
const trCountry = (country: string, lang: 'es' | 'en') => (lang === 'en' ? (countryEn[country] || country) : country);

type FichaClickHandler = (e: React.MouseEvent, wine: string, url: string) => void;

const WineCarousel = ({ wines, tBuyBtn, lang, onFichaClick }: { wines: any[], tBuyBtn: string, lang: 'es' | 'en', onFichaClick: FichaClickHandler }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [openDropdown, setOpenDropdown] = useState<number | null>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = () => setOpenDropdown(null);
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const scrollRight = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: 320, behavior: 'smooth' });
    }
  };

  const scrollLeft = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: -320, behavior: 'smooth' });
    }
  };

  return (
    <div className="relative group/carousel">
      {/* Scrollable Container */}
      <div ref={scrollRef} className="flex overflow-x-auto snap-x snap-proximity gap-6 pb-8 custom-scrollbar">
        {wines.map((wine: any, index: number) => (
          <div key={index} className="group flex flex-col h-full w-[180px] md:w-[220px] snap-start shrink-0">
            <a href={wine.techsheet || undefined} target={wine.techsheet ? "_blank" : undefined} rel="noopener noreferrer" onClick={(e) => wine.techsheet && onFichaClick(e, wine.name, wine.techsheet)} className={`block aspect-[3/4] bg-white mb-4 flex items-center justify-center p-4 transition-all duration-500 relative border border-black/5 rounded-3xl group-hover:-translate-y-2 group-hover:shadow-xl ${wine.techsheet ? 'cursor-pointer' : 'cursor-default'}`}>
              <div className="absolute top-4 left-4 flex w-6 h-4 shadow-md border border-black/10 rounded-[1px] overflow-hidden bg-gray-100 z-10">
                <img src={getFlagUrl(wine.badge)} title={wine.badge} alt={wine.badge} className="w-full h-full object-cover" />
              </div>
              {wine.img ? <img className={`object-contain transition-transform duration-700 group-hover:scale-110 mix-blend-multiply max-h-full`} src={wine.img} alt={wine.name} /> : <div className="text-secondary/20 font-bold uppercase tracking-widest text-[10px] text-center">{lang === 'es' ? <>Ficha / Foto <br/>en Camino</> : <>Sheet / Photo <br/>Coming Soon</>}</div>}
            </a>
            <div className="flex items-center justify-between w-full gap-2 mb-2">
              <span className="font-label text-[9px] text-primary font-bold tracking-[0.3em] uppercase">{trCountry(wine.country, lang)}</span>
              {wine.type && (
                <span className="bg-[#B21F24] text-white text-[8px] font-bold tracking-widest uppercase px-2 py-1 rounded-full whitespace-nowrap">
                  {trType(wine.type, lang)}
                </span>
              )}
            </div>
            <a href={wine.techsheet || undefined} target={wine.techsheet ? "_blank" : undefined} rel="noopener noreferrer" onClick={(e) => wine.techsheet && onFichaClick(e, wine.name, wine.techsheet)} className={wine.techsheet ? "cursor-pointer" : "cursor-default pointer-events-none"}>
              <h3 className={`font-headline font-bold text-lg mb-1 pr-2 leading-tight ${wine.techsheet ? 'group-hover:text-primary transition-colors' : 'text-secondary'}`}>{wine.name}</h3>
            </a>

            <div className="flex items-center justify-between mt-auto relative">
              <a href={wine.techsheet || '#'} target="_blank" rel="noopener noreferrer" onClick={(e) => wine.techsheet && onFichaClick(e, wine.name, wine.techsheet)} className={`text-secondary font-bold tracking-widest uppercase text-[10px] border-b-2 border-primary pb-1 transition-colors inline-flex items-center gap-2 ${wine.techsheet ? 'group-hover:text-primary' : 'opacity-30 cursor-not-allowed pointer-events-none'}`}>
                {tBuyBtn} <Icon name="download" className="text-[12px]" />
              </a>

              {wine.techsheets && wine.techsheets.length > 0 && (
                <div className="relative" onClick={(e) => { e.stopPropagation(); e.nativeEvent.stopImmediatePropagation(); }}>
                  <button 
                    onClick={(e) => { 
                      e.preventDefault(); 
                      e.stopPropagation(); 
                      e.nativeEvent.stopImmediatePropagation(); 
                      setOpenDropdown(openDropdown === index ? null : index); 
                    }}
                    className="text-secondary hover:text-primary transition-colors flex items-center justify-center w-8 h-8 rounded-full hover:bg-gray-100"
                    title={lang === 'es' ? 'Ver más añadas y fichas técnicas' : 'See more vintages and tech sheets'}
                  >
                    <Icon name="more_horiz" className="text-[18px]" />
                  </button>
                  
                  {openDropdown === index && (
                    <div className="absolute bottom-full right-0 mb-2 w-56 bg-white border border-gray-100 shadow-2xl rounded-xl py-2 z-50 overflow-hidden flex flex-col transform origin-bottom-right transition-all">
                      <div className="px-4 py-3 border-b border-gray-50 text-[9px] font-bold tracking-[0.2em] text-gray-400 uppercase bg-gray-50/50">
                        {lang === 'es' ? 'Añadas Disponibles' : 'Available Vintages'}
                      </div>
                      <div className="max-h-48 overflow-y-auto custom-scrollbar">
                        {wine.techsheets.map((ts: string, i: number) => {
                          const filename = decodeURIComponent(ts.split('/').pop() || 'Ficha ' + (i+1)).replace('.pdf', '');
                          return (
                            <a
                              key={i}
                              href={ts}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => onFichaClick(e, wine.name, ts)}
                              className="px-4 py-3 text-xs text-secondary hover:bg-primary/5 hover:text-primary transition-colors block border-b border-gray-50 last:border-0 leading-relaxed"
                            >
                              {filename}
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Arrows */}
      <button 
        onClick={scrollLeft}
        aria-label="Scroll Left"
        className="absolute left-2 md:left-4 top-[35%] -translate-y-1/2 z-10 w-12 h-12 bg-white rounded-full shadow-lg border border-black/5 flex items-center justify-center text-secondary hover:bg-primary hover:text-white hover:scale-110 transition-all opacity-0 group-hover/carousel:opacity-100 pointer-events-none group-hover/carousel:pointer-events-auto cursor-pointer"
      >
        <Icon name="chevron_left" className="font-bold" />
      </button>

      {wines.length > 2 && (
        <button 
          onClick={scrollRight}
          aria-label="Scroll Right"
          className="absolute right-2 md:right-4 top-[35%] -translate-y-1/2 z-10 w-12 h-12 bg-white rounded-full shadow-[0_10px_30px_rgba(0,0,0,0.15)] border border-black/5 flex items-center justify-center text-primary bg-primary/5 hover:bg-primary hover:text-white hover:scale-110 transition-all opacity-70 group-hover/carousel:opacity-100 cursor-pointer animate-pulse-slow"
        >
          <Icon name="chevron_right" className="font-bold" />
        </button>
      )}
    </div>
  );
};


const getFlagUrl = (badge: string) => {
  switch (badge) {
    case 'ARG': return 'https://flagcdn.com/ar.svg';
    case 'USA': return 'https://flagcdn.com/us.svg';
    case 'ESP': return 'https://flagcdn.com/es.svg';
    case 'MEX': return 'https://flagcdn.com/mx.svg';
    default: return '';
  }
};
export default function HomePage({ initialLang, scrollTo, section }: { initialLang?: 'es' | 'en'; scrollTo?: string; section?: 'catalogo' | 'distribuidores' | 'contacto' } = {}) {
  const [lang, setLang] = useState<'es' | 'en'>(initialLang ?? 'es');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [formState, setFormState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [expandedCountries, setExpandedCountries] = useState<Record<string, boolean>>({});
  const t = translations[lang];

  // Recordar el idioma elegido para las demás páginas del sitio.
  // Si la ruta fuerza un idioma (p. ej. /en), ese manda sobre lo guardado.
  useEffect(() => {
    if (initialLang) return;
    try {
      const saved = window.localStorage.getItem('hb_lang');
      if (saved === 'es' || saved === 'en') setLang(saved);
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Rutas de sección (/catalogo, /distribuidores, /contacto): bajar al ancla
  useEffect(() => {
    if (!scrollTo) return;
    const el = document.getElementById(scrollTo);
    if (el) setTimeout(() => el.scrollIntoView({ behavior: 'auto', block: 'start' }), 100);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    try { window.localStorage.setItem('hb_lang', lang); } catch {}
    document.documentElement.lang = lang;
  }, [lang]);

  const toggleCountry = (country: string) => {
    setExpandedCountries(prev => ({ ...prev, [country]: !prev[country] }));
  };

  // Lead opcional al descargar fichas técnicas
  const [leadPrompt, setLeadPrompt] = useState<{ wine: string; url: string } | null>(null);
  const [leadEmail, setLeadEmail] = useState('');
  const [leadError, setLeadError] = useState(false);

  useEffect(() => {
    if (!leadPrompt) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setLeadPrompt(null); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [leadPrompt]);

  const registerFichaDownload = (wine: string, url: string) => {
    trackEvent('ficha_download', { wine, file: decodeURIComponent(url.split('/').pop() || '') });
  };

  const handleFichaClick = (e: React.MouseEvent, wine: string, url: string) => {
    if (!LEAD_CAPTURE_ENABLED) {
      // Descarga directa: solo se registra el evento de analítica
      registerFichaDownload(wine, url);
      return;
    }
    let skipModal = false;
    try {
      skipModal = !!(window.localStorage.getItem('hb_lead_email') || window.sessionStorage.getItem('hb_lead_skip'));
    } catch {}
    if (skipModal) {
      registerFichaDownload(wine, url);
      return; // el enlace abre el PDF normalmente
    }
    e.preventDefault();
    setLeadEmail('');
    setLeadError(false);
    setLeadPrompt({ wine, url });
  };

  const finishFichaDownload = (sendLead: boolean) => {
    if (!leadPrompt) return;
    const email = leadEmail.trim();
    if (sendLead && email) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setLeadError(true);
        return;
      }
      try { window.localStorage.setItem('hb_lead_email', email); } catch {}
      // Fire-and-forget: la descarga jamás espera ni depende de este envío
      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: `Lead ficha técnica — ${leadPrompt.wine}`,
          from_name: 'Sitio HB Imports',
          replyto: email,
          Correo: email,
          Vino: leadPrompt.wine,
        }),
      }).catch(() => {});
    } else {
      try { window.sessionStorage.setItem('hb_lead_skip', '1'); } catch {}
    }
    registerFichaDownload(leadPrompt.wine, leadPrompt.url);
    window.open(leadPrompt.url, '_blank', 'noopener');
    setLeadPrompt(null);
  };

  const filterGroups = (groups: any[]) => {
    if (!searchQuery) return groups;
    const sq = searchQuery.toLowerCase();
    return groups.map(g => ({
      ...g,
      wines: g.wines.filter((w: any) => 
        w.name.toLowerCase().includes(sq) || 
        w.country.toLowerCase().includes(sq) || 
        (w.desc && w.desc.toLowerCase().includes(sq)) ||
        g.group.toLowerCase().includes(sq)
      )
    })).filter(g => g.wines.length > 0);
  };

  const currentArgGroups = filterGroups(argGroups);
  const currentEspGroups = filterGroups(espGroups);
  const currentUsaGroups = filterGroups(usaGroups);
  const currentMexWinesGroups = filterGroups(mexWinesGroups);
  const currentMexDestiladosGroups = filterGroups(mexDestiladosGroups);

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormState('loading');
    
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());
    
    const subject = encodeURIComponent("NUEVA SOLICITUD DE DISTRIBUIDOR - HB WEB");
    const bodyText = `Tipo de negocio: ${data['TipoNegocio'] || 'N/A'}
Nombre: ${data['Nombre'] || 'N/A'}
Empresa: ${data['Empresa'] || 'N/A'}
Ubicación: ${data['Ubicacion'] || 'N/A'}
Teléfono: ${data['Teléfono'] || 'N/A'}
Correo: ${data['Correo'] || 'N/A'}
Mensaje: ${data['Mensaje'] || 'N/A'}`;
    
    const body = encodeURIComponent(bodyText);
    
    // Fallback nativo ante la caída global de formsubmit.co
    window.location.href = `mailto:raulrivas@hbimports.mx?subject=${subject}&body=${body}`;
    
    setFormState('success');
    e.currentTarget.reset();
    setTimeout(() => setFormState('idle'), 5000);
  };

  // En rutas de sección (/catalogo, /distribuidores, /contacto) la sección
  // principal se renderiza al frente con su encabezado promovido a h1,
  // y el hero de la home no se repite.
  const CatalogHeading = (section === 'catalogo' ? 'h1' : 'h2') as any;
  const DondeHeading = (section === 'distribuidores' ? 'h1' : 'h2') as any;
  const ContactoHeading = (section === 'contacto' ? 'h1' : 'h2') as any;

  const secCatalogo = (
    <>
            {/* Catálogo de Productos */}
            <section id="catalogo" className="py-32 bg-surface">
              <div className="max-w-7xl mx-auto px-8">
                <div className="text-center mb-24">
                  <CatalogHeading className="font-headline font-bold text-6xl mb-6 italic">{t.wines.title}</CatalogHeading>
                  <div className="w-24 h-1 bg-primary mx-auto mb-8"></div>
                  <p className="text-on-surface-variant max-w-2xl mx-auto text-lg">{t.wines.desc}</p>
                </div>
            
                {/* ARGENTINA */}
                {currentArgGroups.length > 0 && (
                  <div className="mb-8 border-b border-black/5 pb-4">
                    <button 
                      onClick={() => toggleCountry('AR')}
                      className="group flex items-center gap-4 w-full text-left font-headline font-bold text-4xl py-6 hover:text-primary transition-all duration-300"
                    >
                      <span className="font-label text-xl tracking-[0.2em] text-primary transition-colors">AR</span> 
                      Argentina 
                      <span className="text-secondary/30 text-2xl font-light">({currentArgGroups.reduce((acc, g) => acc + g.wines.length, 0)})</span>
                      <Icon name="expand_more" className={`ml-auto text-3xl transition-transform duration-500 text-secondary/40 group-hover:text-primary ${expandedCountries['AR'] ? 'rotate-180' : ''}`} />
                    </button>
                    <div className={`transition-all duration-700 ease-in-out overflow-hidden ${expandedCountries['AR'] ? 'max-h-[10000px] opacity-100 mt-8' : 'max-h-0 opacity-0'}`}>
                      {currentArgGroups.map(g => (
                        <div key={g.group} className="mb-16">
                          <span className="font-label text-primary tracking-[0.2em] text-xs font-bold mb-4 block uppercase">— {g.group}</span>
                          <WineCarousel wines={g.wines} tBuyBtn={t.wines.btnBuy} lang={lang} onFichaClick={handleFichaClick} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ESPAÑA */}
                {currentEspGroups.length > 0 && (
                  <div className="mb-8 border-b border-black/5 pb-4">
                    <button 
                      onClick={() => toggleCountry('ES')}
                      className="group flex items-center gap-4 w-full text-left font-headline font-bold text-4xl py-6 hover:text-primary transition-all duration-300"
                    >
                      <span className="font-label text-xl tracking-[0.2em] text-primary transition-colors">ESP</span>
                      {lang === 'es' ? 'España' : 'Spain'}
                      <span className="text-secondary/30 text-2xl font-light">({currentEspGroups.reduce((acc, g) => acc + g.wines.length, 0)})</span>
                      <Icon name="expand_more" className={`ml-auto text-3xl transition-transform duration-500 text-secondary/40 group-hover:text-primary ${expandedCountries['ES'] ? 'rotate-180' : ''}`} />
                    </button>
                    <div className={`transition-all duration-700 ease-in-out overflow-hidden ${expandedCountries['ES'] ? 'max-h-[10000px] opacity-100 mt-8' : 'max-h-0 opacity-0'}`}>
                      {currentEspGroups.map(g => (
                        <div key={g.group} className="mb-16">
                          <span className="font-label text-primary tracking-[0.2em] text-xs font-bold mb-4 block uppercase">— {g.group}</span>
                          <WineCarousel wines={g.wines} tBuyBtn={t.wines.btnBuy} lang={lang} onFichaClick={handleFichaClick} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ESTADOS UNIDOS */}
                {currentUsaGroups.length > 0 && (
                  <div className="mb-8 border-b border-black/5 pb-4">
                    <button 
                      onClick={() => toggleCountry('US')}
                      className="group flex items-center gap-4 w-full text-left font-headline font-bold text-4xl py-6 hover:text-primary transition-all duration-300"
                    >
                      <span className="font-label text-xl tracking-[0.2em] text-primary transition-colors">USA</span>
                      {lang === 'es' ? 'Estados Unidos' : 'United States'}
                      <span className="text-secondary/30 text-2xl font-light">({currentUsaGroups.reduce((acc, g) => acc + g.wines.length, 0)})</span>
                      <Icon name="expand_more" className={`ml-auto text-3xl transition-transform duration-500 text-secondary/40 group-hover:text-primary ${expandedCountries['US'] ? 'rotate-180' : ''}`} />
                    </button>
                    <div className={`transition-all duration-700 ease-in-out overflow-hidden ${expandedCountries['US'] ? 'max-h-[10000px] opacity-100 mt-8' : 'max-h-0 opacity-0'}`}>
                      {currentUsaGroups.map(g => (
                        <div key={g.group} className="mb-16">
                          <span className="font-label text-primary tracking-[0.2em] text-xs font-bold mb-4 block uppercase">— {g.group}</span>
                          <WineCarousel wines={g.wines} tBuyBtn={t.wines.btnBuy} lang={lang} onFichaClick={handleFichaClick} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* MEXICO WINES */}
                {currentMexWinesGroups.length > 0 && (
                  <div className="mb-8 border-b border-black/5 pb-4">
                    <button 
                      onClick={() => toggleCountry('MX')}
                      className="group flex items-center gap-4 w-full text-left font-headline font-bold text-4xl py-6 hover:text-primary transition-all duration-300"
                    >
                      <span className="font-label text-xl tracking-[0.2em] text-primary transition-colors">MEX</span>
                      {lang === 'es' ? 'México' : 'Mexico'}
                      <span className="text-secondary/30 text-2xl font-light">({currentMexWinesGroups.reduce((acc, g) => acc + g.wines.length, 0)})</span>
                      <Icon name="expand_more" className={`ml-auto text-3xl transition-transform duration-500 text-secondary/40 group-hover:text-primary ${expandedCountries['MX'] ? 'rotate-180' : ''}`} />
                    </button>
                    <div className={`transition-all duration-700 ease-in-out overflow-hidden ${expandedCountries['MX'] ? 'max-h-[10000px] opacity-100 mt-8' : 'max-h-0 opacity-0'}`}>
                      {currentMexWinesGroups.map(g => (
                        <div key={g.group} className="mb-16">
                          <span className="font-label text-primary tracking-[0.2em] text-xs font-bold mb-4 block uppercase">— {g.group}</span>
                          <WineCarousel wines={g.wines} tBuyBtn={t.wines.btnBuy} lang={lang} onFichaClick={handleFichaClick} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* MEXICO DESTILADOS */}
                {currentMexDestiladosGroups.length > 0 && (
                  <div className="mb-8 border-b border-black/5 pb-4">
                    <button 
                      onClick={() => toggleCountry('MX_DEST')}
                      className="group flex items-center gap-4 w-full text-left font-headline font-bold text-4xl py-6 hover:text-primary transition-all duration-300"
                    >
                      <span className="font-label text-xl tracking-[0.2em] text-primary transition-colors">MEX</span>
                      {lang === 'es' ? 'Destilados México' : 'Mexican Spirits'}
                      <span className="text-secondary/30 text-2xl font-light">({currentMexDestiladosGroups.reduce((acc, g) => acc + g.wines.length, 0)})</span>
                      <Icon name="expand_more" className={`ml-auto text-3xl transition-transform duration-500 text-secondary/40 group-hover:text-primary ${expandedCountries['MX_DEST'] ? 'rotate-180' : ''}`} />
                    </button>
                    <div className={`transition-all duration-700 ease-in-out overflow-hidden ${expandedCountries['MX_DEST'] ? 'max-h-[10000px] opacity-100 mt-8' : 'max-h-0 opacity-0'}`}>
                      {currentMexDestiladosGroups.map(g => (
                        <div key={g.group} className="mb-16">
                          <span className="font-label text-primary tracking-[0.2em] text-xs font-bold mb-4 block uppercase">— {g.group}</span>
                          <WineCarousel wines={g.wines} tBuyBtn={t.wines.btnBuy} lang={lang} onFichaClick={handleFichaClick} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>
    </>
  );

  const secDondeComprar = (
    <>
            {/* Ancla histórica: la navegación sigue apuntando a #distribuidores */}
            <div id="distribuidores" />
            <section id="donde-comprar" className="py-20 md:py-32 bg-white">
              <div className="max-w-7xl mx-auto px-8">
                <div className="text-center mb-16">
                  <span className="font-label text-primary tracking-[0.3em] text-[10px] font-bold mb-6 block uppercase">{lang === 'es' ? 'Red Comercial' : 'Commercial Network'}</span>
                  <DondeHeading className="font-headline font-bold text-5xl text-secondary mb-6 italic">{t.distribuidores.title}</DondeHeading>
                  <p className="text-on-surface-variant max-w-2xl mx-auto text-lg">{t.distribuidores.desc}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4 max-w-5xl mx-auto">
                  {t.distribuidores.list.map((dist: any, index: number) => {
                    const isLink = dist.website && dist.website !== "#" && dist.website !== "";
                    const extra = whereToBuy.find(w => w.name === dist.name);
                    const zone = extra ? (lang === 'es' ? extra.zoneEs : extra.zoneEn) : '';
                    const contact = extra?.contact || '';
                    const isExternalContact = /^https?:/i.test(contact);
                    return (
                    <div
                      key={index}
                      className="group flex items-center justify-between gap-4 border-b border-black/5 py-4 transition-colors hover:border-black/20"
                    >
                      <a
                        href={isLink ? dist.website : undefined}
                        target={isLink ? "_blank" : undefined}
                        rel={isLink ? "noopener noreferrer" : undefined}
                        className={`flex items-center gap-6 min-w-0 ${isLink ? 'cursor-pointer' : 'cursor-default pointer-events-none'}`}
                      >
                        {dist.logo ? (
                          <div className="w-20 h-20 bg-white border border-black/5 flex items-center justify-center rounded-full shadow-sm overflow-hidden p-3 flex-shrink-0">
                            <img
                              src={dist.logo}
                              alt={dist.name}
                              className="w-full h-full object-contain mix-blend-multiply"
                              onError={(e) => { e.currentTarget.parentElement!.style.display = 'none'; }}
                            />
                          </div>
                        ) : (
                          <div className="w-20 h-20 flex items-center justify-center bg-black/5 rounded-full flex-shrink-0">
                             <Icon name="store" className="text-black/30 text-[32px]" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <h3 className={`font-headline font-bold text-xl text-secondary transition-colors ${isLink ? 'group-hover:text-primary' : ''}`}>{dist.name}</h3>
                          {zone && (
                            <p className="text-on-surface-variant text-xs mt-1 truncate">
                              <span className="font-bold uppercase tracking-widest text-[9px] text-primary">{t.distribuidores.zoneLbl}:</span> {zone}
                            </p>
                          )}
                        </div>
                      </a>
                      <div className="flex items-center gap-4 flex-shrink-0">
                        {contact && (
                          <a
                            href={contact}
                            target={isExternalContact ? "_blank" : undefined}
                            rel={isExternalContact ? "noopener noreferrer" : undefined}
                            className="border-2 border-black/10 text-secondary font-bold tracking-widest uppercase text-[10px] px-4 py-2 rounded-full hover:border-primary hover:text-primary transition-colors whitespace-nowrap"
                          >
                            {t.distribuidores.contactBtn}
                          </a>
                        )}
                        {isLink && <Icon name="open_in_new" className="text-black/20 group-hover:text-primary transition-colors text-[18px]" />}
                      </div>
                    </div>
                  )})}
                </div>
              </div>
            </section>
    </>
  );

  const secContacto = (
    <>
            {/* Landing Page Contacto Inbound & Distribuidores */}
            <section className="py-16 md:py-24 bg-secondary">
              <div className="max-w-7xl mx-auto px-6 md:px-8">
                <div className="bg-white grid grid-cols-1 md:grid-cols-2 gap-0 overflow-hidden shadow-2xl rounded-3xl" id="contacto">
                  {/* Información Distribuidores */}
                  <div className="p-10 md:p-20 bg-primary flex flex-col justify-center min-h-[350px]">
                    <Icon name="handshake" className="text-white/50 text-5xl mb-8" />
                    <ContactoHeading className="font-headline font-bold text-4xl md:text-5xl text-white mb-6 leading-tight italic">{t.cta.c2Title}</ContactoHeading>
                    <p className="text-white/90 text-lg md:text-xl max-w-md leading-relaxed">{t.cta.c2Desc}</p>
                    <p className="text-white/80 text-sm mt-8 tracking-wide">
                      {lang === 'es' ? 'O escríbenos directo:' : 'Or email us directly:'}{' '}
                      <a href="mailto:raulrivas@hbimports.mx" className="text-white font-bold underline underline-offset-4 hover:text-white/70 transition-colors break-all">raulrivas@hbimports.mx</a>
                    </p>
                  </div>

                  {/* Formulario */}
                  <div className="p-10 md:p-20 bg-white flex flex-col justify-center relative">
                    <form onSubmit={handleFormSubmit} className="flex flex-col gap-8">
                      <div>
                        <label className="block text-secondary font-bold tracking-widest uppercase text-[10px] mb-2">{t.cta.fBizType} <span className="text-primary">*</span></label>
                        <select
                          name="TipoNegocio"
                          required
                          defaultValue=""
                          className="w-full border-b border-black/20 pb-3 focus:outline-none focus:border-primary transition-colors bg-transparent text-secondary cursor-pointer"
                        >
                          <option value="" disabled>{t.cta.fBizTypePh}</option>
                          {t.cta.fBizOptions.map((opt: string) => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                          <label className="block text-secondary font-bold tracking-widest uppercase text-[10px] mb-2">{t.cta.fContactName} <span className="text-primary">*</span></label>
                          <input type="text" name="Nombre" className="w-full border-b border-black/20 pb-3 focus:outline-none focus:border-primary transition-colors bg-transparent text-secondary placeholder-black/20" placeholder={lang === 'es' ? 'Ej. Juan Pérez' : 'E.g. John Smith'} required />
                        </div>
                        <div>
                          <label className="block text-secondary font-bold tracking-widest uppercase text-[10px] mb-2">{t.cta.fCompany}</label>
                          <input type="text" name="Empresa" className="w-full border-b border-black/20 pb-3 focus:outline-none focus:border-primary transition-colors bg-transparent text-secondary placeholder-black/20" placeholder={lang === 'es' ? 'Ej. Vinos S.A. de C.V.' : 'E.g. Fine Wines Inc.'} />
                        </div>
                      </div>
                  
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                          <label className="block text-secondary font-bold tracking-widest uppercase text-[10px] mb-2">{t.cta.fLocation}</label>
                          <input type="text" name="Ubicacion" className="w-full border-b border-black/20 pb-3 focus:outline-none focus:border-primary transition-colors bg-transparent text-secondary placeholder-black/20" placeholder={lang === 'es' ? 'Ej. Monterrey, NL' : 'E.g. Monterrey, NL'} />
                        </div>
                        <div>
                          <label className="block text-secondary font-bold tracking-widest uppercase text-[10px] mb-2">{t.cta.fPhone} <span className="text-primary">*</span></label>
                          <input type="tel" name="Teléfono" className="w-full border-b border-black/20 pb-3 focus:outline-none focus:border-primary transition-colors bg-transparent text-secondary placeholder-black/20" placeholder={lang === 'es' ? 'Ej. 55 1234 5678' : 'E.g. 55 1234 5678'} required />
                        </div>
                      </div>

                      <div>
                        <label className="block text-secondary font-bold tracking-widest uppercase text-[10px] mb-2">{t.cta.fEmail} <span className="text-primary">*</span></label>
                        <input type="email" name="Correo" className="w-full border-b border-black/20 pb-3 focus:outline-none focus:border-primary transition-colors bg-transparent text-secondary placeholder-black/20" placeholder={lang === 'es' ? 'contacto@tuempresa.com' : 'contact@yourcompany.com'} required />
                      </div>
                  
                      <div>
                        <label className="block text-secondary font-bold tracking-widest uppercase text-[10px] mb-2">{t.cta.fMsg}</label>
                        <textarea name="Mensaje" rows={2} className="w-full border-b border-black/20 pb-3 focus:outline-none focus:border-primary transition-colors bg-transparent text-secondary resize-none placeholder-black/20" placeholder={lang === 'es' ? 'Háblanos sobre tu capacidad de distribución y zonas de interés...' : 'Tell us about your distribution capacity and areas of interest...'}></textarea>
                      </div>
                  
                      <button type="submit" disabled={formState === 'loading' || formState === 'success'} className="bg-black text-white px-8 py-5 mt-2 font-bold uppercase tracking-widest text-[10px] md:text-xs hover:bg-primary transition-all w-fit flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed">
                        {formState === 'loading' ? (lang === 'es' ? 'Enviando...' : 'Sending...') : formState === 'success' ? (lang === 'es' ? '¡Enviado!' : 'Sent!') : t.cta.c2Btn}
                        {formState === 'idle' && <Icon name="send" className="text-sm" />}
                        {formState === 'success' && <Icon name="check_circle" className="text-sm" />}
                      </button>

                      {formState === 'error' && (
                        <span className="text-primary text-xs font-bold mt-2 font-label uppercase">{lang === 'es' ? 'Hubo un error, por favor intenta nuevamente.' : 'Something went wrong, please try again.'}</span>
                      )}

                      <p className="text-on-surface-variant/70 text-xs italic leading-relaxed border-t border-black/5 pt-4">
                        {t.cta.producerNote}
                      </p>
                    </form>
                    <img src="/logo.png" alt="HB Imports México" className="absolute bottom-10 right-10 w-24 md:w-32 opacity-20 pointer-events-none mix-blend-multiply" />
                  </div>
                </div>
              </div>
            </section>
    </>
  );


  return (
    <>
      {/* Mini-modal opcional de lead al descargar fichas (inactivo mientras LEAD_CAPTURE_ENABLED = false) */}
      {LEAD_CAPTURE_ENABLED && leadPrompt && (
        <div
          className="fixed inset-0 z-[900] bg-black/50 backdrop-blur-sm flex items-center justify-center px-6"
          onClick={() => setLeadPrompt(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="lead-modal-title"
            className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 md:p-10 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="font-label text-[9px] text-primary font-bold tracking-[0.3em] uppercase mb-3 block">{leadPrompt.wine}</span>
            <h3 id="lead-modal-title" className="font-headline font-bold text-2xl md:text-3xl italic text-secondary mb-3">{t.leadModal.title}</h3>
            <p className="font-body text-on-surface-variant text-sm leading-relaxed mb-6">{t.leadModal.desc}</p>
            <input
              type="email"
              autoFocus
              value={leadEmail}
              onChange={(e) => { setLeadEmail(e.target.value); setLeadError(false); }}
              onKeyDown={(e) => { if (e.key === 'Enter') finishFichaDownload(true); }}
              placeholder={t.leadModal.ph}
              className="w-full border-b-2 border-black/15 focus:border-primary transition-colors pb-3 mb-2 text-center text-secondary placeholder-black/25 outline-none bg-transparent"
            />
            {leadError && (
              <p className="text-primary text-[11px] font-bold uppercase tracking-wider mb-2" role="alert">{t.leadModal.invalid}</p>
            )}
            <div className="flex flex-col sm:flex-row gap-3 justify-center mt-6">
              <button
                onClick={() => finishFichaDownload(true)}
                className="bg-[#B21F24] text-white font-bold tracking-widest uppercase text-[10px] px-6 py-4 rounded-full hover:bg-secondary transition-colors cursor-pointer"
              >
                {t.leadModal.send}
              </button>
              <button
                onClick={() => finishFichaDownload(false)}
                className="border-2 border-black/10 text-secondary font-bold tracking-widest uppercase text-[10px] px-6 py-4 rounded-full hover:border-secondary transition-colors cursor-pointer"
              >
                {t.leadModal.only}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TopNavBar - Modern Floating Pill Style */}
      <nav className="fixed top-2 left-2 right-2 md:top-4 md:left-4 md:right-4 z-50 bg-white/95 backdrop-blur-xl border border-gray-100/50 shadow-lg rounded-3xl transition-all duration-500 max-w-7xl md:mx-auto">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 lg:px-8 h-20">
          
          {/* Logo Section */}
          <a href="#" className="flex items-center relative h-full w-[140px] lg:w-[160px] group outline-none">
            <img
              alt="HB Imports México"
              className="absolute left-0 top-1/2 -translate-y-1/2 w-full scale-[1.3] origin-left object-contain"
              src="/logo.png"
            />
          </a>

          {/* Desktop Menu */}
          <div className="hidden lg:flex items-center gap-6 xl:gap-10">
            {[
              { href: "#marcas", label: t.nav.brands },
              { href: "#catalogo", label: t.nav.catalog },
              { href: "#distribuidores", label: t.nav.distribution },
              { href: "#contacto", label: t.nav.contact },
              { href: "#historia", label: t.nav.history }
            ].map((link, i) => (
              <a key={i} className="relative text-[11px] font-bold font-nav tracking-[0.2em] text-secondary/60 hover:text-primary uppercase transition-colors duration-300 group py-1" href={link.href}>
                {link.label}
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-0 h-[2px] bg-primary transition-all duration-300 group-hover:w-full opacity-0 group-hover:opacity-100"></span>
              </a>
            ))}
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center gap-2 lg:gap-5">
            <div className="hidden sm:flex items-center gap-[6px] bg-gray-50 px-3 py-1.5 rounded-full border border-gray-100">
              <button onClick={() => setLang('es')} className={`text-[10px] font-bold font-label tracking-[0.2em] transition-colors duration-300 px-2 py-1 rounded-full ${lang === 'es' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-400 hover:text-gray-600'}`}>ES</button>
              <button onClick={() => setLang('en')} className={`text-[10px] font-bold font-label tracking-[0.2em] transition-colors duration-300 px-2 py-1 rounded-full ${lang === 'en' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-400 hover:text-gray-600'}`}>EN</button>
            </div>
            <div className="relative flex items-center">
              {isSearchOpen && (
                <input 
                  type="text" 
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && searchQuery) {
                      document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                  placeholder={lang === 'es' ? 'BUSCAR...' : 'SEARCH...'}
                  className="absolute right-12 w-48 md:w-64 bg-white border border-gray-200 rounded-full px-4 py-2 text-[16px] md:text-[10px] font-bold font-label tracking-[0.2em] uppercase text-secondary focus:outline-none focus:border-primary shadow-lg"
                />
              )}
              <button 
                onClick={() => {
                  if (isSearchOpen && !searchQuery) setIsSearchOpen(false);
                  else if (!isSearchOpen) setIsSearchOpen(true);
                  if (isSearchOpen && searchQuery) {
                    document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
                  }
                }} 
                className={`w-10 h-10 flex items-center justify-center rounded-full transition-colors ${isSearchOpen ? 'text-primary bg-primary/10' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}
              >
                <Icon name={isSearchOpen && searchQuery ? 'arrow_forward' : 'search'} className="text-[20px]" />
              </button>
              {isSearchOpen && (
                <button onClick={() => { setIsSearchOpen(false); setSearchQuery(''); }} className="absolute -bottom-8 right-2 text-[9px] text-gray-400 font-bold uppercase tracking-widest hover:text-primary">
                  {lang === 'es' ? 'Cerrar' : 'Close'}
                </button>
              )}
            </div>
            {/* Mobile Menu Toggle */}
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-gray-50 hover:text-gray-900 rounded-full transition-colors lg:hidden">
              <Icon name={isMenuOpen ? 'close' : 'menu'} className="text-[24px]" />
            </button>
          </div>
        </div>
      </nav>

        {/* Mobile menu dropdown */}
        {isMenuOpen && (
          <div className="lg:hidden fixed top-24 right-2 sm:right-4 w-[280px] bg-white/95 backdrop-blur-xl border border-black/5 shadow-2xl rounded-3xl flex flex-col items-start p-8 gap-6 z-40 animate-in fade-in zoom-in-95 duration-200">
            {[
              { href: "#marcas", label: t.nav.brands },
              { href: "#catalogo", label: t.nav.catalog },
              { href: "#distribuidores", label: t.nav.distribution },
              { href: "#contacto", label: t.nav.contact },
              { href: "#historia", label: t.nav.history }
            ].map((link, i) => (
              <a key={i} onClick={() => setIsMenuOpen(false)} className="font-nav font-bold text-sm text-secondary uppercase tracking-[0.15em] hover:text-primary transition-colors hover:translate-x-1 transform duration-300 w-full" href={link.href}>
                {link.label}
              </a>
            ))}
            
            {/* Mobile language switch */}
            <div className="sm:hidden flex items-center gap-4 font-label text-xs tracking-[0.2em] font-bold mt-2 pt-6 border-t border-black/10 w-full justify-start">
              <button 
                onClick={() => { setLang('es'); setIsMenuOpen(false); }} 
                className={`${lang === 'es' ? 'text-primary' : 'text-secondary hover:text-primary'} transition-colors`}
              >
                ES
              </button>
              <span className="text-secondary/50">|</span>
              <button 
                onClick={() => { setLang('en'); setIsMenuOpen(false); }} 
                className={`${lang === 'en' ? 'text-primary' : 'text-secondary hover:text-primary'} transition-colors`}
              >
                EN
              </button>
            </div>
          </div>
        )}

      <main>
        {section && <div className="pt-28" />}
        {section === 'catalogo' && secCatalogo}
        {section === 'distribuidores' && secDondeComprar}
        {section === 'contacto' && secContacto}
        {!section && (
          <>
            {/* Hero Section */}
            <section className="relative min-h-[100svh] flex items-center overflow-hidden pt-32 pb-24">
              <div className="absolute inset-0 z-0">
                <img
                   className="w-full h-full object-cover"
                   data-alt="Viñedo principal HB Imports"
                   src="/images/vineyard_hero_hd.png"
                   alt="Hero Vineyard Mountains"
                 />
                <div className="absolute inset-0 hero-gradient"></div>
              </div>
              <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-8 w-full">
                <div className="max-w-3xl">
                  <span className="inline-block mb-4 md:mb-6 text-white font-label tracking-[0.4em] text-[10px] md:text-xs uppercase font-bold">{t.hero.label}</span>
                  <h1 className="font-headline font-bold text-5xl sm:text-6xl md:text-7xl lg:text-8xl text-white mb-6 md:mb-8 leading-[1.05] tracking-tight">{t.hero.title}</h1>
                  <p className="text-white/90 text-base sm:text-lg md:text-xl mb-8 md:mb-12 max-w-lg leading-relaxed font-light">
                    {t.hero.subtitle}
                  </p>
                  <div className="flex flex-wrap gap-6">
                    <a href="#donde-comprar" className="bg-primary text-white px-10 py-5 font-bold uppercase tracking-widest text-xs hover:bg-black transition-all inline-block">
                      {t.hero.btnBuyers}
                    </a>
                    <a href="#contacto" className="border border-white text-white px-10 py-5 font-bold uppercase tracking-widest text-xs hover:bg-white hover:text-black transition-all backdrop-blur-sm inline-block">
                      {t.hero.btnDistribute}
                    </a>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        {/* Marcas y Recursos Audiovisuales */}
        <section id="marcas" className="py-32 bg-white">
          <div className="max-w-7xl mx-auto px-8">
            <div className="flex flex-col md:flex-row justify-between items-end mb-20 gap-8">
              <div className="max-w-xl">
                <span className="font-label text-primary tracking-[0.3em] text-xs font-bold mb-6 block uppercase">{lang === 'es' ? 'Recursos Informativos' : 'Resource Center'}</span>
                <h2 className="font-headline font-bold text-5xl text-secondary mb-6 italic">{t.brands.title}</h2>
                {t.brands.desc && <p className="text-on-surface-variant leading-relaxed text-lg">{t.brands.desc}</p>}
              </div>
              <a className="text-primary font-bold uppercase tracking-widest text-xs flex items-center gap-2 border-b-2 border-primary/20 pb-1 hover:border-primary transition-all" href="/catalogo">
                {t.brands.viewAll} <Icon name="arrow_forward" className="text-sm" />
              </a>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Brand 2: Hispano Bodegas (Now Extra Large & First) */}
              <a href={t.brands.b2Link} target="_blank" rel="noopener noreferrer" className="md:col-span-8 group relative h-[400px] md:h-[480px] overflow-hidden bg-[#0a0a0a] editorial-shadow block rounded-3xl shadow-2xl shadow-black/20 border border-black/5">
                <div className="absolute top-6 right-6 w-8 h-6 rounded-sm shadow-xl border border-black/10 overflow-hidden z-20">
                  <img src={getFlagUrl('ESP')} alt="Spain" className="w-full h-full object-cover opacity-90" />
                </div>
                <img
                  className="absolute left-0 top-0 w-full h-full object-cover opacity-80 transition-transform duration-1000 group-hover:scale-105 [mask-image:linear-gradient(to_right,black_30%,transparent_70%)]"
                  src="/images/valdelacierva_card.jpg"
                  alt="Bodega Valdelacierva"
                />
                <img
                  className="w-full h-full object-contain object-right opacity-90 transition-transform duration-1000 group-hover:scale-105 relative z-10"
                  data-alt="12 Linajes IG Official Photo"
                  src="/images/12-linajes-ig.jpg"
                  alt="12 Linajes Hispano Bodegas Instagram Photo"
                />
                <div className="absolute inset-0 z-20 bg-gradient-to-r from-black/95 via-black/80 to-transparent p-6 md:p-12 flex flex-col justify-center pointer-events-none">
                  <span className="flex items-center gap-2 text-primary font-bold text-[10px] tracking-[0.3em] mb-2 uppercase"><Icon name="open_in_new" className="text-xs" /> {t.brands.b2Country}</span>
                  <h3 className="text-white font-headline font-bold text-4xl md:text-5xl mb-4 group-hover:text-primary transition-colors leading-tight break-words" style={{ textShadow: '0px 4px 16px rgba(0,0,0,0.9)' }}>{t.brands.b2Brand}</h3>
                  {t.brands.b2Desc && <p className="text-white/80 max-w-sm leading-relaxed text-lg italic opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-x-4 group-hover:translate-x-0">{t.brands.b2Desc}</p>}
                </div>
              </a>

              {/* Brand 3: DNA Vineyards */}
              <a href={t.brands.b3Link} target="_blank" rel="noopener noreferrer" className="md:col-span-4 group relative h-[400px] md:h-[480px] overflow-hidden bg-[#0a0a0a] editorial-shadow block rounded-3xl shadow-2xl shadow-black/20 border border-black/5">
                <div className="absolute top-6 right-6 w-8 h-6 rounded-sm shadow-xl border border-black/10 overflow-hidden z-40">
                  <img src={getFlagUrl('USA')} alt="USA" className="w-full h-full object-cover opacity-90" />
                </div>
                
                <img
                  className="absolute left-0 top-0 w-full h-full object-cover opacity-90 transition-transform duration-1000 group-hover:scale-105 z-0"
                  src="/images/dna%20cabsav.jpeg"
                  alt="DNA Vineyards"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent z-10 pointer-events-none"></div>

                <div className="absolute inset-0 p-10 flex flex-col justify-end z-40 pointer-events-none">
                  <span className="flex items-center gap-2 text-primary font-bold text-[10px] tracking-[0.3em] mb-2 uppercase"><Icon name="open_in_new" className="text-xs" /> {t.brands.b3Country}</span>
                  <h3 className="text-white font-headline font-bold text-3xl group-hover:text-primary transition-colors" style={{ textShadow: '0px 4px 16px rgba(0,0,0,0.9)' }}>{t.brands.b3Brand}</h3>
                </div>
              </a>

              {/* Brand 4: Lapis Luna */}
              <a href={t.brands.b4Link} target="_blank" rel="noopener noreferrer" className="md:col-span-4 group relative h-[400px] md:h-[480px] overflow-hidden bg-secondary editorial-shadow block rounded-3xl shadow-2xl shadow-black/20 border border-black/5">
                <div className="absolute top-6 right-6 w-8 h-6 rounded-sm shadow-xl border border-black/10 overflow-hidden z-20">
                  <img src={getFlagUrl('USA')} alt="USA" className="w-full h-full object-cover opacity-90" />
                </div>
                <img
                  className="w-full h-full object-cover opacity-80 transition-transform duration-1000 group-hover:scale-105"
                  data-alt="Lapis Luna Wine Bottles Artwork"
                  src="https://static.wixstatic.com/media/1b2937_3274ff7275bd4d2585233723ec520a9a~mv2.jpeg/v1/fill/w_1920,h_1080,q_90/1b2937_3274ff7275bd4d2585233723ec520a9a~mv2.jpeg"
                  alt="Lapis Luna Beautiful Artwork"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 to-transparent p-10 flex flex-col justify-end">
                  <span className="flex items-center gap-2 text-primary font-bold text-[10px] tracking-[0.3em] mb-2 uppercase"><Icon name="open_in_new" className="text-xs" /> {t.brands.b4Country}</span>
                  <h3 className="text-white font-headline font-bold text-3xl group-hover:text-primary transition-colors">{t.brands.b4Brand}</h3>
                </div>
              </a>

              {/* Brand 1: Pascual Toso */}
              <a href={t.brands.b1Link} target="_blank" rel="noopener noreferrer" className="md:col-span-8 group relative h-[400px] md:h-[480px] overflow-hidden bg-secondary editorial-shadow block rounded-3xl shadow-2xl shadow-black/20 border border-black/5">
                <div className="absolute top-6 right-6 w-8 h-6 rounded-sm shadow-xl border border-black/10 overflow-hidden z-20">
                  <img src={getFlagUrl('ARG')} alt="Argentina" className="w-full h-full object-cover opacity-90" />
                </div>
                <img
                   className="w-full h-full object-cover opacity-80 transition-transform duration-1000 group-hover:scale-105"
                   data-alt="Pascual Toso Lifestyle Bottle Shot"
                   src="https://www.quintessentialwines.com/wp-content/uploads/2024/12/pascual-toso-reserva-malbec-nv-beauty-food-landscape-scaled.jpg"
                   alt="Pascual Toso Mendoza Vineyard"
                 />
                 <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent p-10 flex flex-col justify-end">
                  <span className="flex items-center gap-2 text-primary font-bold text-[10px] tracking-[0.3em] mb-2 uppercase"><Icon name="open_in_new" className="text-xs" /> {t.brands.b1Country}</span>
                  <h3 className="text-white font-headline font-bold text-3xl mb-2 flex items-center gap-2 group-hover:text-primary transition-colors">{t.brands.b1Brand}</h3>
                  {t.brands.b1Desc && <p className="text-white/80 max-w-md text-sm opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-y-4 group-hover:translate-y-0">{t.brands.b1Desc}</p>}
                </div>
              </a>
            </div>
          </div>
        </section>

        {/* Mapa 3D */}
        <section className="py-24 bg-surface border-y border-black/5 relative z-10 overflow-hidden">
          <div className="max-w-7xl mx-auto px-8 relative">
            <div className="text-center mb-16">
              <span className="font-label text-primary font-bold tracking-[0.2em] uppercase text-xs mb-4 block">{lang === 'es' ? 'Presencia Global' : 'Global Presence'}</span>
              <h2 className="font-headline font-bold text-5xl mb-6 italic">{lang === 'es' ? 'Nuestros Orígenes' : 'Our Origins'}</h2>
              <p className="text-on-surface-variant max-w-2xl mx-auto text-lg">{lang === 'es' ? 'Explora en el globo terráqueo interactivo los diferentes países desde donde seleccionamos y traemos nuestros vinos a México.' : 'Explore on the interactive globe the different countries from where we select and bring our wines to Mexico.'}</p>
            </div>
            
            <div className="relative shadow-2xl rounded-2xl overflow-hidden border border-black/10 bg-[#000508] transform transition-all duration-700 hover:shadow-primary/10">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.05)_0%,rgba(0,0,0,0)_80%)] pointer-events-none"></div>
              <GlobeMap />
            </div>
          </div>
        </section>

        {section !== 'catalogo' && secCatalogo}

        {/* Presentación: Historia y Estadísticas */}
        {/* Nuestros Distribuidores Oficiales */}
        {section !== 'distribuidores' && secDondeComprar}

        {section !== 'contacto' && secContacto}

        <section id="historia" className="py-32 bg-white relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-8 relative z-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-24 items-center">
              <div className="relative mx-auto max-w-sm md:max-w-none">
                <div className="aspect-[4/5] bg-surface-container-high overflow-hidden shadow-2xl">
                  <img
                    className="w-full h-full object-cover"
                    src="https://www.hispanobodegas.com/wp-content/uploads/2019/06/Home_Gormaz.jpg"
                    alt="Viñedo Hispano Bodegas"
                  />
                </div>
                <div className="absolute -bottom-12 -right-12 w-48 md:w-64 aspect-square bg-primary p-6 md:p-8 flex flex-col justify-center text-center hidden md:flex">
                  <span className="text-white text-4xl md:text-5xl font-headline font-bold mb-2">{t.story.yearsNum}</span>{' '}
                  <span className="text-white/90 font-label text-[10px] tracking-[0.3em] uppercase font-bold">{t.story.yearsLbl}</span>
                </div>
              </div>
              <div>
                <span className="font-label text-primary tracking-[0.3em] text-xs font-bold mb-6 block uppercase">{t.story.bridge}</span>
                <h2 className="font-headline font-bold text-5xl text-secondary mb-8 leading-tight italic">{t.story.title}</h2>
                <p className="text-on-surface-variant text-lg mb-8 leading-relaxed">
                  {t.story.desc}
                </p>
                <ul className="space-y-6 mb-12">
                  <li className="flex items-center gap-5 text-secondary">
                    <Icon name="verified" className="text-primary font-bold" />
                    <span className="font-bold tracking-tight uppercase text-xs">{t.story.f1}</span>
                  </li>
                  <li className="flex items-center gap-5 text-secondary">
                    <Icon name="thermostat" className="text-primary font-bold" />
                    <span className="font-bold tracking-tight uppercase text-xs">{t.story.f2}</span>
                  </li>
                  <li className="flex items-center gap-5 text-secondary">
                    <Icon name="handshake" className="text-primary font-bold" />
                    <span className="font-bold tracking-tight uppercase text-xs">{t.story.f3}</span>
                  </li>
                </ul>
                <button className="bg-secondary text-white px-10 py-5 font-bold uppercase tracking-widest text-xs hover:bg-primary transition-all">
                  {t.story.btn}
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <SiteFooter lang={lang} />
    </>
  );
}
