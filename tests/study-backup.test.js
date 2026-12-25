import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BACKUP_VERSION,
  BACKUP_KEYS,
  exportStudyBackup,
  parseStudyBackup,
  applyStudyBackup,
} from '../src/data/studyBackup.js';

function memoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: key => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => { map.set(key, String(value)); },
    dump: () => Object.fromEntries(map.entries()),
  };
}

test('exportStudyBackup emits schema metadata and only allowlisted keys', () => {
  const storage = memoryStorage({
    'anatom-saved': JSON.stringify(['id-1']),
    'anatomi-lesson-notes-v1': JSON.stringify({ 1: 'Özet notu' }),
    'unrelated-secret': 'do-not-export',
  });
  const backup = exportStudyBackup(storage);
  assert.equal(backup.app, 'ANATOMI');
  assert.equal(backup.version, BACKUP_VERSION);
  assert.ok(Date.parse(backup.exportedAt) > 0);
  assert.deepEqual(backup.data['anatom-saved'], ['id-1']);
  assert.deepEqual(backup.data['anatomi-lesson-notes-v1'], { 1: 'Özet notu' });
  assert.equal('unrelated-secret' in backup.data, false);
});

test('parseStudyBackup rejects corrupt JSON and unsupported versions', () => {
  assert.deepEqual(parseStudyBackup('{broken'), { ok: false, error: 'invalidJson' });
  assert.deepEqual(parseStudyBackup('[]'), { ok: false, error: 'invalidSchema' });
  assert.deepEqual(
    parseStudyBackup(JSON.stringify({ app: 'OTHER', version: 1, data: {} })),
    { ok: false, error: 'unsupportedVersion' },
  );
  assert.deepEqual(
    parseStudyBackup(JSON.stringify({ app: 'ANATOMI', version: 99, data: {} })),
    { ok: false, error: 'unsupportedVersion' },
  );
});

test('parseStudyBackup filters unknown keys and applyStudyBackup round-trips', () => {
  const raw = JSON.stringify({
    app: 'ANATOMI',
    version: BACKUP_VERSION,
    exportedAt: '2026-12-25T00:00:00.000Z',
    data: {
      'anatom-completed': ['d1', 'd2'],
      'anatomi-last-mode': 'pdf',
      'malicious-key': 'ignored',
    },
  });
  const parsed = parseStudyBackup(raw);
  assert.equal(parsed.ok, true);
  assert.deepEqual(parsed.keys.sort(), ['anatom-completed', 'anatomi-last-mode']);
  assert.equal('malicious-key' in parsed.data, false);

  const target = memoryStorage();
  const applied = applyStudyBackup(target, parsed);
  assert.equal(applied.ok, true);
  assert.deepEqual(applied.restoredKeys.sort(), ['anatom-completed', 'anatomi-last-mode']);
  assert.deepEqual(JSON.parse(target.getItem('anatom-completed')), ['d1', 'd2']);
  assert.equal(target.getItem('anatomi-last-mode'), 'pdf');
  assert.equal(target.getItem('malicious-key'), null);
  assert.ok(BACKUP_KEYS.includes('anatomi-lesson-notes-v1'));
});
