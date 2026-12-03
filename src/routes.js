import { lazy } from 'react';

// Route-level code splitting. Only the shell, the home page and the library grid
// ship in the entry bundle; every other workspace is fetched on demand. The same
// loader backs React.lazy and the intent/idle prefetch below, so a hovered menu
// item is usually already parsed by the time it is clicked.
const loaders = {
  sections: () => import('./SectionLab'),
  lens: () => import('./ResearchLens'),
  planner: () => import('./LessonPlanner'),
  lesson: () => import('./LessonPage'),
  practice: () => import('./PracticePage'),
  atlas: () => import('./AtlasPage'),
  quizzes: () => import('./QuizPage'),
  exam: () => import('./ExamPage'),
  videos: () => import('./VideosPage'),
  review: () => import('./ReviewPage'),
  sources: () => import('./ResourcesPage'),
  community: () => import('./CommunityPage'),
};
// Pages that lead straight into another chunk: the library opens lessons.
const related = { library: ['lesson'], saved: ['lesson'], home: ['lesson'] };

export const lazyPages = Object.fromEntries(Object.entries(loaders).map(([id, load]) => [id, lazy(load)]));

const requested = new Set();
export function preloadPage(id) {
  for (const key of [id, ...(related[id] || [])]) {
    if (!loaders[key] || requested.has(key)) continue;
    requested.add(key);
    // A failed prefetch (offline, deploy in progress) is retried on the real navigation.
    loaders[key]().catch(() => requested.delete(key));
  }
}

// Warm every route once the browser is idle, one chunk at a time, unless the
// visitor asked to save data. The service worker keeps them for offline use.
export function preloadAllWhenIdle(delay = 2500) {
  if (typeof window === 'undefined') return () => {};
  const connection = navigator.connection;
  if (connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType || '')) return () => {};
  const idle = window.requestIdleCallback || (cb => setTimeout(() => cb({ timeRemaining: () => 8 }), 200));
  const cancelIdle = window.cancelIdleCallback || clearTimeout;
  const queue = Object.keys(loaders);
  let handle = null;
  let cancelled = false;
  const step = () => {
    if (cancelled) return;
    const next = queue.shift();
    if (!next) return;
    preloadPage(next);
    handle = idle(step, { timeout: 4000 });
  };
  const timer = setTimeout(() => { handle = idle(step, { timeout: 4000 }); }, delay);
  return () => { cancelled = true; clearTimeout(timer); if (handle) cancelIdle(handle); };
}
