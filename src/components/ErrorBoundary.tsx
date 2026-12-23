import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button } from './Button';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readable = 'An unexpected error interrupted your session. Please reload to continue.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed.error?.toLowerCase().includes('quota exceeded')) {
        readable =
          'Our database daily free-tier limit has been reached and resets automatically at midnight Pacific. Please try again shortly.';
      } else if (parsed.error?.toLowerCase().includes('permission')) {
        readable =
          'Your account does not have permission to perform that action. Please sign in with an authorized account.';
      }
    } catch {
      // Keep friendly generic message
    }
    return {
      hasError: true,
      message: readable,
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen bg-[#FAF8F3] text-[#26231F] flex items-center justify-center px-6 py-16">
        <div className="max-w-lg w-full border border-[#E9E2D8] bg-[#FAF8F3] p-8 sm:p-10 text-center space-y-5">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#B99A68]">
            SHREE RADHESHYAM ATELIER
          </p>
          <h1 className="font-serif text-3xl font-normal text-[#26231F]">
            Something Interrupted Your Visit.
          </h1>
          <p className="text-sm leading-relaxed text-[#81786E]">{this.state.message}</p>
          <div className="pt-2 flex justify-center gap-3">
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.href = '/';
              }}
            >
              Return to Storefront
            </Button>
          </div>
        </div>
      </div>
    );
  }
}
