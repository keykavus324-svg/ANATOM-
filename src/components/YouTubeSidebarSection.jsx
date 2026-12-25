import React, { useState } from 'react';
import { ArrowUpRight, Play, Youtube } from 'lucide-react';
import {
  sidebarYoutubeVideos, youtubeVideoIn, youtubeThumbnailUrl,
  YOUTUBE_CHANNEL_NAME, YOUTUBE_CHANNEL_URL,
} from '../content/youtubeVideos.js';
import { formatDuration } from '../content/videos.js';
import { useI18n } from '../i18n.jsx';
import YouTubeVideoDialog from './YouTubeVideoDialog.jsx';

// Yan paneldeki özel YouTube ders videoları bölümü.
export default function YouTubeSidebarSection() {
  const { tr, lang } = useI18n();
  const [openVideo, setOpenVideo] = useState(null);
  const videos = sidebarYoutubeVideos();
  if (videos.length === 0) return null;
  return <>
    <div className="sidebar-divider"/>
    <div className="sidebar-section-label yt-sidebar-label">{tr('DERS ANLATIM VİDEOLARI')} <i>{tr('YENİ')}</i></div>
    <div className="yt-sidebar-list" aria-label={tr('Ders anlatım videoları')}>
      {videos.map(video => {
        const info = youtubeVideoIn(lang, video);
        return <button key={video.id} className="yt-sidebar-card" onClick={() => setOpenVideo(video)} aria-label={tr('{title} video dersini oynat', { title: info.title })}>
          <span className="yt-sidebar-thumb">
            <img src={youtubeThumbnailUrl(video.id)} alt="" loading="lazy"/>
            <span className="yt-sidebar-play"><Play size={15} fill="currentColor"/></span>
            <small>{formatDuration(video.seconds)}</small>
          </span>
          <span className="yt-sidebar-text">
            <strong>{info.title}</strong>
            <em>{YOUTUBE_CHANNEL_NAME}</em>
          </span>
        </button>;
      })}
      <a className="yt-sidebar-channel" href={YOUTUBE_CHANNEL_URL} target="_blank" rel="noopener noreferrer"><Youtube size={13}/> {tr('YouTube kanalı')} <ArrowUpRight size={11}/></a>
    </div>
    {openVideo && <YouTubeVideoDialog video={openVideo} onClose={() => setOpenVideo(null)}/>}
  </>;
}
