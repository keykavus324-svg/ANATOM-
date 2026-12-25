import { volumeId, volumeShape } from './sectionSpace.js';

let pending;
let scheduled = false;

export function getVolume(priority) {
  if (!pending)
    pending = fetch(`${import.meta.env.BASE_URL}sections/${volumeId}.u8`, priority ? { priority } : undefined)
      .then(async (response) => {
        if (!response.ok) throw Error('Volume unavailable');
        const data = new Uint8Array(await response.arrayBuffer());
        if (data.length !== volumeShape.reduce((a, b) => a * b))
          throw Error('Invalid volume');
        return data;
      })
      .catch((err) => {
        pending = null;
        throw err;
      });
  return pending;
}

// Warms the MNI152 volume while the visitor reads the overview page. The fetched
// bytes land in the module cache above (an immediate open reuses them) and, once
// the service worker is active, in the 'anatomi-volumes' CacheFirst bucket.
export function prefetchVolume() {
  if (pending || scheduled || typeof window === 'undefined') return;
  scheduled = true;
  const run = () => {
    if (pending) return;
    getVolume('low').catch(() => { /* The lab page retries with its own error state. */ });
  };
  const scheduleIdle = () => {
    setTimeout(() => {
      if (pending) return;
      if (typeof requestIdleCallback === 'function') requestIdleCallback(run);
      else run();
    }, 2000);
  };
  if (document.readyState === 'complete') scheduleIdle();
  else window.addEventListener('load', scheduleIdle, { once: true });
}
