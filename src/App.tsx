/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Shell } from './components/Shell';
import { AdminPage } from './components/pages/AdminPage';
import { AuthPage } from './components/pages/AuthPage';
import { DiscoverPage } from './components/pages/DiscoverPage';
import { FeedPage } from './components/pages/FeedPage';
import { MapPage } from './components/pages/MapPage';
import { MessagingPage } from './components/pages/MessagingPage';
import { PaymentPage } from './components/pages/PaymentPage';
import { ProfilePage } from './components/pages/ProfilePage';
import { VipPage } from './components/pages/VipPage';
import { LoveoraProvider, useLoveora } from './context/LoveoraContext';

const ActivePageRouter: React.FC = () => {
  const { activePage } = useLoveora();

  switch (activePage) {
    case 'feed':
      return <FeedPage />;
    case 'discover':
      return <DiscoverPage />;
    case 'map':
      return <MapPage />;
    case 'messaging':
      return <MessagingPage />;
    case 'profile':
      return <ProfilePage />;
    case 'vip':
      return <VipPage />;
    case 'payment':
      return <PaymentPage />;
    case 'administration':
      return <AdminPage />;
    default:
      return <FeedPage />;
  }
};

const AppContent: React.FC = () => {
  const { authReady, firebaseUser } = useLoveora();

  if (!authReady) {
    return (
      <div className="min-h-screen bg-surface text-on-surface flex flex-col items-center justify-center gap-4 px-6">
        <div className="w-12 h-12 rounded-full bg-secondary-container flex items-center justify-center shadow-sm">
          <span className="material-symbols-outlined text-on-secondary-container material-symbols-filled text-[24px]">
            favorite
          </span>
        </div>
        <div className="flex items-center gap-2.5 text-sm text-on-surface-variant font-medium">
          <span className="w-4 h-4 rounded-full border-2 border-secondary border-t-transparent animate-spin" />
          <span>Chargement de votre espace LOVEORA...</span>
        </div>
      </div>
    );
  }

  if (!firebaseUser) {
    return <AuthPage />;
  }

  return (
    <Shell>
      <ActivePageRouter />
    </Shell>
  );
};

export default function App() {
  const [gmpQuotaBanner, setGmpQuotaBanner] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaBanner(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  return (
    <ErrorBoundary>
      {gmpQuotaBanner && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-[90] shadow-sm flex items-center justify-center gap-3">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
          <button
            type="button"
            onClick={() => setGmpQuotaBanner(false)}
            aria-label="Fermer l'alerte"
            className="p-1 rounded-lg hover:bg-amber-200/60 shrink-0"
          >
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>
      )}
      <LoveoraProvider>
        <AppContent />
      </LoveoraProvider>
    </ErrorBoundary>
  );
}
