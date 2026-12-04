import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application boundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F7F3EC] text-[#1A1A1A] flex items-center justify-center p-6">
          <div className="max-w-lg w-full border border-[#1A1A1A]/15 bg-[#FFFFFF] p-8 rounded-2xl space-y-4">
            <h1 className="text-xl font-semibold">Something interrupted this view</h1>
            <p className="text-sm text-[#8A8378] leading-relaxed">
              Please reload the page or return to the home view to continue browsing Sofian Amr&apos;s portfolio.
            </p>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="px-5 py-2.5 text-sm font-medium bg-[#1A1A1A] text-[#F7F3EC] rounded-lg hover:bg-[#D98E2B] hover:text-[#1A1A1A] transition-colors"
            >
              Return Home
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
