import React from 'react';

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  private handleReload = () => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center bg-neutral-50 text-neutral-900 dark:bg-zinc-950 dark:text-neutral-100">
          <div className="max-w-sm space-y-3">
            <h1 className="text-xl font-semibold tracking-tight">Something went wrong</h1>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              FoundIt ran into an unexpected error. Reload the page to continue.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="mt-2 min-h-[44px] px-5 rounded-xl bg-neutral-900 text-white hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-neutral-200 text-sm font-medium transition-colors cursor-pointer"
            >
              Reload FoundIt
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
