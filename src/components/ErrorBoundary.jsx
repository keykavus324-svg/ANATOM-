import React from 'react';
import { TriangleAlert, RotateCcw, Home } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidUpdate(prevProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  componentDidCatch(error) {
    // Keep failure diagnosable in dev tools without crashing the whole shell.
    console.error('ANATOMİ view error:', error);
  }

  render() {
    const { hasError } = this.state;
    const { children, onHome, tr } = this.props;
    if (!hasError) return children;
    const t = tr || (s => s);
    return (
      <section className="error-boundary-panel" role="alert">
        <TriangleAlert size={30} aria-hidden="true"/>
        <h2>{t('Bu görünüm yüklenirken beklenmedik bir sorun oluştu.')}</h2>
        <p>{t('Diğer sayfalar çalışmaya devam ediyor; görünümü yeniden deneyebilir veya ana sayfaya dönebilirsin.')}</p>
        <div className="error-boundary-actions">
          <button type="button" className="primary-button" onClick={() => this.setState({ hasError: false })}>
            <RotateCcw size={15}/> {t('Yeniden dene')}
          </button>
          <button type="button" className="text-button" onClick={() => { this.setState({ hasError: false }); onHome?.(); }}>
            <Home size={15}/> {t('Ana sayfaya dön')}
          </button>
        </div>
      </section>
    );
  }
}
