import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AR_APP_SOURCE, arAppUrl } from '../src/data/arApp.js';
import { routeFromHash, pageHash } from '../src/routing.js';

test('AnatomiAR source points to the live app and GitHub repository', () => {
  assert.equal(AR_APP_SOURCE.title, 'AnatomiAR');
  assert.equal(AR_APP_SOURCE.author, 'Muhammet TUĞRUL');
  assert.equal(AR_APP_SOURCE.url, 'https://anatomi-ar-ruwp.arcada.app');
  assert.equal(AR_APP_SOURCE.repoUrl, 'https://github.com/keykavus324-svg/ANATOMY-AR');
  assert.equal(arAppUrl(), AR_APP_SOURCE.url);
});

test('routing supports #/ar and #/anatomi-ar aliases', () => {
  assert.equal(pageHash('ar'), '#/ar');
  assert.equal(routeFromHash('#/ar').page, 'ar');
  assert.equal(routeFromHash('#/anatomi-ar').page, 'ar');
  assert.equal(routeFromHash('#/atlas').page, 'atlas');
});

test('ArAppPage embeds AnatomiAR with camera permission and main.jsx imports it statically', () => {
  const page = readFileSync(new URL('../src/pages/ArAppPage.jsx', import.meta.url), 'utf8');
  assert.match(page, /allow="[^"]*camera[^"]*"/);
  assert.match(page, /AR_APP_SOURCE\.url/);
  assert.match(page, /AR_APP_SOURCE\.repoUrl/);
  const main = readFileSync(new URL('../src/main.jsx', import.meta.url), 'utf8');
  assert.match(main, /import ArAppPage from '\.\/pages\/ArAppPage\.jsx'/);
  assert.doesNotMatch(main, /lazy\(/);
});
