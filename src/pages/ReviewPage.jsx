import React, { useMemo } from 'react';
import {
  ArrowRight,
  CalendarClock,
  Check,
  Flame,
  Star,
  StarOff,
  TrendingUp,
} from 'lucide-react';
import { useFavorites } from '../hooks/useFavorites.js';
import { useReviewQueue } from '../hooks/useReviewQueue.js';
import { useI18n } from '../i18n.jsx';
import { quizSetsIn, quizQuestionsIn } from '../content/quizI18n.js';
import { quizSets } from '../content/quizBank.js';
import { practiceBank } from '../data/practice.js';
import { daysUntil } from '../data/spacedRepetition.js';
import { accuracyByCategory, streakDays, weeklyActivity } from '../data/quizProgress.js';
import { quizHash, pageHash } from '../routing.js';
import { MeterBars } from '../components/QuizQuestion.jsx';

// Tekrar defteri: yıldızlanan terimler, sınav/quizden gelen aralıklı tekrar
// kuyruğu ve haftalık çalışma özeti aynı sayfada buluşur. Tüm kayıtlar yalnız
// bu cihazda tutulur; hiçbir veri gönderilmez.
export default function ReviewPage({ onLesson, savedCount = 0, completedCount = 0, totalCount = 0, progress }) {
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
