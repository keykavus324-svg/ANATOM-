import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, BookOpen, Bookmark, Check, CheckCircle2, ChevronDown, ClipboardCheck, Clock3, FileText, GripHorizontal, Languages, List, Minus, PenLine, Plus, PlayCircle, Printer, Star, Timer } from 'lucide-react';
import { lessons, readingMinutes } from '../data/lessons.js';
import { notes } from '../data/data.js';
import { routeFromHash } from '../routing.js';
import { LESSON_NOTES_KEY } from '../data/studyBackup.js';
import '../styles/lesson.css';
import InstructionalFigure from '../components/InstructionalFigure';
import { diagramIn } from '../content/diagramI18n.js';
import { studyGuides } from '../content/studyGuides';
import ExamTeaching, { ExamLearningMap } from '../components/ExamTeaching';
import { teachingForLesson, teachingForSection } from '../content/exam';
import { lessonIn, guideIn, teachingIn, hasLessonTranslation, TRANSLATED_LESSONS } from '../content/lessonI18n';
import { useI18n, useLocalizedContent } from '../i18n.jsx';
import { videoForLesson, formatDuration } from '../content/videos.js';
import { quizSetsIn, quizQuestionsIn } from '../content/quizI18n.js';
import { setMastery } from '../data/quizProgress.js';
import { termsIn } from '../content/terminology.js';
import { clinicalFor } from '../content/clinicalNotes.js';
import { useFavorites } from '../hooks/useFavorites.js';
import MiniTest from '../components/MiniTest';
import { figureSrc } from '../components/QuizQuestion.jsx';

function readLessonNotesMap() {
  try {
    const parsed = JSON.parse(localStorage.getItem(LESSON_NOTES_KEY) || '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch { return {}; }
}

function ComparisonTable({ table, title }) {
  const { tr } = useI18n();
  return <div className="lesson-table-wrap"><table><caption>{title} — {tr('karşılaştırma')}</caption><thead><tr>{table.headers.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{table.rows.map((row, j) => <tr key={j}>{row.map((cell, k) => k === 0 ? <th scope="row" key={k}>{cell}</th> : <td key={k}>{cell}</td>)}</tr>)}</tbody></table></div>;
}

export default function LessonPage({ note, onPdf, onVideo, onBack, onNavigate, saved, onSave, completed, onComplete, onQuiz, onExam, quizHistory = [], initialSection = null, onSectionHandled }) {
  const { tr, isTurkish, lang } = useI18n();
  const { categoryLabel, notes: localizedNotes } = useLocalizedContent();
  const baseLesson = lessons[note.number];
  // Translated lesson bodies replace the Turkish text element by element; the
  // structure, diagram keys and source page references stay identical.
  const lesson = lessonIn(lang, note.number, baseLesson);
  const guide = guideIn(lang, note.number, studyGuides[note.number]);
  const additionalTeaching = teachingIn(lang, note.number, teachingForLesson(note.number));
  const translated = hasLessonTranslation(lang, note.number);
  const video = videoForLesson(note.number);
  const diagramCount = lesson.sections.filter(s => s.diagram).length + additionalTeaching.filter(item => item.visual).length;
  // Every anatomy lesson has its own native quiz set; the source guide (lesson 0)
  // and the sense-organ set stay outside this bridge.
  const lessonQuizSets = quizSetsIn(lang).filter(set => set.lesson === note.number);
  const translatedCount = TRANSLATED_LESSONS[lang]?.length || 0;
  const [active, setActive] = useState(lesson.sections[0].id);
  const [progress, setProgress] = useState(0);
  const [fontSize, setFontSize] = useState(() => {
    try { const size = Number(localStorage.getItem('anatomi-reading-size')); return [14, 16, 18, 20].includes(size) ? size : 16; } catch { return 16; }
  });
  const [personalNote, setPersonalNote] = useState(() => {
    const map = readLessonNotesMap();
    return typeof map[note.number] === 'string' ? map[note.number] : '';
  });
  const savePersonalNote = value => {
    setPersonalNote(value);
    try {
      const map = readLessonNotesMap();
      if (value.trim()) map[note.number] = value;
      else delete map[note.number];
      localStorage.setItem(LESSON_NOTES_KEY, JSON.stringify(map));
    } catch { /* Private mode: keep note for this session. */ }
  };
  useEffect(() => {
    const map = readLessonNotesMap();
    setPersonalNote(typeof map[note.number] === 'string' ? map[note.number] : '');
  }, [note.number]);
  useEffect(() => {
    let frame;
    const jumpToLinkedSection = () => {
      cancelAnimationFrame(frame);
      const route = routeFromHash(window.location.hash);
      const targetSection = (route.lesson?.number === note.number && route.section) ? route.section : initialSection;
      if (!targetSection) return;
      frame = requestAnimationFrame(() => {
        const target = document.getElementById(`lesson-${targetSection}`);
        if (target) {
          target.focus({ preventScroll: true });
          target.scrollIntoView({ block: 'start', behavior: 'instant' });
          onSectionHandled?.();
        }
      });
    };
    jumpToLinkedSection();
    window.addEventListener('hashchange', jumpToLinkedSection);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('hashchange', jumpToLinkedSection); };
  }, [note.number, initialSection, onSectionHandled]);
  const content = useRef(null);
  const tocDetails = useRef(null);
  const { isFavorite, toggleFavorite } = useFavorites();
  const clinical = clinicalFor(note.number);
  const clinicalLang = lang === 'en' ? 'en' : lang === 'ar' ? 'ar' : 'tr';
  const clinicalBySection = useMemo(() => {
    const map = new Map();
    if (clinical.length > 0 && lesson.sections.length > 0) {
      clinical.forEach((item, idx) => {
        let pos = Math.min(
          lesson.sections.length - 1,
          Math.floor(((idx + 1) * lesson.sections.length) / (clinical.length + 1)),
        );
        while (map.has(pos) && pos < lesson.sections.length - 1) pos++;
        if (!map.has(pos)) map.set(pos, item);
      });
    }
    return map;
  }, [clinical, lesson.sections.length]);
  const taTerms = termsIn(note.number);
  // Mobil alt çekmece: konu metni küçük ekranda aşağıdan yukarı açılan panelde.
  const [sheetH, setSheetH] = useState(72);
  const [sheetOpen, setSheetOpen] = useState(false);
  const sheetDrag = useRef(null);
  const onSheetDown = event => {
    sheetDrag.current = { y: event.clientY, h: sheetH, moved: 0 };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };
  const onSheetMove = event => {
    if (!sheetDrag.current) return;
    const delta = (sheetDrag.current.y - event.clientY) / window.innerHeight * 100;
    sheetDrag.current.moved = Math.max(sheetDrag.current.moved, Math.abs(delta));
    if (sheetDrag.current.moved > 2) {
      setSheetOpen(true);
      setSheetH(Math.min(94, Math.max(38, sheetDrag.current.h + delta)));
    }
  };
  const onSheetUp = () => {
    if (!sheetDrag.current) return;
    const tapped = sheetDrag.current.moved <= 2;
    sheetDrag.current = null;
    if (tapped) { setSheetOpen(open => !open); return; }
    setSheetH(h => (h < 55 ? 46 : h < 84 ? 72 : 92));
  };
  const bookNotes = localizedNotes(notes);
  const index = bookNotes.findIndex(n => n.id === note.id);
  useEffect(() => {
    try { localStorage.setItem('anatomi-reading-size', String(fontSize)); } catch { /* Reader works without storage. */ }
  }, [fontSize]);
  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${note.title} · ${tr('KONU ANLATIMI')} — ANATOMİ`;
    return () => { document.title = previousTitle; };
  }, [note.title, tr]);
  useEffect(() => {
    const update = () => {
      const rect = content.current?.getBoundingClientRect();
      if (!rect) return;
      const distance = Math.max(1, rect.height - window.innerHeight + 120);
      setProgress(Math.round(Math.max(0, Math.min(100, (120 - rect.top) / distance * 100))));
      let current = lesson.sections[0].id;
      for (const section of lesson.sections) {
        if ((document.getElementById(`lesson-${section.id}`)?.getBoundingClientRect().top ?? Infinity) <= 190) current = section.id;
      }
      setActive(current);
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    content.current?.addEventListener('scroll', update, { passive: true });
    update();
    return () => { window.removeEventListener('scroll', update); window.removeEventListener('resize', update); content.current?.removeEventListener('scroll', update); };
  }, [lesson, fontSize]);
  const jump = (id, detailIndex) => {
    if (tocDetails.current) tocDetails.current.open = false;
    const target = document.getElementById(`lesson-${id}${detailIndex === undefined ? '' : `-detail-${detailIndex + 1}`}`);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
    setActive(id);
  };
  const toc = <ol>{lesson.sections.map((section, i) => <li key={section.id}><button className={active === section.id ? 'active' : ''} aria-current={active === section.id ? 'location' : undefined} onClick={() => jump(section.id)}><span>{String(i + 1).padStart(2, '0')}</span>{section.title}</button>{section.subsections?.length > 0 && <ul className={`toc-subsections${active === section.id ? ' is-active' : ''}`} aria-label={`${section.title} ${tr('ayrıntıları')}`}>{section.subsections.map((subsection, j) => <li key={subsection.title}><button aria-label={tr('Ayrıntı: {title}', { title: subsection.title })} onClick={() => jump(section.id, j)}>{subsection.title}</button></li>)}</ul>}</li>)}<li><button onClick={() => jump('glossary')}><span>＋</span>{tr('Terim kartları')}</button></li><li><button onClick={() => jump('ta')}><span>TA</span>{tr('Latince karşılıklar')}</button></li><li><button onClick={() => jump('review')}><span>↳</span>{tr('Kendini yokla')}</button></li></ol>;
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  return <div className={`lesson-page${sheetOpen ? ' sheet-open' : ''}`} data-translated={translated || isTurkish ? 'true' : 'false'} style={{ '--reading-size': `${fontSize}px`, '--sheet-h': `${sheetH}vh` }}>
    <div className="lesson-breadcrumb"><button onClick={onBack}><ArrowLeft size={15}/> {tr('Kütüphaneye dön')}</button><span>{categoryLabel(note.category)} <i/> {note.number === 0 ? tr('Kaynak rehberi') : tr('Ders {n}', { n: String(note.number).padStart(2, '0') })}</span></div>
    <header className="lesson-hero">
      <div className="lesson-hero-copy"><div className="eyebrow"><span/> {tr('KONU ANLATIMI')} <i>ANATOMİ</i></div><h1>{note.title}</h1><p className="lesson-subtitle">{lesson.subtitle}</p><p className="lesson-intro">{lesson.intro}</p><div className="lesson-credit"><span className="credit-avatar">BD</span><div><strong>{tr('Kaynak: Dr. Öğr. Gör. Bekir Dağdeviren')}</strong><span>{tr('Konu anlatımı: ANATOMİ · Kaynak notlardan yeniden yazıldı')}</span></div></div><div className="lesson-metadata"><span><Clock3 size={14}/> {tr('Yaklaşık {n} dk okuma', { n: readingMinutes(lesson) })}</span><span><List size={14}/> {tr('{n} konu başlığı', { n: lesson.sections.length })}</span>{diagramCount > 0 && <span>{tr('{n} açıklamalı şema', { n: diagramCount })}</span>}{video && <span><PlayCircle size={14}/> {tr('Video: {time}', { time: formatDuration(video.seconds) })}</span>}</div></div>
      <figure className={`lesson-illustration illustration-${note.number}`}><span className="illustration-orbit"/><img src={`${import.meta.env.BASE_URL}${lesson.image.replace(/^\//, '')}`} alt={lesson.imageAlt} fetchPriority="high"/><figcaption><span>FIG. {String(note.number || notes.length).padStart(2, '0')}</span>{note.latin}<small>{tr('Yapay zekâ ile üretilmiş temsili çizim · Anatomik referans değildir.')}</small></figcaption></figure>
    </header>
    <div className="lesson-toolbar"><div className="reading-modes" aria-label={tr('Okuma biçimi')}><span className="current-mode"><BookOpen size={16}/> {tr('Sitede oku')}</span><button onClick={() => onPdf(note)}><FileText size={16}/> {tr('Orijinal PDF')} <ArrowUpRight size={14}/></button>{video && <button className="video-mode-button" onClick={() => onVideo(note)}><PlayCircle size={16}/> {tr('Videosunu izle')} <ArrowUpRight size={14}/></button>}</div><div className="reading-tools"><span className="reading-pct" aria-hidden="true">%{progress}</span><div className="font-controls" aria-label={tr('Metin boyutu')}><button onClick={() => setFontSize(s => Math.max(14, s - 2))} disabled={fontSize === 14} aria-label={tr('Yazıyı küçült')}><Minus size={13}/></button><span aria-live="polite" aria-label={tr('Yazı boyutu {n} piksel', { n: fontSize })}>Aa</span><button onClick={() => setFontSize(s => Math.min(20, s + 2))} disabled={fontSize === 20} aria-label={tr('Yazıyı büyüt')}><Plus size={13}/></button></div><button className="lesson-print icon-button" type="button" aria-label={tr('Dersi yazdır')} title={tr('Dersi yazdır')} onClick={() => window.print()}><Printer size={16}/></button><button className={`lesson-save ${saved ? 'is-saved' : ''}`} aria-pressed={saved} onClick={() => onSave(note.id)}><Bookmark size={16} fill={saved ? 'currentColor' : 'none'}/><span>{saved ? tr('Kaydedildi') : tr('Kaydet')}</span></button></div><div className="reading-progress" role="progressbar" aria-label={tr('Konu anlatımında ilerleme')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><span style={{ width: `${progress}%` }}/></div></div>
    {!isTurkish && !translated && <div className="lesson-language-note"><Languages size={18}/><p>{tr('Bu ders henüz {language} diline çevrilmedi; metin Türkçe gösteriliyor. Çevrilen dersler: {done} / {total}. Arapça ders notu ve özgün PDF’ler Kaynaklar bölümündedir.', { language: tr(lang === 'ar' ? 'Arapça' : 'İngilizce'), done: translatedCount, total: Object.keys(lessons).length })}</p></div>}
    <div className="web-edition-note"><BookOpen size={18}/><p>{tr('Hocanın kaynak notları temel alınarak, konuları birbirine bağlayan açıklamalarla yeniden yazıldı. Slaytları karşılaştırmak için')} <button onClick={() => onPdf(note)}>{tr('orijinal PDF’yi aç')} <ArrowUpRight size={12}/></button>.</p></div>
    <ExamLearningMap number={note.number} items={additionalTeaching}/>
    {guide && <section className="visual-study" aria-label={tr('Görerek öğren çalışma alanı')}>
      <div className="eyebrow">{tr('GÖR → İLİŞKİ KUR → HATIRLA')}</div>
      <h2>{guide.goal}</h2><p>{guide.explanation}</p>
      <div className="visual-study-grid">{lesson.sections.filter(section => section.diagram).map(section => <button key={section.id} onClick={() => {
        const figure = document.querySelector(`[data-diagram="${section.diagram}"]`);
        figure?.focus({ preventScroll: true });
        figure?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
      }}><img src={`${import.meta.env.BASE_URL}diagrams/${section.diagram}.svg`} width="760" height="460" alt="" loading="lazy"/><span>{diagramIn(lang, section.diagram).title}<ArrowRight size={16}/></span></button>)}</div>
      <div className="study-assignment"><strong>{tr('Şemada bul, kendi cümlenle anlat')}</strong><p>{guide.task}</p><details><summary>{tr('Örnek yanıtı karşılaştır')}</summary><p>{guide.answer}</p></details></div>
      <aside><strong>{tr('Sık karıştırılan nokta')}</strong><p>{guide.mistake}</p></aside>
      <small>{tr('Proje için hazırlanmış çalışma rehberi · Hocanın sınav sorusu değildir. Şemalar sadeleştirilmiş ve ölçeksizdir.')}</small>
    </section>}
    <details className="mobile-toc" ref={tocDetails}><summary><List size={17}/> {tr('Bu derste neler var?')}<ChevronDown size={16}/></summary><nav aria-label={tr('Mobil içindekiler')}>{toc}</nav></details>
    <div className="sheet-handle" role="separator" aria-label={tr('Konu metni panelini büyüt veya küçült')} aria-expanded={sheetOpen} onPointerDown={onSheetDown} onPointerMove={onSheetMove} onPointerUp={onSheetUp} onPointerCancel={onSheetUp}><GripHorizontal size={16}/><span>{sheetOpen ? tr('Konu anlatımı') : tr('Konu anlatımını çekmecede aç')}</span></div>
    <div className="lesson-layout"><aside className="lesson-toc"><div className="toc-sticky"><div className="eyebrow">{tr('İÇİNDEKİLER')}</div><nav aria-label={tr('Ders içindekiler')}>{toc}</nav><div className="toc-pdf"><FileText size={21}/><strong>{tr('Özgün kaynağa dön.')}</strong><p>{tr('Slaytların tamamı ve hocanın kullandığı şekiller PDF’de.')}</p><button onClick={() => onPdf(note)}>{tr('PDF’yi aç')} <ArrowUpRight size={15}/></button>{video && <>{' '}<div className="toc-video"><PlayCircle size={19}/><strong>{tr('Dinleyerek pekiştir.')}</strong><p>{tr('Bu dersin NotebookLM video anlatımı {time} sürüyor.', { time: formatDuration(video.seconds) })}</p><button onClick={() => onVideo(note)}>{tr('Videoyu aç')} <ArrowUpRight size={15}/></button></div></>}</div></div></aside>
      <article className="lesson-content" ref={content} dir="auto" aria-label={`${note.title} ${tr('KONU ANLATIMI')}`}><div className="lesson-scope"><span>{tr('DERSİN YOL HARİTASI')}</span><p>{lesson.scope}</p></div>
        {lesson.sections.map((section, i) => <section className="lesson-section" key={section.id}><div className="lesson-section-title"><span>{String(i + 1).padStart(2, '0')}</span><h2 id={`lesson-${section.id}`} tabIndex={-1}>{section.title}</h2></div>
          {section.paragraphs?.map((p, j) => <p key={j}>{p}</p>)}
          {section.flow && <ol className="concept-flow" aria-label={tr('Sıralı anatomik akış')}>{section.flow.map((step, j) => <li key={step}><span>{String(j + 1).padStart(2, '0')}</span>{step}{j < section.flow.length - 1 && <ArrowRight size={15}/>}</li>)}</ol>}
          {section.table && <ComparisonTable table={section.table} title={section.title}/>}
          {section.bullets && <ul className="lesson-bullets">{section.bullets.map(b => <li key={b}>{b}</li>)}</ul>}
          {section.subsections?.map((subsection, j) => <div className="lesson-subsection" key={subsection.title}>
            <h3 id={`lesson-${section.id}-detail-${j + 1}`} tabIndex={-1}>{subsection.title}</h3>
            {subsection.paragraphs?.map((p, k) => <p key={k}>{p}</p>)}
            {subsection.table && <ComparisonTable table={subsection.table} title={subsection.title}/>}
          </div>)}
          <ExamTeaching number={note.number} section={section.id} items={teachingIn(lang, note.number, teachingForSection(note.number, section.id))}/>
          {section.diagram && <InstructionalFigure diagramId={section.diagram} number={`${String(note.number).padStart(2, '0')}.${String(i + 1).padStart(2, '0')}`}/>}
          {section.callout && <aside className="lesson-callout"><span>{tr('AKLINDA KALSIN')}</span><p>{section.callout}</p></aside>}
          {clinicalBySection.has(i) && <aside className="clinical-note"><span>{tr('KLİNİK BAĞLANTI')}</span><p>{clinicalBySection.get(i)[clinicalLang]}</p><small>{tr('Eğitim amaçlıdır; klinik rehber değildir.')}</small></aside>}
          <div className="section-source"><FileText size={12}/><span>{section.source} · {tr('Kaynak konu aralığı')}</span></div>
        </section>)}
        <section className="glossary-section"><div className="lesson-section-title"><span>＋</span><h2 id="lesson-glossary" tabIndex={-1}>{tr('Küçük bir terim rehberi')}</h2></div><p>{tr('Bu derste karşılaştığın sözcüklere hızlı bir dönüş.')}</p><dl className="glossary-grid">{lesson.glossary.map(([term, definition]) => <div key={term}><dt>{term}</dt><dd>{definition}</dd></div>)}</dl></section>
        {taTerms.length > 0 && <section className="ta-section"><div className="lesson-section-title"><span>TA</span><h2 id="lesson-ta" tabIndex={-1}>{tr('Terminologia Anatomica kartları')}</h2></div><p>{tr('Her Türkçe terimin yanında uluslararası Latince karşılığı. Yıldıza dokunursan terim tekrar defterine düşer.')}</p><ul className="ta-grid">{taTerms.map(term => <li key={term.la}><button className={`ta-star ${isFavorite(term.la) ? 'is-fav' : ''}`} aria-pressed={isFavorite(term.la)} aria-label={isFavorite(term.la) ? tr('Tekrar listesinden çıkar') : tr('Tekrar listesine ekle')} onClick={() => toggleFavorite(term)}><Star size={13} fill={isFavorite(term.la) ? 'currentColor' : 'none'}/></button><strong>{term.la}</strong><span>{term.tr}</span>{term.en && <em>{term.en}</em>}</li>)}</ul></section>}
        {note.number >= 1 && <MiniTest number={note.number}/>}
        <section className="review-section"><div className="eyebrow">{tr('ÖĞRENDİKLERİNİ PEKİŞTİR')}</div><h2 id="lesson-review" tabIndex={-1}>{tr('Okudun. Peki, hatırlıyor musun?')}</h2><p>{tr('Önce kendin yanıtla, sonra cevabı aç. Bunlar konu anlatımı için hazırlanmış tekrar sorularıdır; hocanın sınav soruları değildir.')}</p>{lesson.review.map((item, i) => <details key={item.q}><summary><span>{String(i + 1).padStart(2, '0')}</span>{item.q}<ChevronDown size={17}/></summary><p>{item.a}</p></details>)}</section>
        {lessonQuizSets.length > 0 && <section className="lesson-quiz-bridge" aria-labelledby="lesson-quiz-heading">
          <div className="eyebrow">{tr('BU DERSİN SORULARI')}</div>
          <h2 id="lesson-quiz-heading" tabIndex={-1}>{tr('Okudun. Şimdi soruyla sına.')}</h2>
          <p>{tr('Bu ders için yazılmış yerel quiz seti ve süre tutan sınav kâğıdı hazır. Yanıtlar ve ustalık kaydı yalnız bu cihazda saklanır.')}</p>
          <div className="lesson-quiz-cards">{lessonQuizSets.map(set => {
            const bank = quizQuestionsIn(lang, set.id);
            const mastery = setMastery(quizHistory, set.id);
            return <article className="lesson-quiz-card" key={set.id}>
              <figure aria-hidden="true"><img src={figureSrc(set.diagram)} width="760" height="460" loading="lazy" alt=""/></figure>
              <div className="lesson-quiz-copy">
                <h3>{set.title}</h3>
                <p>{set.description}</p>
                <ul className="lesson-quiz-facts">
                  <li><ClipboardCheck size={13}/> {tr('{n} soru', { n: bank.length })}</li>
                  <li><FileText size={13}/> {tr('{n} şekilli soru', { n: bank.filter(item => item.figure).length })}</li>
                  <li><Timer size={13}/> {mastery.mastery === null ? tr('Henüz çözülmedi') : tr('Ustalığın %{mastery}', { mastery: mastery.mastery })}</li>
                </ul>
                <div className="lesson-quiz-actions">
                  <button className="primary-button" onClick={() => onQuiz(set)}>{tr('Adım adım çöz')} <ArrowRight size={15}/></button>
                  <button className="lesson-quiz-exam" onClick={() => onExam(set.id)}><Timer size={15}/> {tr('Sınav modunda çöz')}</button>
                </div>
              </div>
            </article>;
          })}</div>
          <p className="lesson-quiz-note">{tr('Karışık kâğıt tüm derslerden soru çeker; zayıf konu kâğıdı yalnız tekrar gereken konuları sorar.')} <button className="text-button" onClick={() => onExam('')}><Timer size={13}/> {tr('Karışık sınava gir')}</button></p>
        </section>}
        <details className="lesson-notes">
          <summary><PenLine size={16}/> <span>{tr('Bu ders için kişisel notlarım')}</span>{personalNote.trim() && <i className="lesson-notes-dot" aria-label={tr('Not kayıtlı')}/>}<ChevronDown size={15}/></summary>
          <div className="lesson-notes-body">
            <label htmlFor={`lesson-note-input-${note.number}`}>{tr('Kendi özetin veya sınav hatırlatmaların yalnız bu tarayıcıda saklanır.')}</label>
            <textarea
              id={`lesson-note-input-${note.number}`}
              rows={4}
              maxLength={4000}
              value={personalNote}
              onChange={e => savePersonalNote(e.target.value)}
              placeholder={tr('Örn. Karıştırılan yapılar, kısa ezber ipuçları…')}
            />
          </div>
        </details>
        <div className="lesson-completion"><div><CheckCircle2 size={25}/><span><strong>{tr('Bir konu daha, bir adım daha.')}</strong><small>{tr('Okundu durumu bu tarayıcıda saklanır.')}</small></span></div><button className={`complete-button ${completed ? 'completed' : ''}`} onClick={() => onComplete(note.id)}>{completed ? <CheckCircle2 size={17}/> : <Check size={17}/>} {completed ? tr('Okundu olarak işaretlendi') : tr('Okundu olarak işaretle')}</button></div>
        <div className="lesson-source-footer"><span>{tr('ÖZGÜN KAYNAK')}</span><p>{tr('Dr. Öğr. Gör. Bekir Dağdeviren')} · <button onClick={() => onPdf(note)}>{note.original} <ArrowUpRight size={13}/></button></p><small>{tr('Bu konu anlatımı kaynak notlar temel alınarak proje için yazılmıştır; hocanın birebir metni veya onayladığı bir yayın değildir. Sayfa referansları kaynak konuyu belirtir; açıklayıcı ek bilgiler ve düzeltmeler içerir. Konu içindeki numaralı şemalar proje için hazırlanmıştır; sadeleştirilmiştir ve ölçekli anatomik atlas çizimleri değildir. Yapay zekâ ile üretilmiş kapak görseli hocanın PDF’sinden alınmamıştır ve anatomik hata içerebilir. Eğitim amaçlıdır; klinik referans değildir.')}</small></div>
        <nav className="lesson-next-prev" aria-label={tr('Dersler arasında gezinme')}>{index > 0 ? <button onClick={() => onNavigate(bookNotes[index - 1])}><ArrowLeft size={18}/><span><small>{tr('ÖNCEKİ NOT')}</small>{bookNotes[index - 1].title}</span></button> : <button onClick={onBack}><ArrowLeft size={18}/><span><small>{tr('BAŞLANGIÇ NOKTAN')}</small>{tr('Ders kütüphanesi')}</span></button>}{index < bookNotes.length - 1 && <button onClick={() => onNavigate(bookNotes[index + 1])}><span><small>{tr('SONRAKİ NOT')}</small>{bookNotes[index + 1].title}</span><ArrowRight size={18}/></button>}</nav>
      </article>
    </div>
    {progress > 22 && !sheetOpen && <button type="button" className="lesson-back-top" aria-label={tr('Yukarı çık')} title={tr('Yukarı çık')} onClick={scrollToTop}><ArrowUp size={18}/></button>}
  </div>;
}
