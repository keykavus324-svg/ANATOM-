import React, { useCallback, useEffect, useRef, useState } from 'react';
import editionTokens from './editionTokens.json';
import { createRoot } from 'react-dom/client';
import { ArrowUpRight, ArrowRight, BookOpen, Bookmark, Library, LayoutGrid, Search, X, ChevronRight, ChevronLeft, ChevronDown, ExternalLink, GraduationCap, CircleHelp, Menu, PanelLeftClose, FileText, Check, CheckCircle2, Maximize2, Leaf, List, SlidersHorizontal, Mail, MessagesSquare, ShieldCheck, RotateCcw, Rotate3d, ClipboardCheck, Brain, PlayCircle, Timer, Star, MoonStar, SunMedium, Layers3, Presentation, Camera } from 'lucide-react';
import TermSearch from './components/TermSearch';
import SystemBar from './components/SystemBar';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import { useFavorites } from './hooks/useFavorites.js';
import { useReviewQueue } from './hooks/useReviewQueue.js';
import { prefetchVolume } from './data/sectionVolume.js';
import { isRemoteConfigured } from './forum/config.js';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/inter/latin-ext-400.css';
import '@fontsource/inter/latin-ext-500.css';
import '@fontsource/inter/latin-ext-600.css';
import '@fontsource/cormorant-garamond/latin-500-italic.css';
import '@fontsource/cormorant-garamond/latin-ext-500-italic.css';
import '@fontsource/cormorant-garamond/latin-400.css';
import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/cormorant-garamond/latin-600.css';
import '@fontsource/cormorant-garamond/latin-ext-400.css';
import '@fontsource/cormorant-garamond/latin-ext-500.css';
import '@fontsource/cormorant-garamond/latin-ext-600.css';
import { notes, categories, filterNotesList, PROFILE_URL } from './data/data.js';
import AcademicHome from './pages/AcademicHome.jsx';
import AnatomyArt from './pages/AnatomyArt.jsx';
import InstructorPortrait from './components/InstructorPortrait';
import LanguageSwitch from './components/LanguageSwitch';
import { useQuizProgress } from './hooks/useQuizProgress.js';
import YouTubeVideosSection from './components/YouTubeVideosSection.jsx';
import YouTubeSidebarSection from './components/YouTubeSidebarSection.jsx';
import { ATLAS_SOURCE } from './data/atlas.js';
import { AR_APP_SOURCE } from './data/arApp.js';
import { lessons } from './data/lessons.js';
import { courseVideos, formatDuration, totalVideoSeconds } from './content/videos.js';
import { routeFromHash, pageHash, lessonHash, quizHash, examHash, parseExamScope, resetNavFocus } from './routing';
import { LanguageProvider, useI18n, useLocalizedContent } from './i18n.jsx';
import './styles/sectionLab.css';
import './styles/researchLens.css';
import './styles/resources.css';
import './styles/quiz.css';
import './styles/styles.css';
import './styles/features.css';
import './styles/academic.css';
import './styles/lesson.css';
import './components/instructional-figure.css';
import './components/exam-teaching.css';
import './styles/atlas.css';
import './styles/practice.css';
import './styles/videos.css';
import './styles/edition.css';
import './styles/community.css';
import './styles/theme.css';
import './styles/aaa.css';

import SectionLab from './pages/SectionLab.jsx';
import ResearchLens from './pages/ResearchLens.jsx';
import LessonPlanner from './pages/LessonPlanner.jsx';
import AtlasPage from './pages/AtlasPage.jsx';
import ArAppPage from './pages/ArAppPage.jsx';
import PracticePage from './pages/PracticePage.jsx';
import VideosPage from './pages/VideosPage.jsx';
import ReviewPage from './pages/ReviewPage.jsx';
import ResourcesPage from './pages/ResourcesPage.jsx';
import CommunityPage from './pages/CommunityPage.jsx';
import QuizPage from './pages/QuizPage.jsx';
import ExamPage from './pages/ExamPage.jsx';
import LessonPage from './pages/LessonPage.jsx';

function useStoredState(key, initial) {
  const [value, setValue] = useState(() => { try { const data = JSON.parse(localStorage.getItem(key)); return Array.isArray(initial) ? (Array.isArray(data) ? data.filter(id => notes.some(n => n.id === id)) : initial) : (typeof data === 'string' && notes.some(n => n.id === data) ? data : initial); } catch { return initial; } });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Reading remains available when storage is disabled. */ } }, [key, value]);
  return [value, setValue];
}
function Brand({ small = false }) {
  const { tr } = useI18n();
  return <div className={`brand ${small ? 'small' : ''}`}><img className="brand-symbol" src={small ? `${import.meta.env.BASE_URL}brand/anatomi-mark-small.svg` : `${import.meta.env.BASE_URL}brand/anatomi-mark.svg`} alt="" width="44" height="48"/><div>ANATOMİ<span>{tr('AKADEMİK ATLAS')}</span></div></div>;
}
function Dialog({ children, className = '', onClose, label }) {
  const ref = useRef(null);
  useEffect(() => { const dialog = ref.current; dialog.showModal(); const before = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = before; dialog.close(); }; }, []);
  return <dialog ref={ref} className={className} aria-label={label} onCancel={onClose} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>{children}</dialog>;
}

function Reader({ note, bookNotes, onClose, onNavigate, onWeb, saved, toggleSaved, completed, toggleComplete }) {
  const { tr } = useI18n();
  const [loaded, setLoaded] = useState(false);
  const [reload, setReload] = useState(0);
  const reader = useRef(null);
  const index = bookNotes.findIndex(n => n.id === note.id);
  useEffect(() => { setLoaded(false); }, [note.id, reload]);
  return <Dialog className="reader-dialog" label={`${note.title} — ${tr('PDF okuyucu')}`} onClose={onClose}><div className="reader" ref={reader}>
    <header className="reader-header"><div className="reader-title"><span className="reader-icon"><BookOpen size={21}/></span><div><h2>{note.title}</h2><p>{tr('Dr. Öğr. Gör. Bekir Dağdeviren')} <span>· {note.latin}</span></p></div></div><div className="reader-actions"><button className={`icon-button ${saved ? 'is-saved' : ''}`} aria-label={saved ? tr('Kaydedilenlerden kaldır') : tr('Notu kaydet')} title={tr('Notu kaydet')} onClick={() => toggleSaved(note.id)}><Bookmark size={19} fill={saved ? 'currentColor' : 'none'}/></button><button className="icon-button desktop-only" aria-label={tr('Tam ekran')} title={tr('Tam ekran')} onClick={() => { if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); else reader.current.requestFullscreen?.().catch(() => {}); }}><Maximize2 size={19}/></button><button className="icon-button" aria-label={tr('Okuyucuyu kapat')} onClick={onClose}><X size={23}/></button></div></header>
    <div className="reader-format-switch"><span><FileText size={15}/> {tr('Orijinal PDF')}</span><button onClick={() => onWeb(note)}><BookOpen size={15}/> {tr('Sitede oku')} <ArrowRight size={14}/></button></div><div className="reader-access"><span><ShieldCheck size={15}/> {tr('Özgün ders notu · Google Drive üzerinden görüntülenir')}</span><a href={`https://drive.google.com/file/d/${note.id}/view`} target="_blank" rel="noreferrer">{tr('Drive’da aç')} <ExternalLink size={14}/></a></div>
    <div className="pdf-area">{!loaded && <div className="pdf-loading"><span className="spinner"/><p>{tr('Notunuz hazırlanıyor…')}</p><small>{tr('Google Drive okuyucusuna bağlanılıyor.')}</small></div>}<iframe key={`${note.id}-${reload}`} src={`https://drive.google.com/file/d/${note.id}/preview`} title={`${note.title} ${tr('PDF okuyucu')}`} allow="fullscreen" onLoad={() => setLoaded(true)}/></div>
    <div className="reader-help"><span>{tr('Belge açılmıyorsa Google hesabınızla giriş yapmanız veya dosya sahibinden erişim istemeniz gerekebilir.')}</span><button onClick={() => setReload(r => r + 1)}><RotateCcw size={13}/> {tr('Yenile')}</button></div>
    <footer className="reader-footer"><button className="text-button" disabled={index <= 0} onClick={() => onNavigate(bookNotes[index-1])}><ChevronLeft size={17}/> {tr('Önceki not')}</button><button className={`complete-button ${completed ? 'completed' : ''}`} onClick={() => toggleComplete(note.id)}>{completed ? <CheckCircle2 size={17}/> : <Check size={17}/>} {completed ? tr('Okundu olarak işaretlendi') : tr('Okundu olarak işaretle')}</button><button className="text-button" disabled={index === bookNotes.length - 1} onClick={() => onNavigate(bookNotes[index+1])}>{tr('Sonraki not')} <ChevronRight size={17}/></button></footer>
  </div></Dialog>;
}

function NoteCard({ note, saved, completed, onOpen, onWeb, onSave }) {
  const { tr } = useI18n();
  const { categoryLabel } = useLocalizedContent();
  return <article className={`note-card ${note.color}`}><div className="card-visual"><div className="card-annotation"><span>{note.number === 0 ? tr('KAYNAK REHBERİ') : `${tr('DERS')} ${String(note.number).padStart(2, '0')}`}</span><span className="visual-rule"/></div><span className="art-circle"/><AnatomyArt type={note.art}/><span className="latin-label">{note.latin}</span><button className={`bookmark-button ${saved ? 'is-saved' : ''}`} aria-label={tr(saved ? '{title}: kaydedilenlerden kaldır' : '{title}: kaydet', { title: note.title })} aria-pressed={saved} onClick={() => onSave(note.id)}><Bookmark size={17} fill={saved ? 'currentColor' : 'none'}/></button></div><div className="card-content"><div className="card-category">{categoryLabel(note.category)}{completed && <span title={tr('Okundu')}><CheckCircle2 size={14}/> {tr('Okundu')}</span>}</div><h3><button onClick={() => onWeb(note)}>{note.title}</button></h3><p>{note.description}</p><div className="card-bottom dual-card-actions"><button className="card-web-button" onClick={() => onWeb(note)} aria-label={tr('{title}: sitede oku', { title: note.title })}><BookOpen size={14}/> {tr('Sitede oku')} <ArrowRight size={14}/></button><button className="card-pdf-button" onClick={() => onOpen(note)} aria-label={tr('{title}: PDF’yi aç', { title: note.title })}><FileText size={14}/> {tr('PDF’yi aç')} <ArrowUpRight size={14}/></button></div></div></article>;
}

function About({ onBrowse }) {
  const { tr } = useI18n();
  return <section className="about-page"><div className="eyebrow"><span/> {tr('BİLGİNİN ARKASINDAKİ İSİM')}</div><h1>{tr('Bilgiyi paylaşmak,')}<br/><em>{tr('öğrenmeye ilham vermek.')}</em></h1><div className="profile-panel"><InstructorPortrait/><div><span className="eyebrow">{tr('ÖĞRETİM GÖREVLİSİ')}</span><h2>{tr('Dr. Bekir Dağdeviren')}</h2><p>{tr('Fırat Üniversitesi, Sağlık Bilimleri Fakültesi')}<br/>{tr('Fizyoterapi ve Rehabilitasyon Bölümü')}</p><div className="expertise"><GraduationCap size={17}/> {tr('Uzmanlık alanı: Tıp Anatomi')}</div><a className="primary-button" href={PROFILE_URL} target="_blank" rel="noreferrer">{tr('Akademik profilini incele')} <ArrowUpRight size={17}/></a></div></div><div className="about-grid"><article><BookOpen size={25}/><h3>{tr('Özgün notlar, tek bir kütüphane.')}</h3><p>{tr('Bu sitede sunulan 13 PDF (12 ders notu ve kaynak rehberi), Dr. Öğr. Gör. Bekir Dağdeviren’e aittir. Özgün belgeler değiştirilmeden Google Drive üzerinden görüntülenir. “Sitede oku” bölümü, bu kaynaklar temel alınarak yeniden yazılmış konu anlatımları sunar. Açıklamalar, karşılaştırma tabloları, akışlar ve tekrar soruları proje kapsamında hazırlanmıştır; hocanın birebir metni veya onayladığı bir yayın değildir.')}</p><button className="text-button" onClick={onBrowse}>{tr('Ders notlarına göz at')} <ArrowRight size={16}/></button></article><article><Leaf size={25}/><h3>{tr('Öğrenci emeğiyle, öğrenmek için.')}</h3><p>{tr('ANATOMİ, ders materyallerine erişimi kolaylaştırmak amacıyla hazırlanmış bağımsız bir öğrenci projesidir. Fırat Üniversitesi’nin resmî web sitesi değildir; kurumsal onay iddiası taşımaz.')}</p><a className="text-button" href="mailto:bdagdeviren@firat.edu.tr">{tr('Akademik iletişim')} <Mail size={16}/></a></article></div><div className="rights-note"><ShieldCheck size={21}/><p><strong>{tr('Emeğe ve kaynağa saygıyla.')}</strong> {tr('Ders materyallerinin hakları ilgili hak sahiplerine aittir. Özgün PDF’ler yeniden barındırılmaz. Web dersleri, kaynak notlara dayanan özgün anlatımlardır; orijinal slaytların yerine geçirilmez. Yapay zekâ ile üretilmiş kapak çizimleri temsili olup anatomik hata içerebilir; tıbbi referans değildir.')}</p></div></section>;
}

function App() {
  const { tr, lang } = useI18n();
  const { notes: localizedNotes, categoryLabel } = useLocalizedContent();
  const [page, setPage] = useState(() => routeFromHash(window.location.hash).page);
  const [webNote, setWebNote] = useState(() => routeFromHash(window.location.hash).lesson);
  const [selectedQuiz, setSelectedQuiz] = useState(() => routeFromHash(window.location.hash).quiz || null);
  const [examScope, setExamScope] = useState(() => routeFromHash(window.location.hash).exam || parseExamScope(''));
  // One shared attempt history feeds the quiz hub, the mastery map and the exam report.
  const quizProgress = useQuizProgress();
  const [category, setCategory] = useState('Tüm notlar');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('course');
  const [layout, setLayout] = useState('grid');
  const [saved, setSaved] = useStoredState('anatom-saved', []);
  const [completed, setCompleted] = useStoredState('anatom-completed', []);
  const [lastId, setLastId] = useStoredState('anatom-last', '');
  const [lastMode, setLastMode] = useState(() => { try { return localStorage.getItem('anatomi-last-mode') === 'pdf' ? 'pdf' : 'web'; } catch { return 'web'; } });
  useEffect(() => { try { localStorage.setItem('anatomi-last-mode', lastMode); } catch { /* Optional device preference. */ } }, [lastMode]);
  useEffect(() => { if (page === 'lesson' && webNote) { setLastId(webNote.id); setLastMode('web'); } }, [page, webNote]);
  const [activeNote, setActiveNote] = useState(null);
  const [videoLesson, setVideoLesson] = useState(null);
  const [pendingSection, setPendingSection] = useState(null);
  const clearPendingSection = useCallback(() => setPendingSection(null), []);
  const [help, setHelp] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toast, setToast] = useState('');
  const searchRef = useRef(null);
  const allNotes = localizedNotes(notes);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(''), 2400); return () => clearTimeout(timer); }, [toast]);
  // The section lab downloads an 1.1 MB template volume; warm it in the background
  // while the visitor reads the overview so the lab opens without a wait screen.
  useEffect(() => { if (page === 'home') prefetchVolume(); }, [page]);
  useEffect(() => { const listener = e => { if ((e.ctrlKey || e.metaKey) && e.key === 'k' && !document.querySelector('dialog[open]')) { e.preventDefault(); if (!activeNote && !help) { if (page !== 'library' && page !== 'home' && page !== 'saved') navigate('library'); setTimeout(() => searchRef.current?.focus(), 0); } } }; window.addEventListener('keydown', listener); return () => window.removeEventListener('keydown', listener); }, [activeNote, help, page]);
  const navigate = (next, selectedCategory = 'Tüm notlar') => { history.pushState(null, '', pageHash(next)); resetNavFocus(); setPage(next); setSelectedQuiz(null); setPendingSection(null); if (next !== 'videos') setVideoLesson(null); setCategory(selectedCategory); setQuery(''); setMobileOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  useEffect(() => {
    const sync = () => { const route = routeFromHash(window.location.hash); resetNavFocus(); setPage(route.page); setSelectedQuiz(route.quiz || null); setExamScope(route.exam || parseExamScope('')); setWebNote(route.lesson); setPendingSection(null); setActiveNote(null); setMobileOpen(false); window.scrollTo({ top: 0, behavior: 'instant' }); };
    window.addEventListener('popstate', sync); window.addEventListener('hashchange', sync);
    return () => { window.removeEventListener('popstate', sync); window.removeEventListener('hashchange', sync); };
  }, []);
  const openWeb = (note, section = null) => { resetNavFocus(); setLastMode('web'); setActiveNote(null); setPendingSection(section); setWebNote(note); setPage('lesson'); setMobileOpen(false); setLastId(note.id); if (window.location.hash !== lessonHash(note)) history.pushState(null, '', lessonHash(note)); window.scrollTo({ top: 0, behavior: 'instant' }); };
  const openVideos = (note = null) => { setActiveNote(null); navigate('videos'); setVideoLesson(note ? note.number : null); };
  const openVideoFromLesson = note => { openVideos(note); };
  const openAtlas = () => { resetNavFocus(); setActiveNote(null); setWebNote(null); setPendingSection(null); setPage('atlas'); setMobileOpen(false); if (window.location.hash !== pageHash('atlas')) history.pushState(null, '', pageHash('atlas')); window.scrollTo({ top: 0, behavior: 'instant' }); };
  const openAr = () => { resetNavFocus(); setActiveNote(null); setWebNote(null); setPendingSection(null); setPage('ar'); setMobileOpen(false); if (window.location.hash !== pageHash('ar')) history.pushState(null, '', pageHash('ar')); window.scrollTo({ top: 0, behavior: 'instant' }); };
  const openQuiz = quiz => { resetNavFocus(); history.pushState(null, '', quizHash(quiz)); setSelectedQuiz(quiz); setPendingSection(null); setPage('quizzes'); setMobileOpen(false); setActiveNote(null); window.scrollTo({ top: 0, behavior: 'instant' }); };
  // `key` is a set id, 'weak' for the drill paper or empty for the mixed exam.
  const openExam = (key = '') => { resetNavFocus(); const scope = parseExamScope(key ? `k=${encodeURIComponent(key)}` : ''); history.pushState(null, '', examHash(scope.key)); setExamScope(scope); setSelectedQuiz(null); setPendingSection(null); setPage('exam'); setMobileOpen(false); setActiveNote(null); window.scrollTo({ top: 0, behavior: 'instant' }); };
  const toggleSaved = id => { const exists = saved.includes(id); setSaved(prev => exists ? prev.filter(x => x !== id) : [...prev, id]); setToast(exists ? tr('Not, kaydedilenlerden kaldırıldı.') : tr('Not, kütüphanene kaydedildi.')); };
  const openNote = note => { setActiveNote(note); setLastId(note.id); setLastMode('pdf'); };
  const toggleComplete = id => setCompleted(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  const handleRestore = useCallback(() => {
    try {
      const nextSaved = JSON.parse(localStorage.getItem('anatom-saved'));
      setSaved(Array.isArray(nextSaved) ? nextSaved.filter(id => notes.some(n => n.id === id)) : []);
    } catch { /* ignore */ }
    try {
      const nextCompleted = JSON.parse(localStorage.getItem('anatom-completed'));
      setCompleted(Array.isArray(nextCompleted) ? nextCompleted.filter(id => notes.some(n => n.id === id)) : []);
    } catch { /* ignore */ }
    try {
      const nextLast = JSON.parse(localStorage.getItem('anatom-last'));
      setLastId(typeof nextLast === 'string' && notes.some(n => n.id === nextLast) ? nextLast : '');
    } catch { /* ignore */ }
    try {
      setLastMode(localStorage.getItem('anatomi-last-mode') === 'pdf' ? 'pdf' : 'web');
    } catch { /* ignore */ }
  }, []);
  const results = filterNotesList(allNotes, { query, category, savedOnly: page === 'saved', saved, sort, locale: lang });
  const lastNote = allNotes.find(n => n.id === lastId);
  // Route state (and deep links) carry the stored note; swap in the localised title.
  const lessonNote = webNote ? (allNotes.find(n => n.number === webNote.number) || webNote) : null;
  const { favorites } = useFavorites();
  const { dueCount } = useReviewQueue();
  const [theme, setTheme] = useState(() => {
    try {
      const stored = localStorage.getItem('anatomi-theme');
      if (stored === 'dark' || stored === 'light') return stored;
    } catch { /* ignore */ }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    for (const [token, color] of Object.entries(editionTokens)) {
      if (theme === 'dark') document.documentElement.style.removeProperty(`--edition-${token}`);
      else document.documentElement.style.setProperty(`--edition-${token}`, color);
    }
    try { localStorage.setItem('anatomi-theme', theme); } catch { /* theme still applies for the session */ }
  }, [theme]);
  const openLessonNumber = number => {
    const note = allNotes.find(item => item.number === number);
    if (note) openWeb(note);
  };
  const navItems = [
    { id: 'home', label: tr('Genel Bakış'), Icon: LayoutGrid },
    { id: 'lens', label: tr('Anatomi Merceği'), Icon: Search },
    { id: 'sections', label: tr('Kesit Laboratuvarı'), Icon: Layers3 },
    { id: 'review', label: tr('Tekrar Edilecekler'), Icon: Star },
    { id: 'community', label: tr('Topluluk'), Icon: MessagesSquare },
    { id: 'library', label: tr('Ders Kütüphanesi'), Icon: BookOpen },
    { id: 'videos', label: tr('Video Dersler'), Icon: PlayCircle },
    { id: 'sources', label: tr('Kaynaklar'), Icon: Library },
    { id: 'atlas', label: tr('3D Anatomi Atlası'), Icon: Rotate3d },
    { id: 'ar', label: 'AnatomiAR', Icon: Camera },
    { id: 'planner', label: tr('Ders Planlayıcı'), Icon: Presentation },
    { id: 'practice', label: tr('Kendini sına'), Icon: ClipboardCheck },
    { id: 'quizzes', label: tr('Anatomi Quizleri'), Icon: Brain },
    { id: 'exam', label: tr('Sınav Simülasyonu'), Icon: Timer },
    { id: 'saved', label: tr('Kaydedilenler'), Icon: Bookmark },
    { id: 'about', label: tr('Hocamız Hakkında'), Icon: GraduationCap },
  ];
  const currentNavLabel = navItems.find(n => n.id === page)?.label;
  useEffect(() => {
    if (page === 'lesson' || page === 'atlas' || page === 'ar') return;
    document.title = page === 'home'
      ? `ANATOMİ — ${tr('Akademik Atlas ve Ders Kütüphanesi')}`
      : `${currentNavLabel || 'ANATOMİ'} — ANATOMİ`;
  }, [page, currentNavLabel, tr]);
  const firstLesson = allNotes.find(n => n.number === 1) || allNotes[0];
  return <div className="app-shell"><a className="skip-link" href="#main-content" onClick={event => { event.preventDefault(); document.getElementById('main-content')?.focus(); }}>{tr('İçeriğe atla')}</a>
    {mobileOpen && <div className="sidebar-backdrop" onClick={() => setMobileOpen(false)}/>}
    <aside className={`sidebar ${mobileOpen ? 'open' : ''}`} aria-label={tr('Ana menü')}><button className="brand-button" onClick={() => navigate('home')} aria-label={tr('ANATOMİ ana sayfa')}><Brand/></button><button className="mobile-close icon-button" aria-label={tr('Menüyü kapat')} onClick={() => setMobileOpen(false)}><PanelLeftClose size={20}/></button><div className="sidebar-section-label">{tr('PLATFORM')}</div>
      <nav>{navItems.map(({id, label, Icon}) => <React.Fragment key={id}>{id === 'planner' && <div className="sidebar-section-label nav-subgroup">{tr('ÇALIŞMA ALANI')}</div>}<button key={id} className={`nav-item ${page === id || (page === 'lesson' && id === 'library') ? 'active' : ''}`} onClick={() => navigate(id)} aria-current={page === id ? 'page' : undefined}><Icon size={19}/><span>{label}</span>{id === 'library' && <span className="nav-count">{notes.length}</span>}{id === 'ar' && <span className="nav-count nav-badge-ar">AR</span>}{id === 'saved' && saved.length > 0 && <span className="nav-count">{saved.length}</span>}{id === 'review' && (dueCount > 0
              ? <span className="nav-count is-due" aria-label={tr('{n} tekrar bekliyor', { n: dueCount })}>{dueCount}</span>
              : favorites.length > 0 && <span className="nav-count">{favorites.length}</span>)}{id === 'home' && <span className="nav-active-dot"/>}</button></React.Fragment>)}</nav>
      <div className="sidebar-language"><LanguageSwitch compact/></div>
      <div className="sidebar-divider"/><div className="sidebar-section-label topics-label">{tr('KONU BAŞLIKLARI')}</div><div className="topic-nav">{categories.slice(1).map((cat, i) => <button key={cat} className={category === cat && page === 'library' ? 'selected-topic' : ''} onClick={() => navigate('library', cat)}><span className={`topic-dot dot-${i}`}/><span className="topic-text">{categoryLabel(cat)}</span><ChevronRight size={13}/></button>)}</div>
      <YouTubeSidebarSection/>
            <div className="sidebar-bottom"><div className="study-note" hidden={!lastNote}><div className="study-note-top"><BookOpen size={20}/><span>{tr('Küçük adımlar, kalıcı bilgiler.')}</span></div><p>{completed.length ? tr('{count} / {total} notu okundu olarak işaretledin.', { count: completed.length, total: notes.length }) : tr('Her yeni konu, insanı anlamaya bir adım daha yakın.')}</p><div className="progress-track"><span style={{ width: `${completed.length / notes.length * 100}%` }}/></div><button onClick={() => lastNote ? (lastMode === 'pdf' ? openNote(lastNote) : openWeb(lastNote)) : openWeb(allNotes[0])}>{lastNote ? tr('Okumaya devam et') : tr('İlk adımı at')} <ArrowUpRight size={15}/></button></div><button className="help-button" onClick={() => { setHelp(true); setMobileOpen(false); }}><CircleHelp size={17}/> {tr('Nasıl kullanılır?')}<ArrowUpRight size={14}/></button><button className="instructor-mini" onClick={() => navigate('about')}><span className="avatar">BD</span><span><strong>{tr('Dr. Bekir Dağdeviren')}</strong><small>{tr('Dr. Öğr. Gör. · Fırat Üniversitesi')}</small></span><ChevronRight size={15}/></button></div>
    </aside>
    <div className="workspace"><header className="topbar"><div className="breadcrumb"><button className="mobile-menu icon-button" aria-label={tr('Menüyü aç')} onClick={() => setMobileOpen(true)}><Menu size={21}/></button><button className="mobile-brand" onClick={() => navigate('home')} aria-label={tr('ANATOMİ ana sayfa')}><img src={`${import.meta.env.BASE_URL}brand/anatomi-mark-small.svg`} alt="" width="24" height="26"/>ANATOMİ</button><span>{tr('Çalışma alanı')}</span><ChevronRight size={13}/><strong>{page === 'lesson' ? tr('Web ders notu') : currentNavLabel}</strong></div><div className="topbar-right"><button className="header-search" aria-label={tr('Kütüphanede ara')} onClick={() => { navigate('library'); setTimeout(()=>searchRef.current?.focus(),0); }}><Search size={15}/><span>{tr('Kütüphanede ara')}</span><kbd>⌘ K</kbd></button><TermSearch onPick={term => openLessonNumber(term.lesson)}/><button className="icon-button theme-toggle" aria-label={theme === 'dark' ? tr('Açık tema') : tr('Koyu tema')} title={theme === 'dark' ? tr('Açık tema') : tr('Koyu tema')} onClick={() => setTheme(t => (t === 'dark' ? 'light' : 'dark'))}>{theme === 'dark' ? <SunMedium size={18}/> : <MoonStar size={18}/>}</button><LanguageSwitch/></div></header>
    <SystemBar current={lessonNote?.number} onLesson={openLessonNumber}/>
    <main id="main-content" tabIndex={-1}><ErrorBoundary resetKey={`${page}:${lessonNote?.number || ''}:${selectedQuiz?.id || ''}`} onHome={() => navigate('home')} tr={tr}>{page === 'sections' ? <SectionLab/> : page === 'lens' ? <ResearchLens notes={allNotes}/> : page === 'planner' ? <LessonPlanner notes={allNotes}/> : page === 'lesson' && lessonNote ? <LessonPage key={lessonNote.id} note={lessonNote} initialSection={pendingSection} onSectionHandled={clearPendingSection} onPdf={openNote} onVideo={openVideoFromLesson} onBack={() => navigate('library')} onNavigate={openWeb} saved={saved.includes(lessonNote.id)} onSave={toggleSaved} completed={completed.includes(lessonNote.id)} onComplete={toggleComplete} onQuiz={openQuiz} onExam={openExam} quizHistory={quizProgress.history}/> : page === 'practice' ? <PracticePage onExternalQuizzes={() => navigate('quizzes')} onLesson={(note, section) => openWeb(note, section || null)}/> : page === 'atlas' ? <AtlasPage onLibrary={() => navigate('library')}/> : page === 'ar' ? <ArAppPage onLibrary={() => navigate('library')}/> : page === 'quizzes' ? <QuizPage selected={selectedQuiz} onSelect={openQuiz} onBack={() => navigate('quizzes')} onLesson={openWeb} onPractice={() => navigate('practice')} onExam={openExam} progress={quizProgress}/> : page === 'exam' ? <ExamPage scope={examScope} onScope={openExam} onQuizzes={() => navigate('quizzes')} onOpenSet={openQuiz} onLesson={openWeb} progress={quizProgress}/> : page === 'videos' ? <VideosPage onLesson={openWeb} initialLesson={videoLesson}/> : page === 'review' ? <ReviewPage onLesson={openLessonNumber} onRestore={handleRestore} savedCount={saved.length} completedCount={completed.length} totalCount={notes.length} progress={quizProgress}/> : page === 'sources' ? <ResourcesPage/> : page === 'about' ? <About onBrowse={() => navigate('library')}/> : page === 'community' ? <CommunityPage onOpenLesson={openLessonNumber}/> : <>
      {page === 'home' && <AcademicHome notes={allNotes} navigate={navigate} openWeb={openWeb}/>}
      {page === 'home' && <section className="home-study-strip" aria-label={tr('Ders ilerlemesi')}>
        <div className="home-strip-progress">
          <div className="home-strip-meta">
            <span>{tr('Ders ilerlemesi')}</span>
            <strong>{completed.length} / {notes.length}</strong>
          </div>
          <div className="progress-track"><span style={{ width: `${(completed.length / notes.length) * 100}%` }}/></div>
        </div>
        <button type="button" className="home-strip-action home-strip-review" onClick={() => navigate('review')}>
          <Star size={14}/>
          <span>{dueCount > 0 ? tr('{n} tekrar bekliyor', { n: dueCount }) : tr('Tekrar kuyruğu')}</span>
        </button>
        <button type="button" className="home-strip-action home-strip-resume" onClick={() => lastNote ? (lastMode === 'pdf' ? openNote(lastNote) : openWeb(lastNote)) : openWeb(firstLesson)}>
          <BookOpen size={14}/>
          <span>{lastNote ? tr('Devam et: {title}', { title: lastNote.title }) : tr('Ders 01 ile başla')}</span>
          <ArrowRight size={13}/>
        </button>
        <button type="button" className="home-strip-action home-strip-schema" onClick={() => openExam('pratik')}>
          <Layers3 size={14}/>
          <span>{tr('Şema pratiği')}</span>
        </button>
      </section>}
      {page === 'home' && <section className="video-band" aria-label={tr('Video konu anlatımı')}>
        <div className="video-band-copy"><div className="eyebrow muted"><span/> {tr('VİDEO KONU ANLATIMI')} <i>{tr('YENİ BÖLÜM')}</i></div><h2>{tr('Okuyamadığın günde')}<br/><em>{tr('dinleyerek tekrar et.')}</em></h2><p>{tr('Her ders için NotebookLM ile hazırlanmış sesli video anlatımı. On iki ders, ders ders sıralı; ister tek tek, ister birleşik kayıttan izle.')}</p><div className="video-band-actions"><button className="primary-button" onClick={() => openVideos()}>{tr('Video derslere git')} <PlayCircle size={16}/></button><span>{tr('{n} ders · toplam {time}', { n: courseVideos().length, time: formatDuration(totalVideoSeconds) })}</span></div></div>
        <div className="video-band-strip">{courseVideos().filter(video => [1, 2, 3, 7].includes(video.lesson)).map(video => {
          const note = localizedNotes(notes).find(item => item.number === video.lesson);
          return <button key={video.lesson} onClick={() => openVideos(note)} aria-label={tr('{title} video dersini aç', { title: note.title })}><span className="video-band-thumb"><img src={`${import.meta.env.BASE_URL}${(lessons[video.lesson]?.image || '/anatomy-torso.webp').replace(/^\//, '')}`} alt=""/><PlayCircle size={24}/><small>{String(video.lesson).padStart(2, '0')}</small></span><strong>{note.title}</strong><em>{formatDuration(video.seconds)}</em></button>;
        })}</div>
      </section>}
      {page === 'home' && <YouTubeVideosSection/>}
      {page === 'home' && <section className="ar-band" aria-label="AnatomiAR">
        <div className="ar-band-copy">
          <div className="eyebrow muted"><span/> {tr('ARTIRILMIŞ GERÇEKLİK · 3B STÜDYO')} <i>AR</i></div>
          <h2>AnatomiAR,<br/><em>{tr('canlı ve etkileşimli.')}</em></h2>
          <p>{tr('Kamera lensiyle vücut üzerinde anatomiyi keşfet; cerrahi simülasyon, kalp laboratuvarı ve akıllı sınıf modüllerini doğrudan siteden aç.')}</p>
          <div className="ar-band-chips" aria-hidden="true">
            <span>{tr('AR Lens')}</span>
            <span>{tr('Cerrahi')}</span>
            <span>{tr('Kalp Lab')}</span>
            <span>{tr('Akıllı Sınıf')}</span>
          </div>
          <div className="ar-band-actions">
            <button className="primary-button" onClick={() => openAr()}>{tr('AnatomiAR’ı aç')} <Camera size={16}/></button>
            <a className="text-button" href={AR_APP_SOURCE.url} target="_blank" rel="noreferrer">{tr('Yeni sekmede aç')} <ArrowUpRight size={13}/></a>
            <a className="text-button ar-band-repo" href={AR_APP_SOURCE.repoUrl} target="_blank" rel="noreferrer">{tr('GitHub deposu')} <ArrowUpRight size={13}/></a>
          </div>
        </div>
        <div className="ar-band-art" aria-hidden="true">
          <svg viewBox="0 0 280 240" fill="none">
            <defs>
              <radialGradient id="arLensGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.34" />
                <stop offset="56%" stopColor="#0f766e" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#07131a" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="140" cy="120" r="102" fill="url(#arLensGlow)" />
            <path d="M44 74V46H72M208 46H236V74M236 166V194H208M72 194H44V166" stroke="#5eead4" strokeOpacity="0.58" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="140" cy="120" r="70" stroke="#99f6e4" strokeOpacity="0.28" strokeDasharray="4 6" />
            <circle cx="140" cy="120" r="50" stroke="#5eead4" strokeOpacity="0.52" strokeWidth="1.4" />
            <ellipse cx="140" cy="120" rx="58" ry="22" stroke="#f29d82" strokeOpacity="0.58" strokeWidth="1.3" transform="rotate(-24 140 120)" />
            <ellipse cx="140" cy="120" rx="22" ry="58" stroke="#e2e8f0" strokeOpacity="0.36" strokeWidth="1.2" transform="rotate(-24 140 120)" />
            <line x1="62" y1="120" x2="218" y2="120" stroke="#5eead4" strokeOpacity="0.28" />
            <line x1="140" y1="42" x2="140" y2="198" stroke="#5eead4" strokeOpacity="0.28" />
            <circle cx="140" cy="120" r="12" stroke="#f29d82" strokeOpacity="0.88" strokeWidth="1.6" />
            <circle cx="140" cy="120" r="4.5" fill="#f29d82" />
            <circle cx="190" cy="96" r="3" fill="#5eead4" />
            <circle cx="96" cy="144" r="2.8" fill="#e2e8f0" fillOpacity="0.85" />
          </svg>
        </div>
      </section>}
      {page === 'home' && <section className="atlas-band" aria-label={tr('3D Anatomi Atlası')}>
        <div className="atlas-band-copy"><div className="eyebrow muted"><span/> {tr('GÖMÜLÜ 3B ATLAS')} <i>{tr('YENİ BÖLÜM')}</i></div><h2>{tr('Bedenin üç boyutlu atlası,')}<br/><em>{tr('artık sitenin içinde.')}</em></h2><p>{tr('Muhammet TUĞRUL’un hazırladığı TUĞRUL ATLAS, konuyu okurken yapıyı döndürmeni, katmanları açıp kapatmanı ve ayrıntıları incelemeni sağlar. Atlası bu sayfada ya da yeni sekmede açabilirsin.')}</p><div className="atlas-band-actions"><button className="primary-button" onClick={() => openAtlas()}>{tr('3D atlası aç')} <Rotate3d size={16}/></button><a className="text-button" href={ATLAS_SOURCE.url} target="_blank" rel="noreferrer">{tr('Yeni sekmede aç')} <ArrowUpRight size={13}/></a></div></div>
        <div className="atlas-band-art" aria-hidden="true">
          <svg viewBox="0 0 280 240" fill="none">
            <defs>
              <radialGradient id="atlasOrbGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.30" />
                <stop offset="55%" stopColor="#0f766e" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#09111f" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="140" cy="120" r="102" fill="url(#atlasOrbGlow)" />
            <circle cx="140" cy="120" r="88" stroke="#5eead4" strokeOpacity="0.26" strokeDasharray="3 5" />
            <circle cx="140" cy="120" r="68" stroke="#e2e8f0" strokeOpacity="0.34" />
            <ellipse cx="140" cy="120" rx="68" ry="26" stroke="#2dd4bf" strokeOpacity="0.56" transform="rotate(-18 140 120)" />
            <ellipse cx="140" cy="120" rx="28" ry="68" stroke="#e2e8f0" strokeOpacity="0.34" transform="rotate(-18 140 120)" />
            <ellipse cx="140" cy="120" rx="68" ry="44" stroke="#f29d82" strokeOpacity="0.34" transform="rotate(24 140 120)" />
            <line x1="36" y1="120" x2="244" y2="120" stroke="#5eead4" strokeOpacity="0.24" />
            <line x1="140" y1="22" x2="140" y2="218" stroke="#5eead4" strokeOpacity="0.24" />
            <circle cx="140" cy="120" r="14" stroke="#f29d82" strokeOpacity="0.85" />
            <circle cx="140" cy="120" r="4.5" fill="#f29d82" />
            <circle cx="195" cy="96" r="3" fill="#f8fafc" fillOpacity="0.9" />
            <circle cx="88" cy="144" r="2.5" fill="#5eead4" fillOpacity="0.85" />
            <circle cx="152" cy="54" r="2.5" fill="#f29d82" fillOpacity="0.85" />
          </svg>
        </div>
      </section>}
      {page === 'home' && <div className="home-spotlight-grid">
        <section className="community-band" aria-label={tr('Topluluk')}><div><div className="eyebrow muted"><span/> {tr('TOPLULUK')} <i>{tr('YENİ BÖLÜM')}</i></div><h2>{tr('Soru sor,')}<br/><em>{tr('bildiklerini paylaş.')}</em></h2><p>{isRemoteConfigured() ? tr('Konuyu ilgilendiren sorularını yaz, çalıştığın yolu not et, arkadaşının sorusunu cevapla. Canlı panoda tüm cihazlarla paylaşılır.') : tr('Konuyu ilgilendiren sorularını yaz, çalıştığın yolu not et, arkadaşının sorusunu cevapla. Pano bu cihazda saklanır.')}</p></div><button className="primary-button" onClick={() => navigate('community')}>{tr('Topluluğa katıl')} <MessagesSquare size={16}/></button></section>
        <section className="practice-entry"><div><h2>{tr('Okudun. Peki hatırlıyor musun?')}</h2><p>{tr('Görsel yapı tanıma, süreli denemeler ve sana özel tekrar defteri.')}</p></div><button className="practice-primary" onClick={() => navigate('practice')}>{tr('Kendini sına')} <ArrowRight size={16}/></button></section>
      </div>}
      {page === 'home' && <section className="quiz-native-band"><div><h2>{tr('Anatomiyi quizlerle keşfet.')}</h2><p>{tr('Sorularını bu site için yazdık: 13 konu seti, 130 özgün soru, dört soru tipi ve projeye ait şemalar.')}</p></div><div className="home-quiz-actions"><button className="primary-button" onClick={() => navigate('quizzes')}>{tr('Anatomi Quizleri')} <ArrowRight size={16}/></button><button className="quiz-secondary" onClick={() => openExam('')}><Timer size={15}/> {tr('Sınav simülasyonu')}</button></div></section>}
      <section className={`library-section ${page !== 'home' ? 'standalone' : ''}`} id="ders-notlari"><div className="section-heading"><div><div className="eyebrow muted">{page === 'saved' ? tr('SENİN KOLEKSİYONUN') : tr('BİLGİYE BİR ADIM DAHA YAKIN')}</div><h2>{page === 'saved' ? tr('Kaydedilen notlar') : tr('Ders kütüphanesi')}<span>{page === 'saved' ? saved.length : notes.length}</span></h2><p>{page === 'saved' ? tr('Tekrar dönmek istediğin notlar, tam burada.') : tr('Merak ettiğin konuyu seç. İnsan vücudunun hikâyesini keşfet.')}</p></div><div className="view-switch" aria-label={tr('Görünüm')}><button className={layout === 'grid' ? 'selected' : ''} aria-label={tr('Kart görünümü')} aria-pressed={layout === 'grid'} onClick={() => setLayout('grid')}><LayoutGrid size={17}/></button><button className={layout === 'list' ? 'selected' : ''} aria-label={tr('Liste görünümü')} aria-pressed={layout === 'list'} onClick={() => setLayout('list')}><List size={19}/></button></div></div>
      <div className="search-row"><div className="search-field"><Search size={18}/><input ref={searchRef} type="search" placeholder={tr('Bir konu, sistem veya ders notu ara…')} value={query} onChange={e => setQuery(e.target.value)} aria-label={tr('Ders notlarında ara')}/>{query ? <button onClick={() => { setQuery(''); searchRef.current?.focus(); }} aria-label={tr('Aramayı temizle')}><X size={16}/></button> : <kbd>⌘ K</kbd>}</div><div className="sort-select"><SlidersHorizontal size={15}/><select value={sort} onChange={e => setSort(e.target.value)} aria-label={tr('Notları sırala')}><option value="course">{tr('Ders sırasına göre')}</option><option value="az">{tr('Ada göre (A–Z)')}</option><option value="reverse">{tr('Ters ders sırası')}</option></select><ChevronDown size={13}/></div></div>
      <div className="filters-row"><div className="category-filters" aria-label={tr('Konu filtreleri')}>{categories.map(cat => <button key={cat} className={category === cat ? 'active' : ''} onClick={() => setCategory(cat)} aria-pressed={category === cat}>{categoryLabel(cat)}{cat === 'Tüm notlar' && <span>{page === 'saved' ? saved.length : notes.length}</span>}</button>)}</div><span className="result-count" aria-live="polite">{tr('{count} not listeleniyor', { count: results.length })}</span></div>
      {results.length > 0 ? <div className={`notes-grid ${layout === 'list' ? 'list-view' : ''}`}>{results.map(note => <NoteCard key={note.id} note={note} saved={saved.includes(note.id)} completed={completed.includes(note.id)} onOpen={openNote} onWeb={openWeb} onSave={toggleSaved}/>)}</div> : <div className="empty-state">{page === 'saved' && saved.length === 0 ? <Bookmark size={34}/> : <Search size={34}/>}<h3>{page === 'saved' && saved.length === 0 ? tr('Kendi koleksiyonunu oluştur.') : tr('Bu aramada bir not bulamadık.')}</h3><p>{page === 'saved' && saved.length === 0 ? tr('Bir ders kartındaki yer imi simgesine dokun. Kaydettiğin notlar burada seni beklesin.') : tr('Başka bir anahtar kelime dene veya konu filtresini değiştir.')}</p><button className="primary-button" onClick={() => { if (page === 'saved' && saved.length === 0) navigate('library'); else { setQuery(''); setCategory('Tüm notlar'); } }}>{page === 'saved' && saved.length === 0 ? tr('Kütüphaneyi keşfet') : tr('Filtreleri temizle')}<ArrowRight size={16}/></button></div>}
      <div className="library-end"><span/><span className="end-mark">✳</span><p>{tr('Öğrenmek, keşfetmekle başlar.')}</p><span/></div></section>
      {(page === 'home' || page === 'library') && <section className="practice-entry resources-entry"><div><h2>{tr('Açık kaynaklar ve Arapça notlar')}</h2><p>{tr('Lisanslı atlaslar kaldırıldı. Yerine açık lisanslı kaynaklar ve hocamızın Arapça ders notu.')}</p></div><button className="primary-button" onClick={() => navigate('sources')}>{tr('Kaynakları gör')} <Library size={16}/></button></section>}
      <section className="attribution-banner"><span className="attribution-icon"><GraduationCap size={28}/></span><div><span>{tr('BU KÜTÜPHANENİN ARKASINDA BİR EMEK VAR.')}</span><h3>{tr('Dr. Bekir Dağdeviren')}</h3><p>{tr('Kaynak notlar hocamıza aittir. Web konu anlatımları bu kaynaklar temel alınarak yeniden yazılmıştır.')}</p></div><button onClick={() => navigate('about')}>{tr('Hocamızı tanıyın')} <ArrowUpRight size={17}/></button></section>
    </>}</ErrorBoundary></main><footer className="site-footer"><div><Brand small/><span>{tr('Bir öğrenci projesi. Öğrenmeye adanmış.')}<span className="site-maker">{tr('Tasarım ve geliştirme: ')}<strong>Muhammet TUĞRUL</strong></span></span></div><p>{tr('Notların hakları ilgili hak sahiplerine aittir.')}<br/><a href={PROFILE_URL} target="_blank" rel="noreferrer">{tr('Fırat Üniversitesi akademik profili')} <ArrowUpRight size={11}/></a></p></footer></div>
    {activeNote && <Reader note={activeNote} bookNotes={allNotes} onClose={() => setActiveNote(null)} onNavigate={openNote} onWeb={openWeb} saved={saved.includes(activeNote.id)} toggleSaved={toggleSaved} completed={completed.includes(activeNote.id)} toggleComplete={toggleComplete}/>}
    {help && <Dialog className="help-dialog" label={tr('ANATOMİ nasıl kullanılır?')} onClose={() => setHelp(false)}><button className="dialog-close icon-button" onClick={() => setHelp(false)} aria-label={tr('Yardımı kapat')}><X size={22}/></button><div className="eyebrow">{tr('KÜÇÜK BİR REHBER')}</div><h2>{tr('Keşfet. Oku. Hatırla.')}</h2><div className="help-step"><span>01</span><div><h3>{tr('İlgilendiğin konuyu bul.')}</h3><p>{tr('Arama kutusunda Türkçe veya Latince bir terim ara. Konu başlıklarıyla notları daralt.')}</p></div></div><div className="help-step"><span>02</span><div><h3>{tr('İndirmeden okumaya başla.')}</h3><p>{tr('“Sitede oku” ile açıklamalı konu anlatımını aç. İçindekilerden bir bölüme geç, metin boyutunu ayarla ve tekrar sorularıyla öğrendiklerini pekiştir. “PDF’yi aç” ile hocanın özgün belgesini görüntüle. PDF için izin istenirse Drive’da açıp dosya sahibinden erişim iste.')}</p></div></div><div className="help-step"><span>03</span><div><h3>{tr('Yapıyı üç boyutlu gör.')}</h3><p>{tr('“3D Anatomi Atlası” bölümünde TUĞRUL ATLAS’ı aç: atlası sürükleyerek döndür, görünüm ve sistem düğmeleriyle incele. Pencere açılmazsa “Yeni sekmede aç” ile atlası ayrı bir sekmede görüntüleyebilirsin.')}</p></div></div><div className="help-step"><span>04</span><div><h3>{tr('Kendi çalışma alanını oluştur.')}</h3><p>{tr('Yer imi simgesiyle notları kaydet. Bitirdiğin notları okundu olarak işaretle. Seçimlerin yalnızca bu cihazın tarayıcısında saklanır; hesap veya bulut senkronizasyonu yoktur.')}</p></div></div><div className="help-step"><span>05</span><div><h3>{tr('Soru sor, bilgini paylaş.')}</h3><p>{tr('Topluluk panosunda konu ve ders seçerek soru sor, not paylaş, yorumla. Gönderiler bu cihazda saklanır.')}</p></div></div><div className="help-step"><span>06</span><div><h3>{tr('Dili sen seç.')}</h3><p>{tr('Sağ üstteki dil seçicisinden Türkçe, English ve العربية arasında geçiş yap. Arayüz, ders başlıkları ve menüler seçtiğin dilde görünür; seçimin bu cihazda saklanır. Arapça ders notu Kaynaklar bölümündedir.')}</p></div></div><div className="help-info"><ShieldCheck size={20}/><p>{tr('Paylaşım izinleri dosya sahibinin kontrolündedir. ANATOMİ belgeleri değiştirmez veya yeniden yüklemez. 3B atlas Muhammet TUĞRUL’un kendi çalışmasıdır; site yalnızca onu gömülü olarak gösterir.')}</p></div><button className="primary-button" onClick={() => setHelp(false)}>{tr('Keşfetmeye hazırım')} <ArrowRight size={16}/></button></Dialog>}
    {toast && <div className="toast" role="status"><CheckCircle2 size={17}/>{toast}</div>}
  </div>;
}

// Auto-reload once when a newly deployed Service Worker replaces an older active controller,
// or if a dynamic import (e.g. a translation pack) fails after a fresh deploy.
function safeReloadOnce(key) {
  try {
    const last = Number(sessionStorage.getItem(key) || 0);
    if (Date.now() - last < 15000) return;
    sessionStorage.setItem(key, String(Date.now()));
  } catch { /* proceed */ }
  window.location.reload();
}
if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', event => {
    event.preventDefault();
    safeReloadOnce('anatomi-preload-reload');
  });
  if ('serviceWorker' in navigator) {
    const hadController = Boolean(navigator.serviceWorker.controller);
    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || refreshing) return;
      refreshing = true;
      safeReloadOnce('anatomi-sw-reload');
    });
  }
}

createRoot(document.getElementById('root')).render(<LanguageProvider><App/></LanguageProvider>);
