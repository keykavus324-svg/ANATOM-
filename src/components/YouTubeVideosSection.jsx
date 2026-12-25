import React, { useState } from 'react';
import { ArrowUpRight, Play, Youtube } from 'lucide-react';
import {
  homepageYoutubeVideos, youtubeVideoIn, youtubeWatchUrl, youtubeThumbnailUrl,
  YOUTUBE_CHANNEL_NAME, YOUTUBE_CHANNEL_URL,
} from '../content/youtubeVideos.js';
import { formatDuration } from '../content/videos.js';
import { useI18n } from '../i18n.jsx';
import YouTubeVideoDialog from './YouTubeVideoDialog.jsx';

export default function YouTubeVideosSection() {
  const { tr, lang } = useI18n();
  const [openVideo, setOpenVideo] = useState(null);
  return <section className="yt-band" aria-label={tr('Ders anlatım videoları')}>
    <div className="yt-band-head">
      <div>
        <div className="eyebrow muted"><span/> {tr('YOUTUBE DERS VİDEOLARI')} <i>{tr('YENİ BÖLÜM')}</i></div>
        <h2>{tr('Ders anlatım videoları')}</h2>
        <p>{tr('Hocanın YouTube kanalında yayınlanan ders anlatım videoları. Videoyu seç, siteden izle; istersen YouTube’da da açabilirsin.')}</p>
      </div>
      <a className="yt-channel-link" href={YOUTUBE_CHANNEL_URL} target="_blank" rel="noopener noreferrer"><Youtube size={15}/> {YOUTUBE_CHANNEL_NAME} <ArrowUpRight size={12}/></a>
    </div>
    <div className="yt-grid">
      {homepageYoutubeVideos().map(video => {
        const info = youtubeVideoIn(lang, video);
        return <article className="yt-card" key={video.id}>
          <button className="yt-card-poster" onClick={() => setOpenVideo(video)} aria-label={tr('{title} video dersini oynat', { title: info.title })}>
            <img src={youtubeThumbnailUrl(video.id)} alt="" loading="lazy"/>
            <span className="yt-card-play"><Play size={22} fill="currentColor"/></span>
            <span className="yt-card-duration">{formatDuration(video.seconds)}</span>
            <span className="yt-card-source"><Youtube size={12}/> YouTube</span>
          </button>
          <div className="yt-card-body">
            <div className="yt-card-eyebrow"><span>{YOUTUBE_CHANNEL_NAME}</span></div>
            <h3>{info.title}</h3>
            <p className="yt-card-summary">{info.summary}</p>
            <div className="yt-card-actions">
              <button className="yt-card-play-button" onClick={() => setOpenVideo(video)}><Play size={13}/> {tr('Oynat')}</button>
              <a className="yt-card-youtube" href={youtubeWatchUrl(video.id)} target="_blank" rel="noopener noreferrer">{tr("YouTube'da aç")} <ArrowUpRight size={12}/></a>
            </div>
          </div>
        </article>;
      })}
    </div>
    {openVideo && <YouTubeVideoDialog video={openVideo} onClose={() => setOpenVideo(null)}/>}
  </section>;
}
