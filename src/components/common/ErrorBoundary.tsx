import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Unexpected rendering error' };
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="card" role="alert" style={{ maxWidth: 480, margin: '48px auto', textAlign: 'center' }}>
        <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>Something went wrong</h2>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 18 }}>{this.state.message}</p>
        <button
          className="btn btn-primary btn-sm"
          onClick={() => this.setState({ hasError: false, message: '' })}
        >
          Retry
        </button>
      </div>
    );
  }
}
