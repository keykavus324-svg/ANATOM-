import { useCallback, useEffect, useState } from 'react';
import {
  REVIEW_QUEUE_KEY,
  cardOf,
  cleanQueue,
  dueCardIds,
  dropCard,
  queueStats,
  recordCard,
} from '../data/spacedRepetition.js';

// Cihaz yereli tekrar kuyruğu. Depolama isteğe bağlıdır: tarayıcı localStorage'ı
// engellerse kuyruk yalnız oturum içinde yaşar ve `storageError` bildirilir.
const SYNC_EVENT = 'anatomi-review-queue';

function readQueue() {
  try { return cleanQueue(JSON.parse(localStorage.getItem(REVIEW_QUEUE_KEY))); } catch { return {}; }
}

function writeQueue(next) {
  try {
    localStorage.setItem(REVIEW_QUEUE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(SYNC_EVENT));
    return true;
  } catch {
    return false; // gizli mod: kuyruk yalnız bu oturumda geçerli
  }
}

export function useReviewQueue() {
  const [queue, setQueue] = useState(readQueue);
  const [storageError, setStorageError] = useState(false);

  // Aynı sekmedeki başka bileşenler (mastery paneli, tekrar sayfası) ve diğer
  // sekmeler kuyruğu değiştirdiğinde sessizce eşitle.
  useEffect(() => {
    const sync = () => setQueue(readQueue());
    window.addEventListener(SYNC_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => { window.removeEventListener(SYNC_EVENT, sync); window.removeEventListener('storage', sync); };
  }, []);

  const apply = useCallback(next => {
    setQueue(next);
    if (!writeQueue(next)) setStorageError(true);
  }, []);

  const record = useCallback((id, quality, now = Date.now()) => {
    setQueue(current => {
      const next = recordCard(current, id, quality, now);
      if (!writeQueue(next)) setStorageError(true);
      return next;
    });
  }, []);

  const forget = useCallback(id => apply(dropCard(readQueue(), id)), [apply]);
  const reset = useCallback(() => apply({}), [apply]);

  const dueIds = dueCardIds(queue);
  const stats = queueStats(queue);

  return {
    queue,
    record,
    forget,
    reset,
    has: id => Boolean(queue && Object.hasOwn(queue, id)),
    cardOf: id => cardOf(queue, id),
    dueIds,
    dueCount: stats.due,
    stats,
    storageError,
  };
}
