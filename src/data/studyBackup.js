// Local study data export/import helpers (no backend, allowlisted keys only).
export const BACKUP_VERSION = 1;
export const LESSON_NOTES_KEY = 'anatomi-lesson-notes-v1';

export const BACKUP_KEYS = [
  'anatom-saved',
  'anatom-completed',
  'anatom-last',
  'anatomi-last-mode',
  'anatomi-reading-size',
  'anatomi-favorites',
  'anatomi-review-queue-v1',
  'anatomi-quiz-history-v1',
  'anatomi-quiz-saved',
  'anatomi-quiz-studied',
  'anatomi-quiz-last',
  'anatomi-practice-v1',
  LESSON_NOTES_KEY,
  'anatomi-research-dossier-v1',
  'anatomi-plan-library-v2',
  'anatomi-lesson-plan-v1',
  'anatomi-topluluk-kaydedilenler',
];

const ALLOWLIST = new Set(BACKUP_KEYS);

export function exportStudyBackup(storage = (typeof localStorage === 'undefined' ? null : localStorage)) {
  const data = {};
  if (storage) {
    for (const key of BACKUP_KEYS) {
      let raw;
      try { raw = storage.getItem(key); } catch { raw = null; }
      if (raw === null || raw === undefined) continue;
      try { data[key] = JSON.parse(raw); } catch { data[key] = raw; }
    }
  }
  return {
    app: 'ANATOMI',
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    data,
  };
}

export function parseStudyBackup(rawText) {
  let parsed;
  try {
    parsed = JSON.parse(String(rawText));
  } catch {
    return { ok: false, error: 'invalidJson' };
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'invalidSchema' };
  }
  if (parsed.app !== 'ANATOMI' || parsed.version !== BACKUP_VERSION) {
    return { ok: false, error: 'unsupportedVersion' };
  }
  if (!parsed.data || typeof parsed.data !== 'object' || Array.isArray(parsed.data)) {
    return { ok: false, error: 'invalidData' };
  }
  const filtered = {};
  for (const [key, value] of Object.entries(parsed.data)) {
    if (ALLOWLIST.has(key)) filtered[key] = value;
  }
  return { ok: true, data: filtered, keys: Object.keys(filtered) };
}

export function applyStudyBackup(storage, parsedResult) {
  if (!storage || !parsedResult?.ok || !parsedResult.data) {
    return { ok: false, restoredKeys: [] };
  }
  const restoredKeys = [];
  for (const [key, value] of Object.entries(parsedResult.data)) {
    if (!ALLOWLIST.has(key)) continue;
    try {
      const serialized = typeof value === 'string' ? value : JSON.stringify(value);
      storage.setItem(key, serialized);
      restoredKeys.push(key);
    } catch {
      /* Continue restoring remaining keys when storage is tight. */
    }
  }
  return { ok: true, restoredKeys };
}
