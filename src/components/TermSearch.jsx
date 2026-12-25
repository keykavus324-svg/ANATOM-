import React, { useEffect, useId, useRef, useState } from 'react';
import { Search, Star, CornerDownLeft, X } from 'lucide-react';
import { searchTerms } from '../content/terminology.js';
import { useFavorites } from '../hooks/useFavorites.js';
import { useI18n } from '../i18n.jsx';

// Latince–Türkçe anlık terim arama: i/ı, ş/s, ğ/g duyarsız eşleştirme ile
// hem clavicula hem köprücük yazımı aynı sonuca ulaşır.
export default function TermSearch({ onPick }) {
  const { tr } = useI18n();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const box = useRef(null);
  const inputRef = useRef(null);
  const listId = useId();
  const results = searchTerms(query);
  const showResults = open && query.trim().length >= 2;
  useEffect(() => {
    setActiveIndex(-1);
  }, [query]);
  useEffect(() => {
    const close = event => { if (!box.current?.contains(event.target)) { setOpen(false); setExpanded(false); setActiveIndex(-1); } };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, []);
  const pickTerm = term => {
    onPick(term);
    setOpen(false);
    setExpanded(false);
    setActiveIndex(-1);
  };
  return <div className={`term-search${expanded ? ' expanded' : ''}`} ref={box}>
    <button type="button" className="term-search-toggle" aria-label={tr('Terim arama kutusunu aç')} aria-expanded={expanded}
      onClick={() => setExpanded(was => { if (!was) setTimeout(() => inputRef.current?.focus(), 0); return !was; })}>
      <Search size={15} aria-hidden="true"/>
    </button>
    <Search size={14} className="term-search-icon" aria-hidden="true"/>
    <input
      ref={inputRef}
      value={query}
      onChange={event => { setQuery(event.target.value); setOpen(true); }}
      onFocus={() => setOpen(true)}
      onKeyDown={event => {
        if (event.key === 'Escape') { setOpen(false); setExpanded(false); setActiveIndex(-1); }
        else if (event.key === 'ArrowDown' && results.length > 0) {
          event.preventDefault();
          setOpen(true);
          setActiveIndex(prev => (prev + 1) % results.length);
        } else if (event.key === 'ArrowUp' && results.length > 0) {
          event.preventDefault();
          setOpen(true);
          setActiveIndex(prev => (prev <= 0 ? results.length - 1 : prev - 1));
        } else if (event.key === 'Enter' && results.length > 0) {
          event.preventDefault();
          pickTerm(results[activeIndex >= 0 ? activeIndex : 0]);
        }
      }}
      placeholder={tr('Terim ara: clavicula…')}
      aria-label={tr('Latince veya Türkçe terim ara')}
      role="combobox"
      aria-controls={showResults ? listId : undefined}
      aria-activedescendant={showResults && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
      aria-expanded={showResults && results.length > 0}
      aria-autocomplete="list"
    />
    {query && <button type="button" className="term-search-clear" aria-label={tr('Terim aramasını temizle')} onClick={() => { setQuery(''); setActiveIndex(-1); inputRef.current?.focus(); }}><X size={13}/></button>}
    {showResults && <ul id={listId} className="term-search-results" role="listbox">
      {results.length === 0 && <li className="term-search-empty">{tr('Eşleşen terim yok; yazımı dene.')}</li>}
      {results.map((term, idx) => <li key={term.la} id={`${listId}-${idx}`} role="option" aria-selected={activeIndex === idx} className={activeIndex === idx ? 'is-active' : ''}>
        <button type="button" onClick={() => pickTerm(term)}>
          <strong>{term.la}</strong><span>{term.tr}</span><em>{tr('Ders {n}', { n: String(term.lesson).padStart(2, '0') })}</em>
        </button>
        <button type="button" className={`term-star ${isFavorite(term.la) ? 'is-fav' : ''}`} aria-label={isFavorite(term.la) ? tr('Tekrar listesinden çıkar') : tr('Tekrar listesine ekle')} onClick={() => toggleFavorite(term)}>
          <Star size={14} fill={isFavorite(term.la) ? 'currentColor' : 'none'}/>
        </button>
      </li>)}
    </ul>}
    {!query && <CornerDownLeft size={13} className="term-search-enter" aria-hidden="true"/>}
  </div>;
}
