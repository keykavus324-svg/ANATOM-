// Cover plate per lesson number, mirrored from each lesson's `image` field so the
// home page can show video thumbnails without pulling every lesson text into the
// entry bundle. tests/lesson-covers.test.js keeps the two lists in sync.
export const lessonCovers = {
  0: '/anatomy-torso.webp',
  1: '/anatomy-torso.webp',
  2: '/atlas/skeleton.webp',
  3: '/atlas/knee.webp',
  4: '/atlas/skeleton.webp',
  5: '/atlas/skull.webp',
  6: '/atlas/muscles.webp',
  7: '/atlas/heart.webp',
  8: '/atlas/digestive.webp',
  9: '/atlas/brain.webp',
  10: '/atlas/reproductive.webp',
  11: '/atlas/lungs.webp',
};
export const lessonCover = number => lessonCovers[number] || '/anatomy-torso.webp';
