import React, { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { useI18n } from '../i18n.jsx';

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Shown while a code-split workspace downloads. It mirrors the editorial grid
// (kicker, serif title, lede, cards) so the page settles without a layout jump;
// the slim bar at the top signals progress without a spinner.
export function RouteFallback() {
  const { tr } = useI18n();
  return <div className="route-fallback" aria-busy="true">
    <span className="route-progress" aria-hidden="true"><i/></span>
    <span className="visually-hidden">{tr('Sayfa yükleniyor…')}</span>
    <div className="skeleton-stack" aria-hidden="true">
      <span className="skeleton skeleton-kicker"/>
      <span className="skeleton skeleton-title"/>
      <span className="skeleton skeleton-title short"/>
      <span className="skeleton skeleton-line"/>
      <span className="skeleton skeleton-line mid"/>
      <div className="skeleton-cards"><span className="skeleton"/><span className="skeleton"/><span className="skeleton"/></div>
    </div>
  </div>;
}

// Floating "back to top" control for long lessons, quizzes and the library.
export function BackToTop() {
  const { tr } = useI18n();
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    let frame = 0;
    const update = () => { frame = 0; setVisible(window.scrollY > window.innerHeight * 1.4); };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); if (frame) cancelAnimationFrame(frame); };
  }, []);
  return <button type="button" className={`back-to-top ${visible ? 'is-visible' : ''}`} aria-label={tr('Sayfanın başına dön')} title={tr('Sayfanın başına dön')} tabIndex={visible ? 0 : -1} aria-hidden={!visible}
    onClick={() => { window.scrollTo({ top: 0, behavior: reducedMotion() ? 'instant' : 'smooth' }); document.getElementById('main-content')?.focus({ preventScroll: true }); }}>
    <ArrowUp size={18}/>
  </button>;
}

// Home sections fade up once as they enter the viewport. Content is visible by
// default: the hidden state only applies after JS has tagged the element, and
// never with reduced motion, so printing, crawlers and old browsers see it all.
export function useScrollReveal(active, deps = []) {
  useEffect(() => {
    if (!active || reducedMotion() || typeof IntersectionObserver === 'undefined') return undefined;
    const root = document.getElementById('main-content');
    if (!root) return undefined;
    const targets = [...root.querySelectorAll('.edition-home > section:not(:first-child), main > section, .edition-home .spec-card, .edition-stations .station, .notes-grid > .note-card')]
      .filter(el => el.getBoundingClientRect().top > window.innerHeight * 0.92);
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        el.classList.add('is-revealed');
        observer.unobserve(el);
        // Hand the element back to its own hover transitions once it has settled.
        setTimeout(() => { el.classList.remove('reveal', 'is-revealed'); el.style.removeProperty('--reveal-delay'); }, 900);
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    targets.forEach((el, i) => { el.classList.add('reveal'); el.style.setProperty('--reveal-delay', `${Math.min(i % 3, 2) * 70}ms`); observer.observe(el); });
    return () => { observer.disconnect(); targets.forEach(el => { el.classList.remove('reveal', 'is-revealed'); el.style.removeProperty('--reveal-delay'); }); };
  }, [active, ...deps]);
}

// Replays a short fade on the main column whenever the route changes.
export function useRouteProgress(routeKey) {
  useEffect(() => {
    const main = document.getElementById('main-content');
    if (!main || reducedMotion()) return;
    main.classList.remove('route-enter');
    void main.offsetWidth; // restart the CSS animation
    main.classList.add('route-enter');
  }, [routeKey]);
}

// Runs `callback` once an element exists — used for deep links into a lesson
// section whose code-split page may still be downloading.
export function whenElement(id, callback, timeout = 5000) {
  const started = performance.now();
  const tick = () => {
    const el = document.getElementById(id);
    if (el) { callback(el); return; }
    if (performance.now() - started < timeout) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
