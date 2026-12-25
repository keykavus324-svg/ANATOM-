import React from 'react';
import { TriangleAlert, RotateCcw, Home } from 'lucide-react';

function isChunkLoadError(error) {
  const message = `${error?.name || ''} ${error?.message || ''}`;
  return /ChunkLoadError|Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module/i.test(message);
}

function reloadOnceForChunk() {
  try {
    const last = Number(sessionStorage.getItem('anatomi-chunk-reload') || 0);
    if (Date.now() - last < 15000) return false;
    sessionStorage.setItem('anatomi-chunk-reload', String(Date.now()));
  } catch { /* Proceed with reload when sessionStorage is unavailable. */ }
  window.location.reload();
  return true;
}

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, isChunkError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, isChunkError: isChunkLoadError(error) };
  }

  componentDidUpdate(prevProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, isChunkError: false });
    }
  }

  componentDidCatch(error) {
    // Keep failure diagnosable in dev tools without crashing the whole shell.
    console.error('ANATOMİ view error:', error);
    if (isChunkLoadError(error)) {
      reloadOnceForChunk();
    }
  }

  render() {
    const { hasError, isChunkError } = this.state;
    const { children, onHome, tr } = this.props;
    if (!hasError) return children;
    const t = tr || (s => s);
    return (
      <section className="error-boundary-panel" role="alert">
        <TriangleAlert size={30} aria-hidden="true"/>
        <h2>{t('Bu görünüm yüklenirken beklenmedik bir sorun oluştu.')}</h2>
        <p>{t('Diğer sayfalar çalışmaya devam ediyor; görünümü yeniden deneyebilir veya ana sayfaya dönebilirsin.')}</p>
        <div className="error-boundary-actions">
          <button
            type="button"
            className="primary-button"
            onClick={() => {
              if (isChunkError) window.location.reload();
              else this.setState({ hasError: false, isChunkError: false });
            }}
          >
            <RotateCcw size={15}/> {t('Yeniden dene')}
          </button>
          <button type="button" className="text-button" onClick={() => { this.setState({ hasError: false, isChunkError: false }); onHome?.(); }}>
            <Home size={15}/> {t('Ana sayfaya dön')}
          </button>
        </div>
      </section>
    );
  }
}
