import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  youtubeVideos, youtubeVideoIn, youtubeEmbedUrl, youtubeWatchUrl, youtubeThumbnailUrl,
  sidebarYoutubeVideos, homepageYoutubeVideos,
  YOUTUBE_CHANNEL_NAME, YOUTUBE_CHANNEL_URL, totalYoutubeSeconds,
} from '../src/content/youtubeVideos.js';

test('youtube catalog has unique, well-formed video ids', () => {
  assert.ok(youtubeVideos.length >= 2, 'the section should list at least two videos');
  const ids = youtubeVideos.map(video => video.id);
  assert.equal(new Set(ids).size, ids.length, 'a youtube id is listed twice');
  // YouTube video ids are 11 URL-safe characters.
  for (const id of ids) assert.match(id, /^[A-Za-z0-9_-]{11}$/, `suspicious id: ${id}`);
  for (const video of youtubeVideos) assert.ok(video.seconds > 60, `missing duration for ${video.id}`);
});

test('every youtube video has a title and summary in Turkish, English and Arabic', () => {
  for (const video of youtubeVideos) {
    for (const lang of ['tr', 'en', 'ar']) {
      const info = youtubeVideoIn(lang, video);
      assert.ok(info.title.length > 3, `missing ${lang} title for ${video.id}`);
      assert.ok(info.summary.length > 30, `missing ${lang} summary for ${video.id}`);
    }
    // Turkish is the source of truth and is returned unchanged.
    assert.equal(youtubeVideoIn('tr', video).title, video.title.tr);
  }
});

test('the sidebar section lists its own special videos', () => {
  const sidebar = sidebarYoutubeVideos();
  assert.ok(sidebar.length >= 2, 'the sidebar section should list at least two videos');
  for (const video of sidebar) assert.ok(youtubeVideos.includes(video), `sidebar video ${video.id} is not in the catalog`);
  // The two long-form lectures are the sidebar specials.
  assert.ok(sidebar.some(video => video.id === '2FZxfKVwzfQ'));
  assert.ok(sidebar.some(video => video.id === 'i7IFQKbVb9Q'));
});

test('the homepage section excludes the sidebar-only videos', () => {
  const homepageIds = homepageYoutubeVideos().map(video => video.id);
  assert.ok(!homepageIds.includes('2FZxfKVwzfQ'), 'sidebar video leaked onto the homepage');
  assert.ok(!homepageIds.includes('i7IFQKbVb9Q'), 'sidebar video leaked onto the homepage');
  assert.ok(homepageIds.includes('jx1NiXOeAsg'));
  assert.ok(homepageIds.includes('tWsPtZo92Hk'));
});

test('section components call the filtered catalog helpers, never the raw catalog', () => {
  // Regression: the homepage section once mapped the raw `youtubeVideos`
  // without importing it, crashing the app at startup ("youtubeVideos is
  // not defined") and leaving visitors on the loading screen. The build
  // only warns about the free variable, so guard the sources directly.
  const read = rel => readFileSync(new URL(`../src/components/${rel}`, import.meta.url), 'utf8');
  const homepage = read('YouTubeVideosSection.jsx');
  const sidebar = read('YouTubeSidebarSection.jsx');
  assert.match(homepage, /homepageYoutubeVideos\(\)\.map\(/);
  assert.match(sidebar, /sidebarYoutubeVideos\(\)/);
  for (const [name, source] of [['homepage', homepage], ['sidebar', sidebar]]) {
    const withoutImports = source
      .split('\n')
      .filter(line => !line.includes("from '../content/youtubeVideos"))
      .join('\n');
    assert.ok(!/\byoutubeVideos\b/.test(withoutImports), `${name} section uses youtubeVideos without importing it`);
  }
});

test('youtube urls are well formed', () => {
  assert.equal(youtubeWatchUrl('abc'), 'https://www.youtube.com/watch?v=abc');
  assert.equal(youtubeEmbedUrl('abc'), 'https://www.youtube-nocookie.com/embed/abc');
  assert.equal(youtubeThumbnailUrl('abc'), 'https://i.ytimg.com/vi/abc/hqdefault.jpg');
  assert.match(YOUTUBE_CHANNEL_URL, /^https:\/\/www\.youtube\.com\/@/);
  assert.ok(YOUTUBE_CHANNEL_NAME.length > 3);
  assert.equal(totalYoutubeSeconds, youtubeVideos.reduce((sum, video) => sum + video.seconds, 0));
});
