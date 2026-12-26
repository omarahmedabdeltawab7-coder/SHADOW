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

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F5F4F0] text-[#111113] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border border-black/10 bg-white p-8 space-y-4 text-center">
            <h1 className="font-display text-2xl font-extrabold">Something went wrong</h1>
            <p className="text-xs text-[#52525B] break-words">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-lg bg-[#E11D74] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#BE185D] transition-colors cursor-pointer"
            >
              Reload Storefront
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
