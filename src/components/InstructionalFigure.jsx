import React, { useEffect, useId, useRef, useState } from 'react';
import { Maximize2, Minus, Plus, X } from 'lucide-react';
import { diagramIn } from '../content/diagramI18n.js';
import { diagramPins } from '../content/diagramPins.js';
import { useI18n } from '../i18n.jsx';
import './instructional-figure.css';

export default function InstructionalFigure({ diagramId, number }) {
  const { tr, lang } = useI18n();
  const diagram = diagramIn(lang, diagramId);
  const pins = diagramPins[diagramId];
  const [recall, setRecall] = useState(false);
  const [revealed, setRevealed] = useState([]);
  const [selected, setSelected] = useState(0);
  const [exploring, setExploring] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [zoom, setZoom] = useState(1);
  const dialog = useRef(null);
  const trigger = useRef(null);
  const pointers = useRef(new Map());
  const pinch = useRef(null);
  const onPointerDown = event => {
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = { distance: Math.hypot(a.x - b.x, a.y - b.y), zoom };
    }
  };
  const onPointerMove = event => {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.current.size === 2 && pinch.current?.distance > 0) {
      const [a, b] = [...pointers.current.values()];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      setZoom(Math.min(3, Math.max(1, pinch.current.zoom * distance / pinch.current.distance)));
    }
  };
  const onPointerEnd = event => {
    pointers.current.delete(event.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
  };
  const onWheel = event => {
    if (!event.ctrlKey) return;
    event.preventDefault();
    setZoom(value => Math.min(3, Math.max(1, value * (event.deltaY > 0 ? 0.9 : 1.1))));
  };
  const titleId = useId();
  const captionId = useId();
  const modalTitleId = useId();
  useEffect(() => {
    if (!expanded) return;
    const element = dialog.current;
    const previousOverflow = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      element.close();
      document.body.style.overflow = previousOverflow;
      if (trigger.current?.isConnected) trigger.current.focus({ preventScroll: true });
    };
  }, [expanded]);
  const containKeyboardFocus = event => {
    if (event.key !== 'Tab') return;
    const targets = [...dialog.current.querySelectorAll('button:not(:disabled), [tabindex="0"]')];
    const first = targets[0];
    const last = targets.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  };
  if (!diagram) return null;
  const hasPins = Array.isArray(pins) && pins.length === diagram.labels.length;
  const pickPin = i => {
    setSelected(i);
    if (recall) {
      setRevealed(values => (values.includes(i) ? values : [...values, i]));
    } else {
      setExploring(true);
    }
  };
  return <figure className="instructional-figure" tabIndex={-1} aria-labelledby={titleId} aria-describedby={captionId} data-diagram={diagramId}>
    <div className="figure-heading"><span>{tr('Şekil')} {number}</span><span>{diagram.view}</span></div>
    <div className="figure-plate">
      <img src={`${import.meta.env.BASE_URL}diagrams/${diagramId}.svg`} width="760" height="460" loading="lazy" decoding="async" alt={`${diagram.title}. ${tr('Numaralı yapıların açıklamaları şeklin altında.')}`}/>
      {hasPins && pins.map(([x, y], i) => (
        <button
          key={i}
          type="button"
          className={`figure-pin${(exploring || recall) && selected === i ? ' is-active' : ''}`}
          style={{ left: `${(100 * x) / 760}%`, top: `${(100 * y) / 460}%` }}
          title={recall ? tr('{n}. yapı', { n: i + 1 }) : `${i + 1}. ${diagram.labels[i].name}`}
          aria-label={recall ? tr('{n}. yapıyı incele', { n: i + 1 }) : tr('{n}. yapı: {name}', { n: i + 1, name: diagram.labels[i].name })}
          aria-pressed={(exploring || recall) && selected === i}
          onClick={() => pickPin(i)}
        >
          <span className="sr-only">{i + 1}</span>
        </button>
      ))}
      <button ref={trigger} className="figure-expand" aria-label={`${tr('Şemayı büyüt')}: ${diagram.title}`} onClick={() => { setZoom(1); setExpanded(true); }}><Maximize2 size={15}/><span>{tr('Büyüt')}</span></button>
    </div>
    <figcaption>
      <h3 id={titleId}>{diagram.title}</h3>
      <p id={captionId}>{diagram.caption}</p>
      <div className="figure-study-controls"><button aria-pressed={exploring} onClick={() => setExploring(v => !v)}>{tr('Yapıları tek tek incele')}</button><button aria-pressed={recall} onClick={() => { setRecall(v => !v); setRevealed([]); }}>{tr('Açıklamaları gizle / hatırla')}</button></div>
      {exploring && <div className="figure-explorer"><p>{tr('Çizimdeki numarayı bul, ardından açıklamasını incele.')}</p><div role="group" aria-label={tr('İncelenecek yapı')}>{diagram.labels.map((label, i) => <button key={label.name} aria-pressed={selected === i} onClick={() => setSelected(i)}>{i + 1}</button>)}</div><p aria-live="polite"><strong>{diagram.labels[selected].name}: </strong>{diagram.labels[selected].text}</p></div>}
      {recall && <p className="recall-instruction">{tr('Numaralara bakarak yapının görevini veya ilişkisini sesli anlat. Sonra her açıklamayı ayrı açıp karşılaştır. Bu bir puanlı sınav değildir.')}</p>}
      <dl className="figure-legend">{diagram.labels.map((label, i) => <div key={label.name} className={exploring && selected === i ? 'is-active' : ''}><dt onClick={() => { setExploring(true); setSelected(i); }}><span aria-hidden="true">{i + 1}</span><span><span className="sr-only">{i + 1}. </span>{label.name}</span></dt><dd>{!recall || revealed.includes(i) ? label.text : <button onClick={() => setRevealed(values => [...values, i])}>{i + 1}. {tr('açıklamayı göster')}</button>}</dd></div>)}</dl>
      <p className="figure-takeaway"><span>{tr('ŞEKLİ OKURKEN')}</span>{diagram.takeaway}</p>
      <small className="figure-disclaimer">{tr('ANATOMİ için hazırlanmış özgün öğretici şema · Ölçekli anatomik çizim değildir.')}</small>
    </figcaption>
    {expanded && <dialog ref={dialog} className="figure-dialog" aria-labelledby={modalTitleId} onKeyDown={containKeyboardFocus} onCancel={event => { event.preventDefault(); setExpanded(false); }} onClick={event => { if (event.target === event.currentTarget) setExpanded(false); }}>
      <div className="figure-dialog-header"><div><span>{tr('Şekil')} {number} · {tr('İNCELEME GÖRÜNÜMÜ')}</span><h2 id={modalTitleId}>{diagram.title}</h2></div><button autoFocus aria-label={tr('Şemayı kapat')} onClick={() => setExpanded(false)}><X size={22}/></button></div>
      <div className="figure-zoom-tools"><span>{tr('Geniş çizimde kaydırabilir, iki parmakla yakınlaştırabilirsin.')}</span><div><button disabled={zoom <= 1} aria-label={tr('Şemayı küçült')} onClick={() => setZoom(value => Math.max(1, value - .25))}><Minus size={16}/></button><output aria-live="polite">%{Math.round(zoom * 100)}</output><button disabled={zoom >= 3} aria-label={tr('Şemayı yakınlaştır')} onClick={() => setZoom(value => Math.min(3, value + .25))}><Plus size={16}/></button></div></div>
      <div className="figure-zoom-viewport" tabIndex={0} role="region" aria-label={tr('Büyütülmüş şema; kaydırarak incele')} ref={node => { if (node) { node.onwheel = onWheel; } }} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerEnd} onPointerCancel={onPointerEnd}><img src={`${import.meta.env.BASE_URL}diagrams/${diagramId}.svg`} style={{ width: `${760 * zoom}px` }} width="760" height="460" alt={diagram.title}/></div>
      <ol className="figure-dialog-legend">{diagram.labels.map(label => <li key={label.name}><strong>{label.name}.</strong> {label.text}</li>)}</ol>
    </dialog>}
  </figure>;
}
