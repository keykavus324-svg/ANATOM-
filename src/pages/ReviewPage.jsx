import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  Check,
  Download,
  Flame,
  Layers,
  RotateCw,
  Shuffle,
  Star,
  StarOff,
  TrendingUp,
  Upload,
} from 'lucide-react';
import { useFavorites } from '../hooks/useFavorites.js';
import { useReviewQueue } from '../hooks/useReviewQueue.js';
import { useI18n } from '../i18n.jsx';
import { quizSetsIn, quizQuestionsIn } from '../content/quizI18n.js';
import { quizSets } from '../content/quizBank.js';
import { TERMS } from '../content/terminology.js';
import { practiceBank } from '../data/practice.js';
import { daysUntil } from '../data/spacedRepetition.js';
import { accuracyByCategory, streakDays, weeklyActivity } from '../data/quizProgress.js';
import { exportStudyBackup, parseStudyBackup, applyStudyBackup } from '../data/studyBackup.js';
import { quizHash, pageHash } from '../routing.js';
import { MeterBars } from '../components/QuizQuestion.jsx';

function shuffleList(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Tekrar defteri: yıldızlanan terimler, sınav/quizden gelen aralıklı tekrar
// kuyruğu, bilgi kartları ve haftalık çalışma özeti aynı sayfada buluşur. Tüm kayıtlar yalnız
// bu cihazda tutulur; hiçbir veri gönderilmez.
export default function ReviewPage({ onLesson, onRestore, savedCount = 0, completedCount = 0, totalCount = 0, progress }) {
  const { tr, lang } = useI18n();
  const { favorites, toggleFavorite } = useFavorites();
  const review = useReviewQueue();
  const history = progress?.history || [];
  const { queue, dueIds } = review;

  const localizedSets = useMemo(() => quizSetsIn(lang), [lang]);
  const practiceById = useMemo(() => practiceBank(lang).questionById, [lang]);

  // Kuyruk kimlikleri okunabilir kartlara çevrilir: quiz sorusu, şema pratiği
  // sorusu veya yıldızlı terim. Çeviri, kuyruğun kendisi dilden bağımsızken
  // görünümün her dilde doğru adla açılmasını sağlar.
  const dueCards = useMemo(() => dueIds.map(id => describeCard(id, { lang, localizedSets, practiceById, favorites, tr })).filter(Boolean), [dueIds, lang, localizedSets, practiceById, favorites, tr]);
  const scheduledCount = review.stats.scheduled;
  const week = useMemo(() => weeklyActivity(history), [history]);
  const streak = useMemo(() => streakDays(history), [history]);
  const categories = useMemo(() => accuracyByCategory(history, id => quizSets.find(set => set.id === id)?.category), [history]);

  // Flashcard study deck state
  const [deckSource, setDeckSource] = useState('terms');
  const [lessonFilter, setLessonFilter] = useState('all');
  const [direction, setDirection] = useState('la-tr');
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const effectiveSource = useMemo(() => {
    if (deckSource === 'due' && dueCards.length === 0) return favorites.length > 0 ? 'fav' : 'terms';
    if (deckSource === 'fav' && favorites.length === 0) return dueCards.length > 0 ? 'due' : 'terms';
    return deckSource;
  }, [deckSource, dueCards.length, favorites.length]);

  const rawDeck = useMemo(() => {
    if (effectiveSource === 'due') {
      return dueCards.map(card => ({
        id: card.id,
        la: card.title,
        tr: card.source,
        en: card.snippet || '',
        lesson: card.lesson,
      }));
    }
    if (effectiveSource === 'fav') {
      return favorites.map(term => ({
        id: `term:${term.la}`,
        la: term.la,
        tr: term.tr || '',
        en: term.en || '',
        lesson: term.lesson,
      }));
    }
    const filtered = lessonFilter === 'all' ? TERMS : TERMS.filter(term => term.lesson === Number(lessonFilter));
    return filtered.map(term => ({
      id: `term:${term.la}`,
      la: term.la,
      tr: term.tr,
      en: term.en || '',
      lesson: term.lesson,
    }));
  }, [effectiveSource, dueCards, favorites, lessonFilter]);

  const deck = useMemo(() => (shuffleSeed === 0 ? rawDeck : shuffleList(rawDeck)), [rawDeck, shuffleSeed]);
  const safeIndex = deck.length ? Math.min(cardIndex, deck.length - 1) : 0;
  const activeCard = deck[safeIndex] || null;

  useEffect(() => {
    setCardIndex(0);
    setFlipped(false);
  }, [effectiveSource, lessonFilter, direction, shuffleSeed]);

  // Backup / restore state
  const [backupStatus, setBackupStatus] = useState('');
  const [backupError, setBackupError] = useState(false);
  const fileRef = useRef(null);

  const handleExport = () => {
    try {
      const payload = exportStudyBackup(localStorage);
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `anatomi-yedek-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setBackupError(false);
      setBackupStatus(tr('Çalışma verilerin JSON olarak dışa aktarıldı.'));
    } catch {
      setBackupError(true);
      setBackupStatus(tr('Geçersiz yedek dosyası.'));
    }
  };

  const handleImport = async event => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseStudyBackup(text);
      if (!parsed.ok) {
        setBackupError(true);
        setBackupStatus(tr('Geçersiz yedek dosyası.'));
        return;
      }
      applyStudyBackup(localStorage, parsed);
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new Event('anatomi-favorites'));
      window.dispatchEvent(new Event('anatomi-review-queue'));
      onRestore?.();
      setBackupError(false);
      setBackupStatus(tr('Yedek geri yüklendi.'));
    } catch {
      setBackupError(true);
      setBackupStatus(tr('Geçersiz yedek dosyası.'));
    }
  };

  const recordFlashcard = quality => {
    if (!activeCard) return;
    review.record(activeCard.id, quality);
    setFlipped(false);
    if (deck.length > 1) setCardIndex(i => (i + 1) % deck.length);
  };

  const frontText = activeCard ? (direction === 'la-tr' ? activeCard.la : activeCard.tr) : '';
  const backText = activeCard ? (direction === 'la-tr' ? activeCard.tr : activeCard.la) : '';
  const backSub = activeCard?.en || '';

  return <div className="review-page">
    <div className="eyebrow"><span/> {tr('TEKRAR DEFTERİ')} <i>ANATOMİ</i></div>
    <h1>{tr('Tekrar Edilecekler')}</h1>
    <p className="review-intro">{tr('Terim kartlarındaki yıldız, sınavdaki “zorlandım” işareti ve yanlış sorular bu sayfada 1, 3 ve 7 günlük aralıklarla yeniden karşına çıkar. Kayıtlar yalnız bu cihazda saklanır.')}</p>

    <section className="review-queue" aria-labelledby="review-queue-heading">
      <header className="review-queue-head">
        <h2 id="review-queue-heading"><CalendarClock size={19}/> {tr('Bugünün tekrar kuyruğu')}</h2>
        <span className="review-queue-count">{tr('{due} tekrar · {scheduled} planlı', { due: review.stats.due, scheduled: scheduledCount })}</span>
      </header>
      {dueCards.length === 0
        ? <div className="review-queue-empty">
            {queue && Object.keys(queue).length > 0
              ? <p>{tr('Bugün için planlanan tekrar yok. Kuyruğundaki {n} kart planlanan günlerinde yeniden karşına çıkacak.', { n: Object.keys(queue).length })}</p>
              : <p>{tr('Kuyruk boş. Quizlerde yanlış yaptığın veya “zorlandım” dediğin sorular burada otomatik birikir.')}</p>}
          </div>
        : <ul className="review-list">
          {dueCards.map(card => <li key={card.id} className="review-card">
            <div className="review-card-body">
              <strong>{card.title}</strong>
              <span>{card.source}</span>
              {card.snippet && <em>{card.snippet}</em>}
            </div>
            <div className="review-actions">
              {card.lesson != null && <button onClick={() => onLesson?.(card.lesson)}>{tr('Ders {n}', { n: String(card.lesson).padStart(2, '0') })} <ArrowRight size={14}/></button>}
              {card.href && <a href={card.href}>{card.linkLabel || tr('Aç')} <ArrowRight size={14}/></a>}
              <button className="review-good" onClick={() => review.record(card.id, 'good')}><Check size={15}/> {tr('Biliyordum')}</button>
              <button className="review-hard" onClick={() => review.record(card.id, 'hard')}><Flame size={15}/> {tr('Zorlandım')}</button>
            </div>
          </li>)}
        </ul>}
    </section>

    <section className="review-flashcards" aria-labelledby="review-flashcards-heading">
      <header className="review-queue-head">
        <h2 id="review-flashcards-heading"><Layers size={19}/> {tr('Bilgi kartları')}</h2>
        <span className="review-queue-count">{deck.length ? `${safeIndex + 1} / ${deck.length}` : '0'}</span>
      </header>
      <div className="flashcard-controls">
        <div className="flashcard-sources" role="group" aria-label={tr('Kart kaynağı')}>
          {dueCards.length > 0 && <button type="button" aria-pressed={effectiveSource === 'due'} onClick={() => setDeckSource('due')}>{tr('Bugünün kuyruğu')} <span>{dueCards.length}</span></button>}
          {favorites.length > 0 && <button type="button" aria-pressed={effectiveSource === 'fav'} onClick={() => setDeckSource('fav')}>{tr('Yıldızlı terimler')} <span>{favorites.length}</span></button>}
          <button type="button" aria-pressed={effectiveSource === 'terms'} onClick={() => setDeckSource('terms')}>{tr('Tüm TA terimleri')} <span>{TERMS.length}</span></button>
        </div>
        <div className="flashcard-options">
          {effectiveSource === 'terms' && <select aria-label={tr('Ders')} value={lessonFilter} onChange={e => setLessonFilter(e.target.value)}>
            <option value="all">{tr('Tüm dersler')}</option>
            {Array.from({ length: 12 }, (_, i) => i + 1).map(n => <option key={n} value={String(n)}>{tr('Ders {n}', { n: String(n).padStart(2, '0') })}</option>)}
          </select>}
          <button type="button" className="flashcard-dir-btn" onClick={() => setDirection(d => d === 'la-tr' ? 'tr-la' : 'la-tr')}>
            <RotateCw size={13}/> {direction === 'la-tr' ? tr('Latince → Türkçe') : tr('Türkçe → Latince')}
          </button>
          <button type="button" className="flashcard-shuffle-btn" onClick={() => setShuffleSeed(s => s + 1)}>
            <Shuffle size={13}/> {tr('Karıştır')}
          </button>
        </div>
      </div>
      {activeCard ? <div className="flashcard-deck">
        <button
          type="button"
          className={`flashcard ${flipped ? 'is-flipped' : ''}`}
          aria-pressed={flipped}
          aria-label={tr('Kartı çevir')}
          onClick={() => setFlipped(f => !f)}
          onKeyDown={e => {
            if (e.key === ' ') {
              e.preventDefault();
              setFlipped(f => !f);
            }
          }}
        >
          <span className="flashcard-face flashcard-front">
            <small>{tr('Ön yüz')}{activeCard.lesson != null ? ` · ${tr('Ders {n}', { n: String(activeCard.lesson).padStart(2, '0') })}` : ''}</small>
            <strong>{frontText}</strong>
            <em>{tr('Boşluk tuşuyla çevir')}</em>
          </span>
          <span className="flashcard-face flashcard-back">
            <small>{tr('Arka yüz')}</small>
            <strong>{backText}</strong>
            {backSub && <em>{backSub}</em>}
          </span>
        </button>
        <div className="flashcard-actions">
          <button type="button" className="flashcard-nav-btn" aria-label={tr('Önceki')} disabled={deck.length <= 1} onClick={() => { setFlipped(false); setCardIndex(i => (i - 1 + deck.length) % deck.length); }}><ArrowLeft size={15}/></button>
          <button type="button" className="review-good" onClick={() => recordFlashcard('good')}><Check size={15}/> {tr('Biliyordum')}</button>
          <button type="button" className="review-hard" onClick={() => recordFlashcard('hard')}><Flame size={15}/> {tr('Zorlandım')}</button>
          <button type="button" className="flashcard-nav-btn" aria-label={tr('Sonraki')} disabled={deck.length <= 1} onClick={() => { setFlipped(false); setCardIndex(i => (i + 1) % deck.length); }}><ArrowRight size={15}/></button>
        </div>
      </div> : <div className="review-queue-empty"><p>{tr('Çalışılacak kart yok.')}</p></div>}
    </section>

    <section className="review-stats" aria-labelledby="review-stats-heading">
      <header className="review-queue-head">
        <h2 id="review-stats-heading"><TrendingUp size={19}/> {tr('Bu haftanın özeti')}</h2>
        <span className="review-queue-count">{streak > 0 ? tr('{n} günlük seri', { n: streak }) : tr('Seri bekliyor')}</span>
      </header>
      <div className="review-stats-grid">
        <div className="review-stat">
          <strong>{week.questions}</strong>
          <span>{tr('Bu hafta çözülen soru')}</span>
        </div>
        <div className="review-stat">
          <strong>{week.questions ? `%${Math.round(week.accuracy * 100)}` : '—'}</strong>
          <span>{tr('Haftalık doğruluk')}</span>
        </div>
        <div className="review-stat">
          <strong>{streak}</strong>
          <span>{tr('Gün süren seri')}</span>
        </div>
        <div className="review-stat">
          <strong>{totalCount ? `${completedCount} / ${totalCount}` : '0'}</strong>
          <span>{tr('Okundu işaretli not')}</span>
          <small>{tr('{saved} kaydedilen', { saved: savedCount })}</small>
        </div>
      </div>
      <div className="review-week" role="img" aria-label={tr('Son 7 günün çözüm dökümü')}>
        {week.days.map((day, i) => <span key={i} className={`review-day ${day.questions ? (day.correct / day.questions >= 0.7 ? 'good' : 'mid') : 'empty'}`} style={{ height: `${Math.max(6, Math.round(day.questions / week.peak * 100))}%` }} title={tr('{n} soru', { n: day.questions })}/>)}
      </div>
      <p className="review-week-caption">{tr('Son 7 gün · günlük çözülen soru sayısı')}</p>
      {categories.length > 0 && <>
        <h3 className="review-stats-sub">{tr('Sistem bazlı doğruluk')}</h3>
        <MeterBars items={categories.map(entry => ({ label: entry.category, value: Math.round(entry.accuracy * 100), note: tr('{correct} / {total} doğru', { correct: entry.correct, total: entry.total }) }))}/>
      </>}
    </section>

    <section className="review-terms" aria-labelledby="review-terms-heading">
      <header className="review-queue-head">
        <h2 id="review-terms-heading"><Star size={19}/> {tr('Yıldızlı terimler')}</h2>
        <span className="review-queue-count">{favorites.length}</span>
      </header>
      {favorites.length === 0
        ? <div className="review-queue-empty"><p>{tr('Bir dersin Terminologia Anatomica kartlarında yıldıza dokun, liste burada dolsun.')}</p></div>
        : <ul className="review-list">
          {favorites.map(term => {
            const cardId = `term:${term.la}`;
            const tracked = review.has(cardId);
            return <li key={term.la}>
              <div><strong>{term.la}</strong><span>{term.tr}</span>{term.en && <em>{term.en}</em>}</div>
              <div className="review-actions">
                <button onClick={() => onLesson?.(term.lesson)}>{tr('Ders {n}', { n: String(term.lesson).padStart(2, '0') })} <ArrowRight size={14}/></button>
                <button className={`review-hard ${tracked ? 'is-set' : ''}`} aria-pressed={tracked} onClick={() => review.record(cardId, 'hard')}><Flame size={15}/> {tracked ? tr('Zorlandım · {n} gün sonra tekrar', { n: daysUntil(review.cardOf(cardId)?.due) }) : tr('Zorlandım')}</button>
                <button className="icon-button" aria-label={tr('Tekrar listesinden çıkar')} onClick={() => toggleFavorite(term)}><StarOff size={16}/></button>
              </div>
            </li>;
          })}
        </ul>}
    </section>

    <section className="review-backup" aria-labelledby="review-backup-heading">
      <header className="review-queue-head">
        <h2 id="review-backup-heading"><Download size={19}/> {tr('Veri yedeği ve geri yükleme')}</h2>
      </header>
      <p className="review-backup-note">{tr('Çalışma kayıtların yalnız bu cihazda saklanır; başka cihaza taşımak için JSON yedeği indirebilirsin.')}</p>
      <div className="review-backup-actions">
        <button type="button" className="primary-button" onClick={handleExport}><Download size={15}/> {tr('Yedeği indir (.json)')}</button>
        <button type="button" className="review-backup-import" onClick={() => fileRef.current?.click()}><Upload size={15}/> {tr('Yedekten geri yükle')}</button>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={handleImport}/>
      </div>
      {backupStatus && <p className={`review-backup-status ${backupError ? 'is-error' : ''}`} role="status">{backupStatus}</p>}
    </section>
  </div>;
}

// Kuyruk kimliğini okunabilir bir karta çevirir; bilinmeyen kimlikler (eski
// derlemelerden kalan) sessizce atlanır.
function describeCard(id, { lang, localizedSets, practiceById, favorites, tr }) {
  const quizMatch = /^quiz:([^:]+):(.+)$/.exec(id);
  if (quizMatch) {
    const [, setId, questionId] = quizMatch;
    const set = localizedSets.find(item => item.id === setId);
    const question = quizQuestionsIn(lang, setId)?.find(item => item.id === questionId);
    if (!question || !set) return null;
    return {
      id,
      title: question.text,
      source: `${set.title} · ${question.topic}`,
      snippet: question.why,
      lesson: set.lesson ?? null,
      href: quizHash(set),
      linkLabel: tr('Quiz setini aç'),
    };
  }
  const practice = practiceById[id];
  if (practice) {
    const practical = Boolean(practice.diagram);
    return {
      id,
      title: practice.q || practice.text,
      source: practical ? tr('Şema pratiği · {topic}', { topic: practice.topic }) : tr('Bilgi pratiği · {topic}', { topic: practice.topic }),
      snippet: practice.hint || practice.why,
      lesson: practice.lesson ?? null,
      href: pageHash('practice'),
      linkLabel: tr('Kendini sına'),
    };
  }
  if (id.startsWith('term:')) {
    const la = id.slice(5);
    const term = favorites.find(item => item.la === la);
    if (!term) return null;
    return {
      id,
      title: term.la,
      source: term.tr || '',
      snippet: term.en || null,
      lesson: term.lesson ?? null,
    };
  }
  return null;
}
