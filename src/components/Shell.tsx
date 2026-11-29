import React, { useEffect, useRef, useState } from 'react';
import { useLoveora } from '../context/LoveoraContext';
import { PageId } from '../types/loveora';
import { CountryPicker } from './CountryPicker';
import { ResilientImage } from './ResilientImage';

const MessengerIcon: React.FC<{ className?: string }> = ({ className = 'w-[22px] h-[22px]' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2C6.477 2 2 6.145 2 11.259c0 2.912 1.454 5.512 3.727 7.213V22l3.405-1.869c.91.252 1.874.388 2.868.388 5.523 0 10-4.145 10-9.26C22 6.145 17.523 2 12 2Zm1.02 12.335-2.548-2.717-4.97 2.717 5.467-5.802 2.61 2.717 4.908-2.717-5.467 5.802Z"
    />
  </svg>
);

export const Shell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    activePage,
    setActivePage,
    theme,
    toggleTheme,
    searchQuery,
    setSearchQuery,
    selectedCountry,
    setSelectedCountry,
    vip,
    conversations,
    reports,
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
    dismissNotification,
    respondToConnectionRequest,
    selectConversation,
    currentUser,
    admin,
    toasts,
    dismissToast,
    firebaseUser,
    authReady,
    authBusy,
    signInWithGoogle,
    signOutGoogle,
  } = useLoveora();

  const [notifOpen, setNotifOpen] = useState(false);
  const [notifFilter, setNotifFilter] = useState<'all' | 'messages' | 'connections'>('all');
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const totalUnreadMessages = conversations.reduce((acc, c) => acc + c.unreadCount, 0);
  const pendingReportsCount = reports.filter((r) => r.status === 'pending').length;
  const unreadNotifsCount = notifications.filter((n) => !n.read).length;
  const unreadMessageNotifsCount = notifications.filter(
    (n) => !n.read && (n.type === 'message' || n.type === 'match')
  ).length;
  const pendingConnectionsCount = notifications.filter(
    (n) => n.type === 'connection_request' && (n.actionStatus ?? 'pending') === 'pending'
  ).length;
  const filteredNotifications = notifications.filter((n) => {
    if (notifFilter === 'messages') return n.type === 'message' || n.type === 'match';
    if (notifFilter === 'connections') return n.type === 'connection_request';
    return true;
  });

  const navItems: {
    id: PageId;
    label: string;
    mobileLabel: string;
    icon: string;
    customIcon?: 'messenger';
    badge?: number;
    accent?: boolean;
  }[] = [
    { id: 'feed', label: 'Accueil', mobileLabel: 'Accueil', icon: 'home' },
    { id: 'discover', label: 'Découvrir', mobileLabel: 'Découvrir', icon: 'explore' },
    { id: 'map', label: 'Carte & Lieux', mobileLabel: 'Carte', icon: 'map' },
    {
      id: 'messaging',
      label: 'Messagerie',
      mobileLabel: 'Messages',
      icon: 'chat_bubble',
      customIcon: 'messenger',
      badge: totalUnreadMessages > 0 ? totalUnreadMessages : undefined,
    },
    { id: 'profile', label: 'Mon Profil', mobileLabel: 'Profil', icon: 'person' },
    {
      id: 'payment',
      label: 'Paiement',
      mobileLabel: 'Paiement',
      icon: 'payments',
      accent: true,
    },
    {
      id: 'administration',
      label: 'Administration',
      mobileLabel: 'Admin',
      icon: 'admin_panel_settings',
      badge: pendingReportsCount > 0 ? pendingReportsCount : undefined,
    },
  ];

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      {/* Maintenance Banner if Admin toggled Maintenance */}
      {admin.maintenanceMode && (
        <div className="fixed top-0 left-0 right-0 z-[70] bg-error-container text-on-error-container px-4 py-1.5 text-center text-xs font-medium flex items-center justify-center gap-2">
          <span className="material-symbols-outlined text-sm">construction</span>
          <span>
            Mode Maintenance actif — Accès restreint aux administrateurs
          </span>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex fixed left-0 top-0 h-full w-72 bg-surface-container-low z-50 flex-col py-6 px-4 border-r border-outline-variant/15">
        <button
          type="button"
          onClick={() => setActivePage('feed')}
          className="flex items-center gap-3 px-4 mb-10 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded-xl py-1"
        >
          <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-on-secondary-container material-symbols-filled">
              favorite
            </span>
          </div>
          <span className="font-display text-2xl font-semibold text-on-surface tracking-wider whitespace-nowrap">
            LOVEORA
          </span>
        </button>

        <nav className="flex-1 space-y-1.5" aria-label="Navigation principale">
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActivePage(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl transition-all text-left whitespace-nowrap ${
                  isActive
                    ? 'bg-secondary-container text-on-secondary-container font-semibold shadow-sm'
                    : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  {item.customIcon === 'messenger' ? (
                    <MessengerIcon className="w-[22px] h-[22px] shrink-0" />
                  ) : (
                    <span
                      className={`material-symbols-outlined text-[22px] shrink-0 ${
                        item.accent && !isActive ? 'text-tertiary' : ''
                      }`}
                    >
                      {item.icon}
                    </span>
                  )}
                  <span
                    className={`truncate text-sm ${
                      item.accent && !isActive ? 'text-tertiary font-medium' : ''
                    }`}
                  >
                    {item.label}
                  </span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums shrink-0 ${
                      item.id === 'administration'
                        ? 'bg-error-container text-error'
                        : 'bg-tertiary text-on-tertiary'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Premium Status Card */}
        <div className="mt-auto p-4 rounded-2xl bg-surface-container-high flex flex-col gap-2.5 border border-outline-variant/15">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-tertiary">
              {vip.status === 'vip' ? 'Loveora VIP Actif' : 'Statut Premium'}
            </span>
            <span className="text-xs bg-tertiary-container text-on-tertiary-container px-2 py-0.5 rounded-full font-medium tabular-nums">
              2,50 € / mois
            </span>
          </div>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            {vip.status === 'vip'
              ? `Abonnement actif (${vip.daysRemaining} jours restants) · ${vip.boostTokens} boost(s)`
              : `Essai gratuit actif (${vip.daysRemaining} jours restants sur 7)`}
          </p>
          <button
            type="button"
            onClick={() => setActivePage('payment')}
            className="w-full mt-1 py-2.5 px-4 bg-secondary text-on-secondary rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            {vip.status === 'vip' ? 'Gérer / Payer VIP' : 'Passer au Paiement'}
          </button>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className={`md:pl-72 pb-20 md:pb-0 ${admin.maintenanceMode ? 'pt-7' : ''}`}>
        {/* Top Navigation Header */}
        <header
          className={`fixed left-0 md:left-72 right-0 h-20 bg-surface/85 backdrop-blur-xl z-40 flex items-center justify-between gap-4 px-4 sm:px-6 border-b border-outline-variant/10 ${
            admin.maintenanceMode ? 'top-7' : 'top-0'
          }`}
        >
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <button
              type="button"
              onClick={() => setActivePage('feed')}
              className="md:hidden w-9 h-9 rounded-full bg-secondary-container flex items-center justify-center shrink-0"
              aria-label="Accueil Loveora"
            >
              <span className="material-symbols-outlined text-on-secondary-container text-[18px] material-symbols-filled">
                favorite
              </span>
            </button>
            <div className="relative w-full">
              <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-[20px]">
                search
              </span>
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-surface-container text-on-surface pl-11 pr-9 py-2.5 rounded-full text-sm placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-secondary"
                placeholder="Rechercher des profils, centres d'intérêt..."
                type="text"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Effacer la recherche"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Region, Country & Target Cities Selector */}
            <div>
              <CountryPicker
                value={selectedCountry}
                onChange={setSelectedCountry}
                allowScopePresets
                responsiveMobile
                ariaLabel="Filtrer par région, pays ou ville cible"
              />
            </div>

            {/* Google Auth Sign-In / Status */}
            {authReady && (
              firebaseUser ? (
                <button
                  type="button"
                  onClick={() => void signOutGoogle()}
                  disabled={authBusy}
                  aria-label="Se déconnecter"
                  title={`Connecté en tant que ${firebaseUser.email ?? firebaseUser.displayName ?? 'Membre'} — Cliquer pour se déconnecter`}
                  className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-2 rounded-full bg-surface-container hover:bg-surface-container-high border border-outline-variant/20 text-xs font-medium text-on-surface transition-colors shrink-0"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                  <span className="hidden sm:inline max-w-[110px] truncate">
                    {firebaseUser.displayName?.split(' ')[0] ||
                      firebaseUser.email?.split('@')[0] ||
                      'Connecté'}
                  </span>
                  <span className="material-symbols-outlined text-[16px] sm:text-[15px] text-outline">
                    logout
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  disabled={authBusy}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-secondary text-on-secondary text-xs font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity shrink-0"
                >
                  <span className="material-symbols-outlined text-[16px]">login</span>
                  <span className="hidden sm:inline">Connexion Google</span>
                  <span className="sm:hidden">Google</span>
                </button>
              )
            )}

            {/* Theme Toggle (Light / Dark) */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Passer au thème clair' : 'Passer au thème sombre'}
              title={theme === 'dark' ? 'Passer au thème clair' : 'Passer au thème sombre'}
              className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface hover:bg-surface-container-high transition-colors shrink-0 border border-outline-variant/15"
            >
              <span className="material-symbols-outlined text-[20px] text-secondary">
                {theme === 'dark' ? 'light_mode' : 'dark_mode'}
              </span>
            </button>

            {/* Notifications & Live Message / Connection Alerts */}
            <div className="relative flex items-center gap-2" ref={notifRef}>
              {(pendingConnectionsCount > 0 || unreadMessageNotifsCount > 0) && (
                <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-secondary-container/45 border border-secondary/25 text-xs">
                  {unreadMessageNotifsCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setNotifFilter('messages');
                        setNotifOpen(true);
                      }}
                      title="Nouveaux messages reçus"
                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full hover:bg-secondary-container/70 text-on-secondary-container font-medium transition-colors"
                    >
                      <span className="material-symbols-outlined text-[15px] text-secondary">
                        chat_bubble
                      </span>
                      <span className="tabular-nums">{unreadMessageNotifsCount}</span>
                    </button>
                  )}
                  {pendingConnectionsCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setNotifFilter('connections');
                        setNotifOpen(true);
                      }}
                      title="Demandes de connexion en attente"
                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full hover:bg-secondary-container/70 text-on-secondary-container font-medium transition-colors"
                    >
                      <span className="material-symbols-outlined text-[15px] text-tertiary">
                        person_add
                      </span>
                      <span className="tabular-nums">
                        {pendingConnectionsCount} demande{pendingConnectionsCount > 1 ? 's' : ''}
                      </span>
                    </button>
                  )}
                </div>
              )}

              <button
                type="button"
                aria-label="Notifications"
                aria-expanded={notifOpen}
                onClick={() => setNotifOpen((o) => !o)}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors relative border ${
                  notifOpen
                    ? 'bg-secondary-container text-on-secondary-container border-secondary/40'
                    : 'bg-surface-container text-on-surface hover:bg-surface-container-high border-outline-variant/15'
                }`}
              >
                <span className="material-symbols-outlined text-[22px]">
                  {unreadNotifsCount > 0 ? 'notifications_active' : 'notifications'}
                </span>
                {unreadNotifsCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-tertiary text-on-tertiary text-[10px] font-bold flex items-center justify-center tabular-nums shadow-sm">
                    {unreadNotifsCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 top-12 w-[calc(100vw-2rem)] sm:w-[410px] max-w-[410px] rounded-2xl bg-surface-container-high border border-outline-variant/25 shadow-2xl overflow-hidden z-50">
                  {/* Popover Header */}
                  <div className="flex items-center justify-between px-4 py-3 border-b border-outline-variant/15 bg-surface-container/60">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-sm font-semibold text-on-surface">
                        Notifications
                      </span>
                      {unreadNotifsCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-[11px] font-semibold tabular-nums">
                          {unreadNotifsCount} non lue{unreadNotifsCount > 1 ? 's' : ''}
                        </span>
                      )}
                    </div>
                    {unreadNotifsCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-xs font-medium text-secondary hover:underline"
                      >
                        Tout marquer comme lu
                      </button>
                    )}
                  </div>

                  {/* Category Filter Tabs */}
                  <div className="flex items-center gap-1 px-3 py-2 border-b border-outline-variant/15 bg-surface-container/30">
                    <button
                      type="button"
                      onClick={() => setNotifFilter('all')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        notifFilter === 'all'
                          ? 'bg-secondary text-on-secondary'
                          : 'text-on-surface-variant hover:bg-surface-container'
                      }`}
                    >
                      Toutes ({notifications.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setNotifFilter('messages')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        notifFilter === 'messages'
                          ? 'bg-secondary text-on-secondary'
                          : 'text-on-surface-variant hover:bg-surface-container'
                      }`}
                    >
                      <span>Messages</span>
                      {unreadMessageNotifsCount > 0 && (
                        <span
                          className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                            notifFilter === 'messages'
                              ? 'bg-on-secondary/20 text-on-secondary'
                              : 'bg-secondary-container text-on-secondary-container'
                          }`}
                        >
                          {unreadMessageNotifsCount}
                        </span>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setNotifFilter('connections')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        notifFilter === 'connections'
                          ? 'bg-secondary text-on-secondary'
                          : 'text-on-surface-variant hover:bg-surface-container'
                      }`}
                    >
                      <span>Connexions</span>
                      {pendingConnectionsCount > 0 && (
                        <span
                          className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                            notifFilter === 'connections'
                              ? 'bg-on-secondary/20 text-on-secondary'
                              : 'bg-tertiary text-on-tertiary'
                          }`}
                        >
                          {pendingConnectionsCount}
                        </span>
                      )}
                    </button>
                  </div>

                  {/* Notification List */}
                  <div className="max-h-[24rem] overflow-y-auto divide-y divide-outline-variant/10">
                    {filteredNotifications.length === 0 ? (
                      <div className="p-8 text-center text-sm text-on-surface-variant flex flex-col items-center gap-2">
                        <span className="material-symbols-outlined text-3xl text-outline">
                          notifications_off
                        </span>
                        <span>
                          {notifFilter === 'messages'
                            ? 'Aucune alerte de message pour le moment.'
                            : notifFilter === 'connections'
                              ? 'Aucune demande de connexion en attente.'
                              : 'Aucune notification pour le moment.'}
                        </span>
                      </div>
                    ) : (
                      filteredNotifications.map((n) => {
                        const iconName =
                          n.type === 'connection_request'
                            ? 'person_add'
                            : n.type === 'match'
                              ? 'favorite'
                              : n.type === 'message'
                                ? 'chat_bubble'
                                : n.type === 'broadcast'
                                  ? 'campaign'
                                  : n.type === 'vip'
                                    ? 'workspace_premium'
                                    : 'notifications';
                        const isPendingConnection =
                          n.type === 'connection_request' &&
                          (n.actionStatus ?? 'pending') === 'pending';

                        const handleOpenNotif = () => {
                          markNotificationRead(n.id);
                          if (n.type === 'message') {
                            if (n.conversationId) {
                              selectConversation(n.conversationId);
                            }
                            setActivePage('messaging');
                            setNotifOpen(false);
                          } else if (n.type === 'connection_request') {
                            if (n.actionStatus === 'accepted') {
                              const convId =
                                n.conversationId || (n.senderId ? `conv-${n.senderId}` : '');
                              if (convId) selectConversation(convId);
                              setActivePage('messaging');
                              setNotifOpen(false);
                            } else if (n.actionStatus === 'declined') {
                              setActivePage('discover');
                              setNotifOpen(false);
                            }
                          } else if (n.type === 'match') {
                            if (n.conversationId) {
                              selectConversation(n.conversationId);
                              setActivePage('messaging');
                            } else {
                              setActivePage('discover');
                            }
                            setNotifOpen(false);
                          } else if (n.type === 'vip') {
                            setActivePage('vip');
                            setNotifOpen(false);
                          }
                        };

                        return (
                          <div
                            key={n.id}
                            role="button"
                            tabIndex={0}
                            onClick={handleOpenNotif}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                handleOpenNotif();
                              }
                            }}
                            className={`w-full text-left px-4 py-3.5 hover:bg-surface-container/80 transition-colors flex items-start gap-3 cursor-pointer group ${
                              !n.read ? 'bg-secondary-container/15' : ''
                            }`}
                          >
                            {/* Avatar or Category Icon */}
                            <div className="relative shrink-0 mt-0.5">
                              {n.senderAvatar ? (
                                <div className="w-11 h-11 rounded-full overflow-hidden ring-2 ring-outline-variant/20">
                                  <ResilientImage
                                    src={n.senderAvatar}
                                    alt={n.senderName || n.title}
                                    fallbackLabel={n.senderName || 'L'}
                                    className="w-full h-full rounded-full"
                                  />
                                </div>
                              ) : (
                                <div className="w-11 h-11 rounded-full bg-secondary-container/70 flex items-center justify-center text-on-secondary-container">
                                  <span className="material-symbols-outlined text-[20px]">
                                    {iconName}
                                  </span>
                                </div>
                              )}
                              {n.senderAvatar && (
                                <span
                                  className={`absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full flex items-center justify-center ring-2 ring-surface-container-high ${
                                    n.type === 'connection_request'
                                      ? 'bg-tertiary text-on-tertiary'
                                      : n.type === 'match'
                                        ? 'bg-rose-500 text-white'
                                        : 'bg-secondary text-on-secondary'
                                  }`}
                                >
                                  <span className="material-symbols-outlined text-[12px]">
                                    {iconName}
                                  </span>
                                </span>
                              )}
                            </div>

                            {/* Notification Content & Actions */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-sm font-semibold text-on-surface leading-snug">
                                  {n.title}
                                </p>
                                <div className="flex items-center gap-1 shrink-0">
                                  {!n.read && (
                                    <span
                                      className="w-2 h-2 rounded-full bg-secondary"
                                      title="Non lue"
                                    />
                                  )}
                                  <button
                                    type="button"
                                    aria-label="Supprimer cette notification"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      dismissNotification(n.id);
                                    }}
                                    className="opacity-60 group-hover:opacity-100 text-outline hover:text-on-surface p-0.5 rounded transition-opacity"
                                  >
                                    <span className="material-symbols-outlined text-[15px]">
                                      close
                                    </span>
                                  </button>
                                </div>
                              </div>

                              <p className="text-xs text-on-surface-variant line-clamp-2 mt-0.5 leading-relaxed">
                                {n.body}
                              </p>

                              {/* Connection Request Inline Actions */}
                              {n.type === 'connection_request' && (
                                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                                  {isPendingConnection ? (
                                    <>
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          respondToConnectionRequest(n.id, 'accepted');
                                        }}
                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-secondary text-on-secondary text-xs font-semibold hover:opacity-90 transition-opacity"
                                      >
                                        <span className="material-symbols-outlined text-[14px]">
                                          check
                                        </span>
                                        <span>Accepter</span>
                                      </button>
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          respondToConnectionRequest(n.id, 'declined');
                                        }}
                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-container text-on-surface-variant hover:bg-surface-container-highest text-xs font-medium border border-outline-variant/20 transition-colors"
                                      >
                                        <span className="material-symbols-outlined text-[14px]">
                                          close
                                        </span>
                                        <span>Refuser</span>
                                      </button>
                                    </>
                                  ) : n.actionStatus === 'accepted' ? (
                                    <div className="flex items-center gap-2">
                                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                                        <span className="material-symbols-outlined text-[14px]">
                                          check_circle
                                        </span>
                                        Connexion acceptée
                                      </span>
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          const convId =
                                            n.conversationId ||
                                            (n.senderId ? `conv-${n.senderId}` : '');
                                          if (convId) selectConversation(convId);
                                          setActivePage('messaging');
                                          setNotifOpen(false);
                                        }}
                                        className="text-[11px] font-semibold text-secondary hover:underline"
                                      >
                                        Écrire un message →
                                      </button>
                                    </div>
                                  ) : (
                                    <span className="text-[11px] text-outline">
                                      Demande refusée
                                    </span>
                                  )}
                                </div>
                              )}

                              <div className="flex items-center justify-between gap-2 mt-1.5">
                                <span className="text-[11px] text-outline">
                                  {n.timestamp}
                                  {n.senderCity ? ` · ${n.senderCity}` : ''}
                                </span>
                                {n.type === 'message' && (
                                  <span className="text-[11px] font-medium text-secondary">
                                    Répondre →
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Avatar */}
            <button
              type="button"
              aria-label="Mon Profil"
              onClick={() => setActivePage('profile')}
              className="w-10 h-10 rounded-full overflow-hidden ring-2 ring-secondary/50 hover:ring-secondary transition-all shrink-0"
            >
              <ResilientImage
                src={currentUser.avatarUrl}
                alt={currentUser.name}
                fallbackLabel={currentUser.name}
                className="w-full h-full rounded-full"
              />
            </button>
          </div>
        </header>

        {/* Main Dynamic Content Slot */}
        <main className="pt-20 w-full min-h-screen">{children}</main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-surface-container-low/95 backdrop-blur-lg border-t border-outline-variant/15 z-50 flex items-center justify-around px-1 overflow-x-auto"
        aria-label="Navigation mobile"
      >
        {navItems.map((item) => {
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActivePage(item.id)}
              className={`relative flex flex-col items-center justify-center px-1.5 py-1 min-w-[44px] transition-colors ${
                isActive
                  ? 'text-secondary'
                  : item.accent
                    ? 'text-tertiary'
                    : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {item.customIcon === 'messenger' ? (
                <MessengerIcon className="w-[20px] h-[20px]" />
              ) : (
                <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
              )}
              <span className="text-[10px] font-medium whitespace-nowrap">
                {item.mobileLabel}
              </span>
              {item.badge !== undefined && (
                <span className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-tertiary text-on-tertiary text-[9px] font-bold flex items-center justify-center tabular-nums">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Toast Stack */}
      <div className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-[80] flex flex-col gap-2 max-w-sm pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl bg-surface-container-highest border border-outline-variant/30 shadow-2xl text-sm text-on-surface"
          >
            <span
              className={`material-symbols-outlined text-[20px] shrink-0 ${
                toast.type === 'success'
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : toast.type === 'warning'
                    ? 'text-amber-600 dark:text-amber-400'
                    : toast.type === 'error'
                      ? 'text-error'
                      : 'text-secondary'
              }`}
            >
              {toast.type === 'success'
                ? 'check_circle'
                : toast.type === 'warning'
                  ? 'warning'
                  : toast.type === 'error'
                    ? 'error'
                    : 'info'}
            </span>
            <span className="flex-1">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Fermer la notification"
              className="text-outline hover:text-on-surface"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
