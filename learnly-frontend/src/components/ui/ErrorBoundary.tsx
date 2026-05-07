import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertCircle, RefreshCw, Home } from 'lucide-react';
import { Button } from './Button';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-cream p-6 text-center">
          <div className="mb-8 rounded-full bg-red-100 p-6 text-red-600">
            <AlertCircle className="h-16 w-16" />
          </div>
          <h1 className="mb-4 text-3xl font-bold text-near-black font-heading">Something went wrong</h1>
          <p className="mb-8 max-w-md text-body leading-relaxed">
            Learnly encountered an unexpected error. We've been notified and are working on it.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <Button onClick={this.handleReset} className="bg-green text-white">
              <RefreshCw className="mr-2 h-4 w-4" /> Try Again
            </Button>
            <Button variant="secondary" onClick={() => window.location.href = '/'}>
              <Home className="mr-2 h-4 w-4" /> Back to Home
            </Button>
          </div>
          
          {import.meta.env.DEV && (
            <div className="mt-12 w-full max-w-2xl overflow-auto rounded-xl bg-black p-6 text-left font-mono text-xs text-red-400">
              <p className="mb-2 font-bold uppercase tracking-widest text-white/40">Error Log:</p>
              {this.state.error?.toString()}
            </div>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}

