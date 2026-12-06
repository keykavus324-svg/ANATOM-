// Aralıklı tekrar (spaced repetition) kuyruğu — SM-2'nin sadeleştirilmiş bir
// basamağı. Yanlış yapılan veya "zorlandım" işaretlenen soru/terimler 1, 3 ve
// 7 gün sonra otomatik öne çıkar; hatırlananlar 14 ve 30 günlük basamaklara yükselir.
//
// Kuyruk tamamen saf ve depodan bağımsızdır; localStorage bağlantısı
// src/hooks/useReviewQueue.js içindedir. Depo kapalıysa liste yalnızca
// oturum boyunca tutulur, ekran hiç bozulmaz.
export const REVIEW_QUEUE_KEY = 'anatomi-review-queue-v1';
// stage 0 → 1 gün, stage 1 → 3 gün, stage 2 → 7 gün, sonra 14 ve 30 gün.
export const SR_INTERVALS = [1, 3, 7, 14, 30];
export const SR_QUALITIES = ['again', 'hard', 'good'];
const DAY = 86400000;
const MAX_STAGE = SR_INTERVALS.length - 1;

function isCard(value) {
  return value
    && Number.isInteger(value.stage) && value.stage >= 0 && value.stage <= MAX_STAGE
    && Number.isFinite(value.due) && value.due >= 0 && value.due <= 8640000000000000;
}

// Eski derlemeden kalan veya elle düzenlenmiş kayıtlar sessizce atılır; NaN veya
// sonsuz tarih üretmek yerine kuyruk temiz başlar.
export function cleanQueue(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value)
    .filter(([id, card]) => typeof id === 'string' && id.length > 0 && id.length < 200 && isCard(card))
    .map(([id, card]) => [id, { stage: card.stage, due: card.due }]));
}

export function stageIntervalDays(stage) {
  return SR_INTERVALS[Math.min(Math.max(stage, 0), MAX_STAGE)];
}

// quality: 'again' (yanlış) → bir sonraki gün; 'hard' (zorlandım) → üç gün;
// 'good' (hatırlandı) → bir basamak yukarı (7, 14, 30 gün).
export function recordCard(queue, id, quality, now = Date.now()) {
  if (!SR_QUALITIES.includes(quality)) return cleanQueue(queue);
  const cards = cleanQueue(queue);
  const previous = cards[id];
  if (quality === 'good' && !previous) return cards; // doğru bilinen yeni soru kuyruğa girmez
  const stage = quality === 'again' ? 0
    : quality === 'hard' ? Math.min(previous?.stage ?? 0, 0)
      : Math.min((previous?.stage ?? 0) + 1, MAX_STAGE);
  const days = quality === 'again' ? SR_INTERVALS[0]
    : quality === 'hard' ? SR_INTERVALS[1]
      : stageIntervalDays(stage);
  return { ...cards, [id]: { stage, due: now + days * DAY } };
}

export function dropCard(queue, id) {
  const cards = cleanQueue(queue);
  if (!Object.hasOwn(cards, id)) return cards;
  const next = { ...cards };
  delete next[id];
  return next;
}

export function cardOf(queue, id) {
  return cleanQueue(queue)[id] || null;
}

// Şu anda öne çıkması gereken kartlar; eskiden yeniye sıralı.
export function dueCardIds(queue, now = Date.now()) {
  return Object.entries(cleanQueue(queue))
    .filter(([, card]) => card.due <= now)
    .sort((a, b) => a[1].due - b[1].due)
    .map(([id]) => id);
}

export function queueStats(queue, now = Date.now()) {
  const cards = Object.values(cleanQueue(queue));
  return {
    due: cards.filter(card => card.due <= now).length,
    scheduled: cards.filter(card => card.due > now).length,
    total: cards.length,
  };
}

// Kartın bir sonraki öne çıkışına kalan gün (tavana yuvarlanır).
export function daysUntil(due, now = Date.now()) {
  if (!Number.isFinite(due)) return 0;
  return Math.max(0, Math.ceil((due - now) / DAY));
}
