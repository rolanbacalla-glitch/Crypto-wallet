import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class FirebaseErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    let display = error.message || 'An unexpected error occurred.';
    try {
      const parsed = JSON.parse(display) as { error?: string; path?: string };
      if (parsed && typeof parsed.error === 'string') {
        display = parsed.path
          ? `Cloud sync error on ${parsed.path}: ${parsed.error}`
          : parsed.error;
      }
    } catch {
      // Plain error message
    }
    return { hasError: true, message: display };
  }

  componentDidCatch(error: Error) {
    console.error('Application error boundary caught:', error);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center p-6">
        <div className="max-w-md w-full glass-sheet border border-hairline rounded-2xl p-6 space-y-4 text-center">
          <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-[#FFB547]" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-display text-lg font-semibold ink-primary">
              Something went wrong
            </h1>
            <p className="text-xs ink-secondary break-words">{this.state.message}</p>
          </div>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="w-full py-2.5 px-4 rounded-xl btn-primary-white text-sm font-semibold inline-flex items-center justify-center gap-2 focus-ring"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reload Nest Wallet</span>
          </button>
        </div>
      </div>
    );
  }
}
