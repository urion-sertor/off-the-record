import { Component, type ReactNode } from 'react';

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
    return {
      hasError: true,
      message: error.message || 'Unexpected rendering error.',
    };
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const isEs = typeof document !== 'undefined' && document.documentElement.lang === 'es';

    return (
      <main className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] px-6 py-12 text-[var(--ink-primary)]">
        <section
          role="alert"
          className="w-full max-w-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6"
        >
          <p className="font-mono-tabular text-[11px] uppercase tracking-[0.16em] text-[var(--state-error)]">
            {isEs ? 'ERROR DE INTERFAZ' : 'INTERFACE ERROR'}
          </p>
          <h1 className="font-display mt-2 text-2xl font-normal">
            {isEs
              ? 'Algo falló al renderizar esta vista.'
              : 'Something went wrong while rendering this view.'}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
            {isEs
              ? 'Tus archivos CSV siguen exclusivamente en tu navegador y no se han enviado a ningún servidor. Puedes recargar la página para volver al inicio.'
              : 'Your CSV files stayed strictly inside your browser and were never uploaded. Reload the page to return cleanly to the start.'}
          </p>
          {this.state.message ? (
            <p className="font-mono-tabular mt-3 border-l-2 border-[var(--state-error)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--ink-secondary)]">
              {this.state.message}
            </p>
          ) : null}
          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="cursor-pointer bg-[var(--accent-vermilion)] px-4 py-2 text-xs font-semibold text-[var(--bg-canvas)] transition-opacity hover:opacity-90"
            >
              {isEs ? 'Recargar aplicación' : 'Reload application'}
            </button>
          </div>
        </section>
      </main>
    );
  }
}
