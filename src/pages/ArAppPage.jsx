import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Camera,
  Code2,
  Compass,
  HeartPulse,
  Info,
  Layers,
  Loader,
  Maximize2,
  Minimize2,
  RefreshCw,
  Scissors,
  ShieldCheck,
  TriangleAlert,
  Users,
  Volume2,
} from 'lucide-react';
import { AR_APP_SOURCE } from '../data/arApp.js';
import { useI18n } from '../i18n.jsx';

const SLOW_LOAD_MS = 12000;

const CAPABILITIES = [
  {
    Icon: Layers,
    title: '3D Anatomi Sahnesi',
    desc: 'Sistem ve katman bazlı inceleme, derinlik kontrolü ve iki yapıyı yan yana karşılaştırma.',
  },
  {
    Icon: Camera,
    title: 'AR Kamera Lensi',
    desc: 'Kamera görüntüsü üzerinde canlı vücut hizalama ve kamerasız önizleme seçeneği.',
  },
  {
    Icon: Scissors,
    title: 'Cerrahi Simülasyon',
    desc: 'Aspirasyon, kavrama, dikiş ve kesi adımlarıyla uygulamalı cerrahi pratik akışı.',
  },
  {
    Icon: HeartPulse,
    title: 'Kalp Laboratuvarı',
    desc: 'Kalp odacıkları, kapak yapıları ve canlı kan akışı yolculuğu.',
  },
  {
    Icon: Users,
    title: 'Akıllı Sınıf',
    desc: 'Sınıf koduyla derse katılım, paylaşılan karşılaştırma sahnesi ve kanıt görünümü.',
  },
  {
    Icon: Volume2,
    title: 'Sesli Okuma ve Araçlar',
    desc: 'Tarayıcı içi seslendirme, çalışma kartları, belge okuyucu ve QR ile paylaşım.',
  },
];

export default function ArAppPage({ onLibrary }) {
  const { tr } = useI18n();
  const url = AR_APP_SOURCE.url;
  const [loaded, setLoaded] = useState(false);
  const [slow, setSlow] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [pseudoFullscreen, setPseudoFullscreen] = useState(false);
  const [reachable, setReachable] = useState(null);
  const [dismissed, setDismissed] = useState(false);
  const viewer = useRef(null);
  const expanded = fullscreen || pseudoFullscreen;

  useEffect(() => {
    const previous = document.title;
    document.title = `${AR_APP_SOURCE.title} — ${tr('3B ve Artırılmış Gerçeklik Atlası')} · ANATOMİ`;
    return () => { document.title = previous; };
  }, [tr]);

  useEffect(() => {
    setLoaded(false);
    setSlow(false);
    setDismissed(false);
    const timer = setTimeout(() => setSlow(true), SLOW_LOAD_MS);
    return () => clearTimeout(timer);
  }, [reloadKey]);

  useEffect(() => {
    let cancelled = false;
    setReachable(null);
    fetch(url, { mode: 'no-cors', cache: 'no-store', referrerPolicy: 'origin' })
      .then(() => { if (!cancelled) setReachable(true); })
      .catch(() => { if (!cancelled) setReachable(false); });
    return () => { cancelled = true; };
  }, [url, reloadKey]);

  useEffect(() => {
    const sync = () => {
      setFullscreen(Boolean(document.fullscreenElement));
      if (!document.fullscreenElement) setPseudoFullscreen(false);
    };
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  useEffect(() => {
    if (!pseudoFullscreen) return;
    const escape = event => { if (event.key === 'Escape') setPseudoFullscreen(false); };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', escape);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', escape); };
  }, [pseudoFullscreen]);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
      return;
    }
    viewer.current?.requestFullscreen?.()
      .then(() => { setFullscreen(true); setPseudoFullscreen(false); })
      .catch(() => setPseudoFullscreen(value => !value));
  };

  const status = reachable === false ? 'blocked' : loaded ? 'ready' : 'loading';

  return (
    <div className="atlas-page ar-page">
      <div className="atlas-breadcrumb">
        <button onClick={onLibrary}><Compass size={15}/> {tr('Kütüphaneye dön')}</button>
        <span>{tr('3B & AR UYGULAMA')} <i/> {tr('gömülü çalışma stüdyosu')}</span>
      </div>

      <header className="atlas-hero ar-hero">
        <div className="atlas-hero-copy">
          <div className="eyebrow"><span/> {tr('ETKİLEŞİMLİ 3B & AR STÜDYO')} <i>AR</i></div>
          <h1>{AR_APP_SOURCE.title} <em>{tr('3B ve Artırılmış Gerçeklik Atlası')}</em></h1>
          <p className="atlas-lead">{tr('AnatomiAR; 3B anatomi sahnesi, AR kamera lensi, cerrahi simülasyon, kalp laboratuvarı ve akıllı sınıf araçlarını tek çalışma alanında birleştirir. Uygulamayı bu sayfada veya yeni sekmede kullanabilirsin.')}</p>
          <div className="atlas-hero-meta">
            <span><Camera size={13}/> {tr('AR kamera lensi')}</span>
            <span><Scissors size={13}/> {tr('Cerrahi simülasyon')}</span>
            <span><HeartPulse size={13}/> {tr('Kalp laboratuvarı')}</span>
          </div>
        </div>
        <div className="atlas-hero-card ar-hero-card">
          <span className="atlas-hero-card-label">{tr('HAZIRLAYAN')}</span>
          <strong>{AR_APP_SOURCE.title}</strong>
          <small>{AR_APP_SOURCE.author}</small>
          <p>{tr('Kamera tabanlı AR, cerrahi pratik ve akıllı sınıf özellikleri doğrudan uygulama penceresi içinden çalışır.')}</p>
          <a className="ar-repo-link" href={AR_APP_SOURCE.repoUrl} target="_blank" rel="noreferrer">
            <Code2 size={14}/> {tr('GitHub deposu')} <ArrowUpRight size={13}/>
          </a>
        </div>
      </header>

      <div className="atlas-toolbar ar-toolbar">
        <div className="atlas-toolbar-status" role="status" aria-live="polite">
          <span className={`atlas-status ${status}`}>
            <i/>
            {reachable === false
              ? tr('Uygulama penceresi açılamadı')
              : loaded
                ? tr('Görünüm hazır')
                : tr('Uygulama hazırlanıyor…')}
          </span>
          <span className="atlas-toolbar-caption">{tr('Gömülü AnatomiAR stüdyosu')}</span>
        </div>
        <div className="atlas-tools">
          <button
            className="icon-button"
            aria-label={tr('AnatomiAR görünümünü yenile')}
            title={tr('Görünümü yenile')}
            onClick={() => setReloadKey(key => key + 1)}
          >
            <RefreshCw size={17}/>
          </button>
          <button
            className="icon-button"
            aria-label={expanded ? tr('Tam ekrandan çık') : tr('Tam ekran')}
            title={expanded ? tr('Tam ekrandan çık') : tr('Tam ekran')}
            onClick={toggleFullscreen}
          >
            {expanded ? <Minimize2 size={17}/> : <Maximize2 size={17}/>}
          </button>
          <a className="primary-button atlas-open" href={url} target="_blank" rel="noreferrer">
            {tr('Yeni sekmede aç')} <ArrowUpRight size={15}/>
          </a>
        </div>
      </div>

      <div className={`atlas-viewer ar-viewer ${pseudoFullscreen ? 'is-expanded' : ''}`} ref={viewer}>
        {reachable !== false && !loaded && !slow && (
          <div className="atlas-overlay">
            <Loader size={26} className="atlas-spinner"/>
            <p>{tr('Uygulama hazırlanıyor…')}</p>
            <small>{tr('AnatomiAR sunucusuna bağlanılıyor; ilk açılış birkaç saniye sürebilir.')}</small>
          </div>
        )}
        {(reachable === false || (slow && !loaded)) && !dismissed && (
          <div className="atlas-overlay atlas-overlay-slow">
            <TriangleAlert size={25}/>
            <p>{reachable === false ? tr('Gömülü uygulamaya bu ağdan ulaşılamıyor.') : tr('Gömülü görünüm açılmadı gibi görünüyor.')}</p>
            <small>{reachable === false
              ? tr('Alan adı engellenmiş, çevrimdışısın ya da tarayıcı uzantın isteği durdurmuş olabilir. AnatomiAR’ı yeni sekmede açabilirsin; sayfanın geri kalanı normal çalışır.')
              : tr('Ağ engeli, reklam engelleyici veya tarayıcının gizlilik ayarı çerçeveyi bloke edebilir. Uygulamayı yeni sekmede açabilirsin.')}</small>
            <div className="atlas-overlay-actions">
              <a className="primary-button" href={url} target="_blank" rel="noreferrer">
                {tr('Yeni sekmede aç')} <ArrowUpRight size={15}/>
              </a>
              <button className="text-button" onClick={() => { setSlow(false); setReloadKey(key => key + 1); }}>
                <RefreshCw size={15}/> {tr('Yeniden dene')}
              </button>
              <button className="text-button" onClick={() => setDismissed(true)}>
                {tr('Pencereyi yine de göster')}
              </button>
            </div>
          </div>
        )}
        <iframe
          key={reloadKey}
          src={url}
          title={`${AR_APP_SOURCE.title} — ${tr('3B ve Artırılmış Gerçeklik Atlası')}`}
          allow="camera; microphone; fullscreen; xr-spatial-tracking; gyroscope; accelerometer; clipboard-write"
          allowFullScreen
          onLoad={() => { setLoaded(true); setSlow(false); }}
        />
        {pseudoFullscreen && (
          <button className="atlas-exit-fullscreen" onClick={() => setPseudoFullscreen(false)}>
            <Minimize2 size={16}/> {tr('Tam ekrandan çık')}
          </button>
        )}
      </div>

      <div className="atlas-inline-note ar-inline-note">
        <Info size={15}/>
        <span>{tr('AR kamera lensi için tarayıcında kamera izni vermen gerekir. Gömülü görünümde kamera erişimi kısıtlanırsa üstteki “{open}” düğmesiyle AnatomiAR’ı doğrudan yeni sekmede açabilirsin.', { open: tr('Yeni sekmede aç') })}</span>
      </div>

      <section className="ar-capabilities" aria-label={tr('Öne çıkan modüller')}>
        <div className="ar-capabilities-head">
          <span className="eyebrow muted">{tr('UYGULAMA MODÜLLERİ')}</span>
          <h2>{tr('Öne çıkan modüller')}</h2>
        </div>
        <div className="ar-capabilities-grid">
          {CAPABILITIES.map(({ Icon, title, desc }) => (
            <article key={title} className="ar-cap-card">
              <span className="ar-cap-icon"><Icon size={18}/></span>
              <h3>{tr(title)}</h3>
              <p>{tr(desc)}</p>
            </article>
          ))}
        </div>
      </section>

      <div className="atlas-source-card ar-disclaimer">
        <ShieldCheck size={19}/>
        <div>
          <strong>{tr('Kaynak ve kullanım')}</strong>
          <p>{tr('AnatomiAR, Muhammet TUĞRUL’un ayrı olarak yayınlanan etkileşimli uygulamasıdır. Tıbbi tanı veya tedavi amacı taşımaz; öğrenme ve pratik çalışma aracıdır.')}</p>
        </div>
        <a className="text-button" href={AR_APP_SOURCE.repoUrl} target="_blank" rel="noreferrer">
          {tr('GitHub deposu')} <ArrowUpRight size={13}/>
        </a>
      </div>
    </div>
  );
}
