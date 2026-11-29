import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  isQuotaError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
      isQuotaError: false,
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let message = error?.message || 'Une erreur inattendue est survenue.';
    let isQuotaError = message.toLowerCase().includes('quota exceeded');

    try {
      const parsed = JSON.parse(message) as { error?: string; operationType?: string; path?: string };
      if (parsed?.error) {
        isQuotaError = isQuotaError || parsed.error.toLowerCase().includes('quota exceeded');
        if (parsed.error.toLowerCase().includes('permission')) {
          message =
            "Accès refusé par les règles de sécurité Firestore. Vérifiez que vous êtes connecté(e) avec le bon compte.";
        } else {
          message = parsed.error;
        }
      }
    } catch {
      // Plain non-JSON error message
    }

    return {
      hasError: true,
      errorMessage: message,
      isQuotaError,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('LOVEORA ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center p-6">
          <div className="max-w-lg w-full rounded-3xl bg-surface-container border border-outline-variant/25 p-8 shadow-2xl space-y-4 text-center">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-error-container text-error flex items-center justify-center">
              <span className="material-symbols-outlined text-3xl">error</span>
            </div>
            <h1 className="font-display text-xl font-bold text-on-surface">
              {this.state.isQuotaError
                ? 'Quota Firestore temporairement atteint'
                : 'Une erreur technique est survenue'}
            </h1>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              {this.state.errorMessage}
            </p>
            {this.state.isQuotaError && (
              <p className="text-xs text-outline">
                Le quota gratuit quotidien Firestore est réinitialisé chaque jour. Consultez la
                tarification Enterprise Spark si vous avez besoin de plus de capacité.
              </p>
            )}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-6 py-2.5 rounded-xl bg-secondary text-on-secondary text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                Recharger l’application
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
