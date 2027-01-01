import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error('[UI ErrorBoundary]', error);
  }

  handleRetry = () => {
    this.setState({ hasError: false });
    if (this.props.onRetry) {
      this.props.onRetry();
    } else if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const lang = this.props.lang || 'fr';
    const title =
      lang === 'ar'
        ? 'تعذر تحميل هذا القسم'
        : lang === 'en'
          ? 'Unable to load this section'
          : 'Impossible de charger cette section';
    const subtitle =
      lang === 'ar'
        ? 'تحقق من الاتصال بالإنترنت ثم أعد المحاولة.'
        : lang === 'en'
          ? 'Check your connection and try again.'
          : 'Vérifiez votre connexion puis réessayez.';
    const btnLabel =
      lang === 'ar' ? 'إعادة المحاولة' : lang === 'en' ? 'Retry' : 'Réessayer';

    return (
      <div
        role="alert"
        style={{
          textAlign: 'center',
          padding: '2rem 1.25rem',
          margin: '1rem auto',
          maxWidth: '460px',
          background: 'var(--bg-glass)',
          border: '1px solid var(--border-color)',
          borderRadius: '16px',
        }}
      >
        <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.1rem', color: 'var(--text-primary)' }}>
          {title}
        </h2>
        <p style={{ margin: '0 0 1rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          {subtitle}
        </p>
        <button className="btn-primary" onClick={this.handleRetry}>
          {btnLabel}
        </button>
      </div>
    );
  }
}
