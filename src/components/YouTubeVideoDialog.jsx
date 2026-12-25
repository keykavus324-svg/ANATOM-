import React, { useEffect, useRef } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import {
  youtubeVideoIn, youtubeEmbedUrl, youtubeWatchUrl, YOUTUBE_CHANNEL_NAME,
} from '../content/youtubeVideos.js';
import { formatDuration } from '../content/videos.js';
import { useI18n } from '../i18n.jsx';

// YouTube ders videosunu site içinden oynatan pencere; ana sayfa bölümü ve
// yan panel bölümü tarafından ortak kullanılır.
export default function YouTubeVideoDialog({ video, onClose }) {
  const { tr, lang } = useI18n();
  const info = youtubeVideoIn(lang, video);
  const dialog = useRef(null);
  useEffect(() => {
    const element = dialog.current;
    const overflow = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = 'hidden';
    const escape = event => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', escape);
    return () => { window.removeEventListener('keydown', escape); document.body.style.overflow = overflow; element.close(); };
  }, [onClose]);
  return <dialog ref={dialog} className="yt-dialog" aria-label={`${info.title} — ${tr('video dersini oynat')}`} onCancel={onClose} onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="yt-dialog-inner">
      <header>
        <div>
          <span className="eyebrow muted"><span/> {tr('YOUTUBE DERS VİDEOLARI')}</span>
          <h2>{info.title}</h2>
          <p>{YOUTUBE_CHANNEL_NAME} · {formatDuration(video.seconds)}</p>
        </div>
        <button className="icon-button" onClick={onClose} aria-label={tr('Videoyu kapat')}><X size={22}/></button>
      </header>
      <div className="yt-frame">
        <iframe
          src={`${youtubeEmbedUrl(video.id)}?rel=0`}
          title={`${info.title} ${tr('video dersini oynat')}`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
      <div className="yt-dialog-meta">
        <p>{info.summary}</p>
        <a href={youtubeWatchUrl(video.id)} target="_blank" rel="noopener noreferrer">{tr("YouTube'da aç")} <ArrowUpRight size={13}/></a>
      </div>
    </div>
  </dialog>;
}
