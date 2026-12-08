import React, { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  public render() {
    if (this.state.hasError) {
      let friendly = 'Something went wrong while loading this view.';
      try {
        const parsed = JSON.parse(this.state.errorMessage);
        if (parsed?.error) {
          if (String(parsed.error).includes('Quota exceeded')) {
            friendly =
              'Daily database quota has been reached. Quota resets at midnight Pacific time.';
          } else if (String(parsed.error).includes('permission')) {
            friendly =
              'You do not have permission to perform this action. Please sign in with an authorized account.';
          } else {
            friendly = String(parsed.error);
          }
        }
      } catch {
        // Non-JSON error message
      }

      return (
        <div className="min-h-screen bg-background text-on-background flex items-center justify-center px-6 py-16">
          <div className="max-w-md w-full bg-surface-container-low border border-outline/20 rounded-lg p-8 text-center space-y-4">
            <h1 className="font-serif text-2xl font-semibold text-primary">
              ZEHRA MODEST
            </h1>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              {friendly}
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={this.handleReset}
                className="bg-primary text-on-primary px-5 py-2.5 rounded text-sm font-medium hover:opacity-90 transition-opacity"
              >
                Try Again
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="border border-outline/40 text-primary px-5 py-2.5 rounded text-sm font-medium hover:border-primary transition-colors"
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
