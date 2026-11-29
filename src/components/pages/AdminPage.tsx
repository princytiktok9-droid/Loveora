import React, { useMemo, useState } from 'react';
import { useLoveora } from '../../context/LoveoraContext';
import { AFRICAN_COUNTRIES, EUROPEAN_COUNTRIES } from '../../data/countries';
import {
  AdminPayoutAccount,
  ModerationReport,
  SubscriptionPaymentRecord,
} from '../../types/loveora';
import { ResilientImage } from '../ResilientImage';

type AdminTab = 'wallet' | 'moderation' | 'users' | 'analytics' | 'system';
type ReportFilter = 'all' | 'Photos' | 'Spam';
type GeoTab = 'global' | 'africa' | 'europe';
type SubFilter = 'all' | 'paid' | 'trial';
type CashoutMethod = 'bank' | 'orange_money' | 'mtn_momo' | 'wave' | 'paypal';

const REVENUE_SERIES = [
  { month: 'Nov', amount: 18, heightPct: 40 },
  { month: 'Déc', amount: 24, heightPct: 55 },
  { month: 'Jan', amount: 22, heightPct: 50 },
  { month: 'Fév', amount: 31, heightPct: 70 },
  { month: 'Mar', amount: 38, heightPct: 85 },
  { month: 'Avr', amount: 49, heightPct: 100 },
];

const GEO_DISTRIBUTIONS: Record<
  GeoTab,
  { country: string; pct: number; count: string; barColor: string }[]
> = {
  global: [
    { country: 'Europe (44 pays)', pct: 48, count: '59.8k', barColor: 'bg-secondary' },
    { country: 'Afrique de l’Ouest & Centrale', pct: 32, count: '39.9k', barColor: 'bg-tertiary' },
    { country: 'Afrique du Nord & Est', pct: 14, count: '17.4k', barColor: 'bg-primary' },
    { country: 'Diaspora (Canada)', pct: 6, count: '7.5k', barColor: 'bg-outline' },
  ],
  africa: [
    { country: '🇨🇲 Cameroun', pct: 26, count: '14.9k', barColor: 'bg-tertiary' },
    { country: "🇨🇮 Côte d'Ivoire", pct: 22, count: '12.6k', barColor: 'bg-secondary' },
    { country: '🇸🇳 Sénégal', pct: 16, count: '9.2k', barColor: 'bg-primary' },
    { country: '🇲🇦 Maroc & Maghreb', pct: 19, count: '10.8k', barColor: 'bg-secondary-container' },
    { country: '🇳🇬🇰🇪🇿🇦 Autres (50 pays)', pct: 17, count: '9.8k', barColor: 'bg-outline' },
  ],
  europe: [
    { country: '🇫🇷 France', pct: 46, count: '27.5k', barColor: 'bg-secondary' },
    { country: '🇧🇪🇨🇭 Belgique & Suisse', pct: 18, count: '10.8k', barColor: 'bg-tertiary' },
    { country: '🇩🇪🇬🇧 Allemagne & Royaume-Uni', pct: 16, count: '9.5k', barColor: 'bg-primary' },
    { country: '🇪🇸🇮🇹🇵🇹 Europe du Sud', pct: 12, count: '7.2k', barColor: 'bg-secondary-container' },
    { country: '🇪🇺 Autres (37 pays)', pct: 8, count: '4.8k', barColor: 'bg-outline' },
  ],
};

export const AdminPage: React.FC = () => {
  const {
    admin,
    reports,
    kycUsers,
    withdrawals,
    subscriptionPayments,
    resolveReport,
    updateKycUser,
    handleWithdrawalAction,
    updatePayoutConfig,
    requestAdminPayout,
    updateAdminPayoutAccount,
    recordUserSubscriptionPayment,
    sendGlobalBroadcast,
    toggleMaintenanceMode,
    toggleEmergencyMode,
    purgeCache,
    pushToast,
  } = useLoveora();

  const [activeTab, setActiveTab] = useState<AdminTab>('wallet');
  const [reportFilter, setReportFilter] = useState<ReportFilter>('all');
  const [geoTab, setGeoTab] = useState<GeoTab>('global');
  const [inspectingReport, setInspectingReport] = useState<ModerationReport | null>(null);
  const [kycSearch, setKycSearch] = useState('');
  const [openKycMenuId, setOpenKycMenuId] = useState<string | null>(null);

  // Wallet Specific State
  const [cashoutModalOpen, setCashoutModalOpen] = useState(false);
  const [cashoutAmount, setCashoutAmount] = useState<number>(
    Math.min(1000, admin.walletAvailable)
  );
  const [cashoutMethod, setCashoutMethod] = useState<CashoutMethod>('bank');
  const [cashoutDetails, setCashoutDetails] = useState('');
  const [accountSettingsOpen, setAccountSettingsOpen] = useState(false);

  // Filter for subscription payments
  const [subFilter, setSubFilter] = useState<SubFilter>('all');
  const [subSearch, setSubSearch] = useState('');

  // Form for account settings
  const payoutAccount: AdminPayoutAccount = admin.payoutAccount ?? {
    bankIban: 'FR76 3000 4000 0100 2345 6789 012',
    bankBic: 'BNPAFRPPXXX',
    bankBeneficiary: 'Loveora Plateforme SAS',
    bankName: 'BNP Paribas International',
    mobileMoneyNumber: '+225 07 89 45 12 30',
    mobileMoneyProvider: 'Orange Money',
    mobileMoneyCountry: 'Côte d’Ivoire',
    mobileMoneyBeneficiary: 'Loveora Admin CI',
    paypalEmail: 'princytiktok9@gmail.com',
    preferredMethod: 'bank',
  };

  const [payoutForm, setPayoutForm] = useState<AdminPayoutAccount>(payoutAccount);
  const [payoutSchedule, setPayoutSchedule] = useState(admin.payoutSchedule);
  const [payoutThreshold, setPayoutThreshold] = useState(admin.payoutMinThreshold);

  // Broadcast state
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMessage, setBroadcastMessage] = useState('');

  const pendingReports = useMemo(
    () => reports.filter((r) => r.status === 'pending'),
    [reports]
  );

  const filteredReports = useMemo(() => {
    return pendingReports.filter((r) =>
      reportFilter === 'all' ? true : r.category === reportFilter
    );
  }, [pendingReports, reportFilter]);

  const photosCount = pendingReports.filter((r) => r.category === 'Photos').length;
  const spamCount = pendingReports.filter((r) => r.category === 'Spam').length;

  const filteredKycUsers = useMemo(() => {
    const q = kycSearch.trim().toLowerCase();
    if (!q) return kycUsers;
    return kycUsers.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q)
    );
  }, [kycUsers, kycSearch]);

  const filteredSubscriptions = useMemo(() => {
    return (subscriptionPayments || []).filter((sub) => {
      if (subFilter === 'paid' && sub.status !== 'Encaissé') return false;
      if (subFilter === 'trial' && sub.status !== 'Essai gratuit actif') return false;
      if (subSearch.trim()) {
        const q = subSearch.toLowerCase();
        const hit =
          sub.userName.toLowerCase().includes(q) ||
          sub.userCity.toLowerCase().includes(q) ||
          sub.reference.toLowerCase().includes(q) ||
          sub.method.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [subscriptionPayments, subFilter, subSearch]);

  const formatEuro = (val: number) =>
    `${val.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;

  const handleExportLogs = () => {
    const lines = [
      'Type,Cible,Statut,Details',
      ...reports.map(
        (r) => `Moderation,"${r.targetName} (${r.targetId})",${r.status},"${r.reason}"`
      ),
      ...withdrawals.map(
        (w) => `Retrait,"${w.partner}",${w.status},"${w.amount.toFixed(2)} EUR - ${w.method}"`
      ),
      ...(subscriptionPayments || []).map(
        (s) =>
          `Abonnement,"${s.userName} (${s.userCity})",${s.status},"${s.amount.toFixed(2)} EUR - ${s.method}"`
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `loveora-audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Export CSV des logs généré avec succès.', 'success');
  };

  const handleExportWalletLedger = () => {
    const lines = [
      'Date,Reference,Type,Abonne/Partenaire,Methode,Montant EUR,Statut',
      ...(subscriptionPayments || []).map(
        (s) =>
          `"${s.date}","${s.reference}","Encaissement Abonnement","${s.userName} (${s.userCountryCode})","${s.method}",+${s.amount.toFixed(2)},"${s.status}"`
      ),
      ...withdrawals.map(
        (w) =>
          `"${w.date || 'Recente'}","${w.reference || w.id}","Virement Encaissé Propriétaire","${w.partner}","${w.method}",-${w.amount.toFixed(2)},"${w.status}"`
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `loveora-grand-livre-portefeuille-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Grand livre comptable du portefeuille exporté en CSV.', 'success');
  };

  const handleInitiateCashout = () => {
    if (cashoutAmount <= 0) {
      pushToast('Veuillez spécifier un montant supérieur à 0 €.', 'error');
      return;
    }
    if (cashoutAmount > admin.walletAvailable) {
      pushToast('Le montant dépasse votre solde disponible.', 'error');
      return;
    }

    let defaultDetail = '';
    let methodName = '';
    if (cashoutMethod === 'bank') {
      methodName = 'Virement bancaire SEPA';
      defaultDetail = `IBAN ${payoutAccount.bankIban} (${payoutAccount.bankName})`;
    } else if (cashoutMethod === 'orange_money') {
      methodName = 'Orange Money';
      defaultDetail = `${payoutAccount.mobileMoneyNumber} (${payoutAccount.mobileMoneyCountry})`;
    } else if (cashoutMethod === 'mtn_momo') {
      methodName = 'MTN Mobile Money';
      defaultDetail = `${payoutAccount.mobileMoneyNumber} (${payoutAccount.mobileMoneyCountry})`;
    } else if (cashoutMethod === 'wave') {
      methodName = 'Wave';
      defaultDetail = `${payoutAccount.mobileMoneyNumber} (${payoutAccount.mobileMoneyCountry})`;
    } else {
      methodName = 'PayPal Professionnel';
      defaultDetail = payoutAccount.paypalEmail;
    }

    const detailToSend = cashoutDetails.trim() || defaultDetail;
    const ok = requestAdminPayout({
      amount: cashoutAmount,
      method: methodName,
      accountDetails: detailToSend,
      partnerLabel: 'Admin - Encaissement Abonnements Loveora',
    });

    if (ok) {
      setCashoutModalOpen(false);
      setCashoutDetails('');
    }
  };

  const handleSimulateUserPayment = () => {
    const demoSubscribers = [
      { name: 'Kouassi Koffi', city: 'Abidjan', flag: '🇨🇮', code: 'CI', method: 'Orange Money' },
      { name: 'Aissatou Ndiaye', city: 'Dakar', flag: '🇸🇳', code: 'SN', method: 'Wave' },
      { name: 'Chloé Martin', city: 'Paris', flag: '🇫🇷', code: 'FR', method: 'Apple Pay' },
      { name: 'Marc Tremblay', city: 'Montréal', flag: '🇨🇦', code: 'CA', method: 'PayPal' },
      { name: 'Aminata Diallo', city: 'Douala', flag: '🇨🇲', code: 'CM', method: 'MTN MoMo' },
    ];
    const pick = demoSubscribers[Math.floor(Math.random() * demoSubscribers.length)];
    recordUserSubscriptionPayment({
      reference: `LOV-SUB-${Math.floor(10000 + Math.random() * 89999)}`,
      userId: `usr-demo-${Date.now()}`,
      userName: pick.name,
      userCity: pick.city,
      userCountryCode: pick.code,
      userCountryFlag: pick.flag,
      amount: 2.5,
      currency: 'EUR',
      method: pick.method,
      methodIcon: 'payments',
      status: 'Encaissé',
      planName: 'Abonnement Mensuel (2,50 €/mois)',
    });
    pushToast(
      `Nouvel abonnement encaissé : +2,50 € de ${pick.name} (${pick.city} ${pick.flag}) !`,
      'success'
    );
  };

  return (
    <div className="flex flex-col w-full p-4 sm:p-6 gap-6 max-w-7xl mx-auto">
      {/* 1. En-tête de l'Espace Administrateur */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-surface-container-low p-6 rounded-2xl border border-outline-variant/15">
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-secondary uppercase tracking-wider">
              Console Super Administrateur · Loveora
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-xs font-medium">
              Abonnement : 2,50 € / mois · 7j essai
            </span>
            {admin.emergencyMode && (
              <span className="px-2.5 py-0.5 rounded-full bg-error-container text-error text-xs font-semibold">
                Mode Urgence Actif
              </span>
            )}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-on-surface">
            Portefeuille &amp; Administration
          </h1>
          <p className="text-sm text-on-surface-variant">
            Encaissement direct des abonnements (2,50 €/mois), gestion des versements, modération et
            supervision
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExportWalletLedger}
            className="px-4 py-2.5 rounded-xl bg-surface-container-high text-on-surface text-sm font-medium hover:bg-surface-bright transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">receipt_long</span>
            <span>Grand Livre Comptable</span>
          </button>
          <button
            type="button"
            onClick={handleExportLogs}
            className="px-4 py-2.5 rounded-xl bg-surface-container text-on-surface text-sm font-medium hover:bg-surface-bright transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            <span>Logs</span>
          </button>
          <button
            type="button"
            onClick={toggleEmergencyMode}
            className={`px-4 py-2.5 rounded-xl text-sm font-display font-semibold transition-opacity flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              admin.emergencyMode
                ? 'bg-error text-on-error hover:opacity-90'
                : 'bg-secondary text-on-secondary hover:opacity-95'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">shield</span>
            <span>{admin.emergencyMode ? 'Désactiver Urgence' : 'Mode Urgence'}</span>
          </button>
        </div>
      </div>

      {/* 2. Onglets de Navigation Principale Admin */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-outline-variant/15 scrollbar-none">
        <button
          type="button"
          onClick={() => setActiveTab('wallet')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === 'wallet'
              ? 'bg-secondary-container text-on-secondary-container shadow-sm'
              : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">account_balance_wallet</span>
          <span>Portefeuille &amp; Encaissements</span>
          <span className="px-2 py-0.5 rounded-full text-xs bg-surface-container font-mono">
            {formatEuro(admin.walletAvailable)}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('moderation')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === 'moderation'
              ? 'bg-secondary-container text-on-secondary-container shadow-sm'
              : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">gavel</span>
          <span>Modération</span>
          {pendingReports.length > 0 && (
            <span className="px-2 py-0.5 rounded-full text-xs bg-error-container text-error font-mono">
              {pendingReports.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === 'users'
              ? 'bg-secondary-container text-on-secondary-container shadow-sm'
              : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">group</span>
          <span>Utilisateurs &amp; KYC</span>
          <span className="px-2 py-0.5 rounded-full text-xs bg-surface-container font-mono">
            {admin.totalUsers.toLocaleString('fr-FR')}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('analytics')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === 'analytics'
              ? 'bg-secondary-container text-on-secondary-container shadow-sm'
              : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">monitoring</span>
          <span>Croissance &amp; Géographie</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('system')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === 'system'
              ? 'bg-secondary-container text-on-secondary-container shadow-sm'
              : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">settings</span>
          <span>Système &amp; Maintenance</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* ONGLET 1 : PORTEFEUILLE DE PAIEMENT & ENCAISSEMENT DES ABONNEMENTS */}
      {/* ========================================================================= */}
      {activeTab === 'wallet' && (
        <div className="flex flex-col gap-6">
          {/* Hero Wallet Card */}
          <div className="bg-gradient-to-br from-secondary-container/40 via-surface-container to-surface-container p-6 sm:p-8 rounded-3xl border border-secondary/30 relative overflow-hidden shadow-2xl flex flex-col gap-6">
            <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-secondary/15 rounded-full blur-3xl pointer-events-none" />

            {/* Badges bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 relative z-10">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-semibold text-secondary uppercase tracking-wider">
                  Portefeuille d'Encaissement Actif
                </span>
                <span className="text-xs text-on-surface-variant hidden sm:inline">
                  · Rattaché au compte propriétaire ({payoutAccount.paypalEmail})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-surface-container-lowest/80 text-xs text-on-surface font-medium border border-outline-variant/15">
                  Abonnement : <strong className="text-secondary">2,50 € / mois</strong>
                </span>
                <span className="px-3 py-1 rounded-full bg-surface-container-lowest/80 text-xs text-tertiary font-medium border border-outline-variant/15">
                  Essai 7 jours inclus
                </span>
              </div>
            </div>

            {/* Main Balance Row */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 relative z-10">
              <div className="flex flex-col gap-2">
                <span className="text-xs sm:text-sm font-medium text-on-surface-variant">
                  Solde Disponible à l'Encaissement Immédiat
                </span>
                <div className="flex items-baseline gap-3">
                  <span className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold text-on-surface tabular-nums tracking-tight">
                    {formatEuro(admin.walletAvailable)}
                  </span>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 font-semibold border border-emerald-500/20">
                    Prêt pour virement
                  </span>
                </div>
                <p className="text-xs text-on-surface-variant max-w-xl leading-relaxed mt-1">
                  Les paiements des abonnements mensuels de vos membres (2,50 €/mois) sont crédités
                  automatiquement sur ce solde après la période d'essai gratuit de 7 jours.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setCashoutAmount(Math.min(1000, admin.walletAvailable));
                    setCashoutModalOpen(true);
                  }}
                  className="px-6 py-3.5 rounded-2xl bg-secondary text-on-secondary text-base font-display font-bold hover:opacity-95 transition-all shadow-xl hover:scale-[1.02] active:scale-[0.98] flex items-center gap-2.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[22px]">payments</span>
                  <span>Encaisser mes fonds</span>
                </button>

                <button
                  type="button"
                  onClick={() => setAccountSettingsOpen(true)}
                  className="px-5 py-3.5 rounded-2xl bg-surface-container-high text-on-surface text-sm font-semibold hover:bg-surface-bright transition-colors flex items-center gap-2 border border-outline-variant/20 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">tune</span>
                  <span>Coordonnées de virement</span>
                </button>

                <button
                  type="button"
                  onClick={handleSimulateUserPayment}
                  title="Simuler l'arrivée d'un abonnement mensuel utilisateur (2,50 €) en temps réel"
                  className="px-4 py-3.5 rounded-2xl bg-surface-container-low text-tertiary text-xs font-medium hover:bg-surface-container-high transition-colors flex items-center gap-1.5 border border-tertiary/20 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">add_circle</span>
                  <span>Test +2,50 €</span>
                </button>
              </div>
            </div>

            {/* Quick destination summary */}
            <div className="pt-4 border-t border-outline-variant/15 flex flex-wrap items-center justify-between gap-4 text-xs text-on-surface-variant relative z-10">
              <div className="flex items-center gap-4 flex-wrap">
                <span className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-secondary text-[16px]">
                    account_balance
                  </span>
                  <span>
                    Compte bancaire par défaut : <strong>{payoutAccount.bankName}</strong> (
                    {payoutAccount.bankIban.slice(0, 14)}•••)
                  </span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-tertiary text-[16px]">
                    smartphone
                  </span>
                  <span>
                    Mobile Money : <strong>{payoutAccount.mobileMoneyProvider}</strong> (
                    {payoutAccount.mobileMoneyNumber})
                  </span>
                </span>
              </div>
              <span className="text-secondary font-medium tabular-nums">
                Fréquence des reversements automatiques : {admin.payoutSchedule}
              </span>
            </div>
          </div>

          {/* 4 Financial KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-surface-container flex flex-col justify-between gap-3 border border-outline-variant/10 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-on-surface-variant">
                  Total Déjà Encaissé / Transféré
                </span>
                <div className="w-10 h-10 rounded-full bg-secondary-container/50 flex items-center justify-center text-secondary">
                  <span className="material-symbols-outlined text-[20px]">check_circle</span>
                </div>
              </div>
              <div>
                <span className="font-display text-2xl sm:text-3xl font-bold text-on-surface tabular-nums">
                  {formatEuro(admin.walletWithdrawn)}
                </span>
                <p className="text-xs text-on-surface-variant mt-1">Cumul total versé au compte</p>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-surface-container flex flex-col justify-between gap-3 border border-outline-variant/10 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-on-surface-variant">
                  En cours de Virement (Pending)
                </span>
                <div className="w-10 h-10 rounded-full bg-tertiary-container/50 flex items-center justify-center text-tertiary">
                  <span className="material-symbols-outlined text-[20px]">pending</span>
                </div>
              </div>
              <div>
                <span className="font-display text-2xl sm:text-3xl font-bold text-tertiary tabular-nums">
                  {formatEuro(admin.walletPending)}
                </span>
                <p className="text-xs text-on-surface-variant mt-1 tabular-nums">
                  {withdrawals.filter((w) => w.status === 'En attente').length} virement(s) en cours
                </p>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-surface-container flex flex-col justify-between gap-3 border border-outline-variant/10 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-on-surface-variant">
                  Revenus Récurrents Mensuels (MRR)
                </span>
                <div className="w-10 h-10 rounded-full bg-primary-container/50 flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-[20px]">trending_up</span>
                </div>
              </div>
              <div>
                <span className="font-display text-2xl sm:text-3xl font-bold text-on-surface tabular-nums">
                  {formatEuro(admin.monthlyRevenue)}
                </span>
                <p className="text-xs text-primary mt-1 tabular-nums">
                  {admin.vipUsers.toLocaleString('fr-FR')} abonnés payants × 2,50 €
                </p>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-surface-container flex flex-col justify-between gap-3 border border-outline-variant/10 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-on-surface-variant">
                  Essais Gratuits (7 jours)
                </span>
                <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-secondary">
                  <span className="material-symbols-outlined text-[20px]">timer</span>
                </div>
              </div>
              <div>
                <span className="font-display text-2xl sm:text-3xl font-bold text-secondary tabular-nums">
                  2 450
                </span>
                <p className="text-xs text-on-surface-variant mt-1">
                  Potentiel : +6 125 €/mois à l'échéance
                </p>
              </div>
            </div>
          </div>

          {/* Flux en Direct des Abonnements Encaissés (2,50 €/mois) */}
          <div className="p-6 rounded-2xl bg-surface-container flex flex-col gap-5 border border-outline-variant/10 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-xl font-semibold text-on-surface">
                    Flux des Abonnements Encaissés
                  </h2>
                  <span className="px-2 py-0.5 rounded-full text-xs bg-secondary-container text-on-secondary-container font-mono">
                    2,50 € / membre
                  </span>
                </div>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  Journal en direct des cotisations mensuelles perçues après les 7 jours d'essai
                  gratuit
                </p>
              </div>

              {/* Filters & Search */}
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex items-center gap-1 bg-surface-container-high p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setSubFilter('all')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      subFilter === 'all'
                        ? 'bg-secondary text-on-secondary font-semibold'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    Tous ({subscriptionPayments?.length || 0})
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubFilter('paid')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      subFilter === 'paid'
                        ? 'bg-secondary text-on-secondary font-semibold'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    Encaissés (+2,50 €)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubFilter('trial')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      subFilter === 'trial'
                        ? 'bg-secondary text-on-secondary font-semibold'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    Essais 7j
                  </button>
                </div>

                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[16px]">
                    search
                  </span>
                  <input
                    type="text"
                    value={subSearch}
                    onChange={(e) => setSubSearch(e.target.value)}
                    placeholder="Chercher abonné, ville, réf..."
                    className="bg-surface-container-high text-on-surface pl-9 pr-3 py-1.5 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-secondary placeholder:text-outline w-48 sm:w-56"
                  />
                </div>
              </div>
            </div>

            {/* Subscriptions Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="text-xs text-outline border-b border-outline-variant/20">
                    <th className="pb-3 font-medium">Abonné</th>
                    <th className="pb-3 font-medium">Formule &amp; Référence</th>
                    <th className="pb-3 font-medium">Moyen de Paiement</th>
                    <th className="pb-3 font-medium">Date &amp; Heure</th>
                    <th className="pb-3 font-medium text-right">Montant Encaissé</th>
                    <th className="pb-3 font-medium text-center">Statut</th>
                    <th className="pb-3 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/10">
                  {filteredSubscriptions.map((sub) => (
                    <tr
                      key={sub.id}
                      className="hover:bg-surface-container-high/50 transition-colors"
                    >
                      {/* Subscriber details */}
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 bg-surface-container-high">
                            <ResilientImage
                              src={sub.userAvatar || ''}
                              alt={sub.userName}
                              fallbackLabel={sub.userName}
                              className="w-full h-full rounded-full"
                            />
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5 font-display font-semibold text-on-surface">
                              <span>{sub.userName}</span>
                              <span className="text-sm">{sub.userCountryFlag}</span>
                            </div>
                            <span className="text-xs text-on-surface-variant">{sub.userCity}</span>
                          </div>
                        </div>
                      </td>

                      {/* Plan and reference */}
                      <td className="py-3.5 pr-4">
                        <p className="text-xs font-semibold text-on-surface">{sub.planName}</p>
                        <p className="text-[11px] font-mono text-outline">{sub.reference}</p>
                      </td>

                      {/* Payment method */}
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-1.5 text-xs text-on-surface-variant">
                          <span className="material-symbols-outlined text-[16px] text-secondary">
                            {sub.methodIcon || 'payments'}
                          </span>
                          <span>{sub.method}</span>
                        </div>
                      </td>

                      {/* Date */}
                      <td className="py-3.5 pr-4 text-xs text-on-surface-variant">{sub.date}</td>

                      {/* Amount */}
                      <td className="py-3.5 pr-4 text-right font-display font-bold text-on-surface tabular-nums">
                        {sub.status === 'Encaissé' ? (
                          <span className="text-emerald-400">+{formatEuro(sub.amount)}</span>
                        ) : (
                          <span className="text-outline">0,00 € (Essai)</span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 pr-4 text-center">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1 ${
                            sub.status === 'Encaissé'
                              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                              : 'bg-amber-500/15 text-amber-400 border border-amber-500/20'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              sub.status === 'Encaissé' ? 'bg-emerald-400' : 'bg-amber-400'
                            }`}
                          />
                          <span>{sub.status}</span>
                        </span>
                      </td>

                      {/* Action */}
                      <td className="py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            pushToast(
                              `Facture ${sub.reference} générée pour ${sub.userName}.`,
                              'info'
                            );
                          }}
                          className="px-2.5 py-1 rounded-lg bg-surface-container text-xs text-secondary hover:bg-surface-container-high transition-colors cursor-pointer"
                        >
                          Reçu
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Historique des Retraits & Virements Effectués */}
          <div className="p-6 rounded-2xl bg-surface-container flex flex-col gap-5 border border-outline-variant/10 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-on-surface">
                  Historique des Encaissements &amp; Virements Effectués
                </h3>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  Virements bancaires et transferts Mobile Money reversés au propriétaire
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setCashoutAmount(Math.min(1000, admin.walletAvailable));
                  setCashoutModalOpen(true);
                }}
                className="px-4 py-2 rounded-xl bg-secondary text-on-secondary text-xs font-semibold hover:opacity-90 transition-opacity flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
              >
                <span className="material-symbols-outlined text-[16px]">add</span>
                <span>Nouveau Virement</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="text-xs text-outline border-b border-outline-variant/20">
                    <th className="pb-3 font-medium">Bénéficiaire / Motif</th>
                    <th className="pb-3 font-medium">Canal de Réception</th>
                    <th className="pb-3 font-medium">Référence</th>
                    <th className="pb-3 font-medium">Date</th>
                    <th className="pb-3 font-medium">Montant</th>
                    <th className="pb-3 font-medium">Statut</th>
                    <th className="pb-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/10">
                  {withdrawals.map((wd) => (
                    <tr
                      key={wd.id}
                      className="hover:bg-surface-container-high/50 transition-colors"
                    >
                      <td className="py-3.5 pr-4 font-display font-semibold text-on-surface">
                        <div>
                          <span>{wd.partner}</span>
                          {wd.accountDetails && (
                            <p className="text-xs font-normal text-on-surface-variant">
                              {wd.accountDetails}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 pr-4 text-on-surface-variant">{wd.method}</td>
                      <td className="py-3.5 pr-4 font-mono text-xs text-outline">
                        {wd.reference || wd.id}
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-on-surface-variant">
                        {wd.date || 'Récemment'}
                      </td>
                      <td className="py-3.5 pr-4 text-on-surface font-semibold tabular-nums">
                        {formatEuro(wd.amount)}
                      </td>
                      <td className="py-3.5 pr-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            wd.status === 'En attente'
                              ? 'bg-amber-500/15 text-amber-400 border border-amber-500/20'
                              : wd.status === 'Viré' || wd.status === 'Validé'
                                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                                : 'bg-error-container text-error'
                          }`}
                        >
                          {wd.status}
                        </span>
                      </td>
                      <td className="py-3.5 text-right space-x-2 whitespace-nowrap">
                        {wd.status === 'En attente' ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleWithdrawalAction(wd.id, 'Validé')}
                              className="px-3 py-1 rounded-lg bg-secondary text-on-secondary text-xs font-semibold hover:opacity-90 cursor-pointer"
                            >
                              Valider
                            </button>
                            <button
                              type="button"
                              onClick={() => handleWithdrawalAction(wd.id, 'Suspendu')}
                              className="px-3 py-1 rounded-lg bg-error-container text-error text-xs font-semibold hover:opacity-90 cursor-pointer"
                            >
                              Suspendre
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              pushToast(
                                `Reçu de virement ${wd.reference || wd.id} téléchargé.`,
                                'success'
                              );
                            }}
                            className="px-2.5 py-1 rounded-lg bg-surface-container text-xs text-secondary hover:bg-surface-container-high transition-colors cursor-pointer"
                          >
                            Justificatif
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ONGLET 2 : MODERATION & SIGNALEMENTS */}
      {/* ========================================================================= */}
      {activeTab === 'moderation' && (
        <div className="p-6 rounded-2xl bg-surface-container flex flex-col gap-5 border border-outline-variant/10 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-on-surface">
                File d'attente de Modération
              </h2>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Examen des signalements communautaires et conformité
              </p>
            </div>
            <div className="flex items-center gap-1.5 bg-surface-container-high p-1 rounded-xl self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setReportFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  reportFilter === 'all'
                    ? 'bg-secondary text-on-secondary font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Tous ({pendingReports.length})
              </button>
              <button
                type="button"
                onClick={() => setReportFilter('Photos')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  reportFilter === 'Photos'
                    ? 'bg-secondary text-on-secondary font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Photos ({photosCount})
              </button>
              <button
                type="button"
                onClick={() => setReportFilter('Spam')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  reportFilter === 'Spam'
                    ? 'bg-secondary text-on-secondary font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Spam ({spamCount})
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-xs text-outline border-b border-outline-variant/20">
                  <th className="pb-3 font-medium">Utilisateur ciblé</th>
                  <th className="pb-3 font-medium">Motif &amp; Catégorie</th>
                  <th className="pb-3 font-medium">Signalé par</th>
                  <th className="pb-3 font-medium">Horodatage</th>
                  <th className="pb-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/10">
                {filteredReports.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-sm text-outline">
                      Aucun signalement en attente dans cette catégorie.
                    </td>
                  </tr>
                ) : (
                  filteredReports.map((report) => (
                    <tr
                      key={report.id}
                      className="hover:bg-surface-container-high/50 transition-colors"
                    >
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full overflow-hidden shrink-0">
                            <ResilientImage
                              src={report.targetAvatar}
                              alt={report.targetName}
                              fallbackLabel={report.targetName}
                              className="w-full h-full rounded-full"
                            />
                          </div>
                          <div>
                            <span className="font-display font-semibold text-on-surface">
                              {report.targetName}
                            </span>
                            <span className="text-xs text-outline block">{report.targetId}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className="text-xs font-medium text-error block">{report.reason}</span>
                        <span className="text-xs text-on-surface-variant line-clamp-1">
                          {report.details}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4 text-on-surface-variant text-xs">
                        {report.reportedBy}
                      </td>
                      <td className="py-3.5 pr-4 text-outline text-xs">{report.timestamp}</td>
                      <td className="py-3.5 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setInspectingReport(report)}
                          className="px-3 py-1.5 rounded-lg bg-surface-container-high text-on-surface text-xs font-medium hover:bg-surface-bright"
                        >
                          Détails
                        </button>
                        <button
                          type="button"
                          onClick={() => resolveReport(report.id, 'dismissed')}
                          className="px-3 py-1.5 rounded-lg bg-surface-container text-xs text-on-surface-variant hover:text-on-surface"
                        >
                          Ignorer
                        </button>
                        <button
                          type="button"
                          onClick={() => resolveReport(report.id, 'banned')}
                          className="px-3 py-1.5 rounded-lg bg-error-container text-error text-xs font-semibold hover:opacity-90"
                        >
                          Bannir
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ONGLET 3 : UTILISATEURS & KYC */}
      {/* ========================================================================= */}
      {activeTab === 'users' && (
        <div className="p-6 rounded-2xl bg-surface-container flex flex-col gap-5 border border-outline-variant/10 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-on-surface">
                Vérification KYC &amp; Rôles Membres
              </h2>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Authentification des pièces d'identité et gestion des statuts VIP
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]">
                search
              </span>
              <input
                type="text"
                value={kycSearch}
                onChange={(e) => setKycSearch(e.target.value)}
                placeholder="Rechercher par nom, email..."
                className="w-full bg-surface-container-high text-on-surface pl-10 pr-4 py-2 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-secondary placeholder:text-outline"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-xs text-outline border-b border-outline-variant/20">
                  <th className="pb-3 font-medium">Utilisateur</th>
                  <th className="pb-3 font-medium">Statut KYC</th>
                  <th className="pb-3 font-medium">Formule</th>
                  <th className="pb-3 font-medium">Sécurité</th>
                  <th className="pb-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/10">
                {filteredKycUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="hover:bg-surface-container-high/50 transition-colors"
                  >
                    <td className="py-3.5 pr-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full overflow-hidden shrink-0">
                          <ResilientImage
                            src={user.avatarUrl}
                            alt={user.name}
                            fallbackLabel={user.name}
                            className="w-full h-full rounded-full"
                          />
                        </div>
                        <div>
                          <span className="font-display font-semibold text-on-surface">
                            {user.name}
                          </span>
                          <span className="text-xs text-outline block">{user.email}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 pr-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-medium inline-flex items-center gap-1 ${
                          user.kycStatus === 'verified'
                            ? 'bg-secondary-container text-on-secondary-container'
                            : 'bg-surface-container-high text-on-surface-variant'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[14px]">
                          {user.kycStatus === 'verified' ? 'verified' : 'hourglass_empty'}
                        </span>
                        <span>{user.kycStatus === 'verified' ? 'Certifié' : 'En attente'}</span>
                      </span>
                    </td>
                    <td className="py-3.5 pr-4">
                      <span
                        className={`text-xs font-semibold ${
                          user.tier === 'VIP Actif' ? 'text-tertiary' : 'text-on-surface-variant'
                        }`}
                      >
                        {user.tier}
                      </span>
                    </td>
                    <td className="py-3.5 pr-4">
                      {user.suspended ? (
                        <span className="text-xs text-error font-semibold">Suspendu</span>
                      ) : (
                        <span className="text-xs text-secondary font-medium">Actif</span>
                      )}
                    </td>
                    <td className="py-3.5 text-right relative">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenKycMenuId(openKycMenuId === user.id ? null : user.id)
                        }
                        className="p-1.5 rounded-lg hover:bg-surface-container-high text-outline hover:text-on-surface"
                      >
                        <span className="material-symbols-outlined text-[18px]">more_vert</span>
                      </button>

                      {openKycMenuId === user.id && (
                        <div className="absolute right-0 top-10 z-20 w-44 rounded-xl bg-surface-container-highest p-1.5 shadow-xl border border-outline-variant/20 flex flex-col gap-1 text-left">
                          <button
                            type="button"
                            onClick={() => {
                              updateKycUser(user.id, {
                                kycStatus:
                                  user.kycStatus === 'verified' ? 'pending' : 'verified',
                              });
                              setOpenKycMenuId(null);
                            }}
                            className="px-3 py-1.5 rounded-lg text-xs text-on-surface hover:bg-surface-container flex items-center gap-2"
                          >
                            <span className="material-symbols-outlined text-[16px]">
                              {user.kycStatus === 'verified' ? 'cancel' : 'verified'}
                            </span>
                            <span>
                              {user.kycStatus === 'verified' ? 'Révoquer KYC' : 'Valider KYC'}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              updateKycUser(user.id, { suspended: !user.suspended });
                              setOpenKycMenuId(null);
                            }}
                            className="px-3 py-1.5 rounded-lg text-xs text-error hover:bg-surface-container flex items-center gap-2"
                          >
                            <span className="material-symbols-outlined text-[16px]">block</span>
                            <span>{user.suspended ? 'Débloquer' : 'Suspendre'}</span>
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ONGLET 4 : CROISSANCE & GEOGRAPHIE */}
      {/* ========================================================================= */}
      {activeTab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-surface-container flex flex-col justify-between gap-4 border border-outline-variant/10 shadow-sm">
            <div className="flex flex-col gap-3">
              <h2 className="font-display text-lg font-semibold text-on-surface">
                Répartition Géographique
              </h2>
              <div className="flex items-center gap-1 bg-surface-container-high p-1 rounded-xl">
                {(
                  [
                    { id: 'global', label: 'Monde' },
                    { id: 'africa', label: `Afrique (${AFRICAN_COUNTRIES.length})` },
                    { id: 'europe', label: `Europe (${EUROPEAN_COUNTRIES.length})` },
                  ] as { id: GeoTab; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setGeoTab(tab.id)}
                    className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap tabular-nums cursor-pointer ${
                      geoTab === tab.id
                        ? 'bg-secondary-container text-on-secondary-container font-semibold'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-3.5 mt-1">
              {GEO_DISTRIBUTIONS[geoTab].map((item) => (
                <div key={item.country} className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-sm gap-2">
                    <span className="text-on-surface truncate">{item.country}</span>
                    <span className="text-on-surface-variant tabular-nums shrink-0">
                      {item.pct}% ({item.count})
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-surface-container-high overflow-hidden">
                    <div
                      className={`${item.barColor} h-full rounded-full transition-all duration-300`}
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-surface-container flex flex-col justify-between gap-4 border border-outline-variant/10 lg:col-span-2 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-on-surface">
                  Croissance des Revenus &amp; Abonnements
                </h2>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  Évolution sur les 6 derniers mois (en €)
                </p>
              </div>
              <div className="flex items-center gap-1.5 bg-surface-container-high px-3 py-1.5 rounded-xl">
                <span className="material-symbols-outlined text-[16px] text-tertiary">
                  trending_up
                </span>
                <span className="text-xs font-medium text-on-surface tabular-nums">
                  +28.4% ce trimestre
                </span>
              </div>
            </div>

            <div className="w-full h-48 flex items-end justify-between gap-3 pt-4 px-2">
              {REVENUE_SERIES.map((bar, idx) => (
                <div
                  key={bar.month}
                  className="flex flex-col items-center gap-1.5 flex-1 h-full justify-end group"
                >
                  <span className="text-xs text-on-surface-variant tabular-nums group-hover:text-on-surface">
                    {bar.amount}k€
                  </span>
                  <div
                    className={`w-full rounded-t-xl transition-all ${
                      idx === REVENUE_SERIES.length - 1
                        ? 'bg-secondary shadow-lg shadow-secondary/20'
                        : 'bg-secondary/50 group-hover:bg-secondary'
                    }`}
                    style={{ height: `${bar.heightPct}%` }}
                  />
                  <span className="text-xs text-outline font-medium">{bar.month}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ONGLET 5 : SYSTEME, MAINTENANCE & DIFFUSION */}
      {/* ========================================================================= */}
      {activeTab === 'system' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendGlobalBroadcast(broadcastTitle, broadcastMessage);
              setBroadcastTitle('');
              setBroadcastMessage('');
            }}
            className="p-6 rounded-2xl bg-surface-container flex flex-col gap-4 border border-outline-variant/10 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container shrink-0">
                <span className="material-symbols-outlined">campaign</span>
              </div>
              <div>
                <h2 className="font-display text-lg font-semibold text-on-surface">
                  Diffusion Push Globale
                </h2>
                <p className="text-xs text-on-surface-variant">
                  Envoyer une notification instantanée à tous les membres
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 mt-1">
              <div className="flex flex-col gap-1">
                <label className="text-xs text-on-surface-variant font-medium">
                  Titre de la notification
                </label>
                <input
                  value={broadcastTitle}
                  onChange={(e) => setBroadcastTitle(e.target.value)}
                  className="bg-surface-container-high text-on-surface px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-secondary placeholder:text-outline"
                  placeholder="Ex: Soirée Speed Dating ce soir sur Loveora !"
                  type="text"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-on-surface-variant font-medium">Message</label>
                <textarea
                  value={broadcastMessage}
                  onChange={(e) => setBroadcastMessage(e.target.value)}
                  className="bg-surface-container-high text-on-surface p-3.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-secondary resize-none placeholder:text-outline"
                  placeholder="Rédigez votre message ici..."
                  rows={3}
                />
              </div>
              <button
                type="submit"
                className="mt-1 py-3 bg-secondary text-on-secondary rounded-xl text-sm font-display font-semibold hover:opacity-95 transition-opacity flex items-center justify-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">send</span>
                <span>
                  Diffuser à {admin.totalUsers.toLocaleString('fr-FR')} utilisateurs
                </span>
              </button>
            </div>
          </form>

          <div className="p-6 rounded-2xl bg-surface-container flex flex-col justify-between gap-4 border border-outline-variant/10 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-error-container flex items-center justify-center text-error shrink-0">
                <span className="material-symbols-outlined">settings_suggest</span>
              </div>
              <div>
                <h2 className="font-display text-lg font-semibold text-on-surface">
                  Maintenance &amp; Paramètres de Sécurité
                </h2>
                <p className="text-xs text-on-surface-variant">
                  Contrôles système et protocoles d'urgence
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 my-auto">
              <div className="flex items-center justify-between p-4 rounded-xl bg-surface-container-low">
                <div className="flex flex-col">
                  <span className="font-display font-semibold text-sm text-on-surface">
                    Mode Maintenance du Site
                  </span>
                  <span className="text-xs text-on-surface-variant">
                    Bloque l'accès public sauf administrateurs
                  </span>
                </div>
                <button
                  type="button"
                  onClick={toggleMaintenanceMode}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    admin.maintenanceMode
                      ? 'bg-error text-on-error'
                      : 'bg-surface-container-high text-on-surface hover:bg-surface-bright'
                  }`}
                >
                  {admin.maintenanceMode ? 'Désactiver' : 'Activer'}
                </button>
              </div>

              <div className="flex items-center justify-between p-4 rounded-xl bg-surface-container-low">
                <div className="flex flex-col">
                  <span className="font-display font-semibold text-sm text-on-surface">
                    Purge du Cache &amp; Sessions
                  </span>
                  <span className="text-xs text-on-surface-variant">
                    {admin.lastCachePurge
                      ? `Dernière purge effectuée à ${admin.lastCachePurge}`
                      : 'Libère la mémoire serveur et réinitialise les tokens'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={purgeCache}
                  className="px-4 py-2 rounded-xl bg-surface-container-high text-on-surface text-xs font-semibold hover:bg-surface-bright transition-colors cursor-pointer"
                >
                  Exécuter
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 text-xs text-outline">
              <span>Protocole chiffrement TLS 1.3</span>
              <span>Audit actif</span>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 1 : ENCAISSEMENT IMMÉDIAT (CASHOUT) */}
      {/* ========================================================================= */}
      {cashoutModalOpen && (
        <div
          className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setCashoutModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl bg-surface-container-high p-6 sm:p-7 shadow-2xl border border-secondary/30 flex flex-col gap-5 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container">
                  <span className="material-symbols-outlined text-[20px]">payments</span>
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-on-surface">
                    Encaisser mes fonds d'abonnements
                  </h3>
                  <p className="text-xs text-on-surface-variant">
                    Virement direct vers votre compte bancaire ou Mobile Money
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCashoutModalOpen(false)}
                className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-outline hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            {/* Current Available balance callout */}
            <div className="p-4 rounded-2xl bg-surface-container flex items-center justify-between border border-outline-variant/15">
              <div>
                <span className="text-xs text-on-surface-variant block">Solde disponible</span>
                <span className="font-display text-2xl font-bold text-secondary tabular-nums">
                  {formatEuro(admin.walletAvailable)}
                </span>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-semibold">
                Sans frais (0 €)
              </span>
            </div>

            {/* Amount input & quick buttons */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-on-surface flex justify-between">
                <span>Montant à encaisser (€)</span>
                <span className="text-outline">Min. 50 €</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  min={50}
                  max={admin.walletAvailable}
                  value={cashoutAmount}
                  onChange={(e) => setCashoutAmount(Number(e.target.value))}
                  className="w-full bg-surface-container text-on-surface px-4 py-3 rounded-2xl text-lg font-display font-bold border border-outline-variant/20 focus:outline-none focus:ring-2 focus:ring-secondary tabular-nums"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-outline">
                  EUR
                </span>
              </div>

              {/* Quick Select Buttons */}
              <div className="grid grid-cols-4 gap-2 pt-1">
                {[
                  { label: '500 €', val: 500 },
                  { label: '1 000 €', val: 1000 },
                  { label: '5 000 €', val: 5000 },
                  { label: 'Tout (100%)', val: admin.walletAvailable },
                ].map((btn) => (
                  <button
                    key={btn.label}
                    type="button"
                    onClick={() => setCashoutAmount(Math.min(btn.val, admin.walletAvailable))}
                    className={`py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer border ${
                      cashoutAmount === btn.val
                        ? 'bg-secondary text-on-secondary border-secondary'
                        : 'bg-surface-container text-on-surface border-outline-variant/15 hover:bg-surface-bright'
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Destination Selection */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-on-surface">Canal de réception</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  {
                    id: 'bank' as CashoutMethod,
                    title: 'Virement bancaire SEPA',
                    sub: `${payoutAccount.bankName} (${payoutAccount.bankIban.slice(0, 10)}••)`,
                    icon: 'account_balance',
                  },
                  {
                    id: 'orange_money' as CashoutMethod,
                    title: 'Orange Money',
                    sub: `${payoutAccount.mobileMoneyNumber} (CI/SN)`,
                    icon: 'smartphone',
                  },
                  {
                    id: 'mtn_momo' as CashoutMethod,
                    title: 'MTN Mobile Money',
                    sub: `${payoutAccount.mobileMoneyNumber} (CM/CI)`,
                    icon: 'phone_iphone',
                  },
                  {
                    id: 'wave' as CashoutMethod,
                    title: 'Wave Mobile',
                    sub: `${payoutAccount.mobileMoneyNumber} (SN/CI)`,
                    icon: 'payments',
                  },
                  {
                    id: 'paypal' as CashoutMethod,
                    title: 'PayPal Professionnel',
                    sub: payoutAccount.paypalEmail,
                    icon: 'account_balance_wallet',
                  },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCashoutMethod(item.id)}
                    className={`p-3 rounded-2xl text-left border flex items-center gap-3 transition-all cursor-pointer ${
                      cashoutMethod === item.id
                        ? 'bg-secondary-container/40 border-secondary shadow-md'
                        : 'bg-surface-container border-outline-variant/15 hover:bg-surface-container-high'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-[20px] ${
                        cashoutMethod === item.id ? 'text-secondary' : 'text-outline'
                      }`}
                    >
                      {item.icon}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-on-surface">{item.title}</p>
                      <p className="text-[11px] text-on-surface-variant truncate">{item.sub}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Optional override details */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-on-surface-variant">
                Remarque ou Coordonnées alternatives (Optionnel)
              </label>
              <input
                type="text"
                value={cashoutDetails}
                onChange={(e) => setCashoutDetails(e.target.value)}
                placeholder="Laisser vide pour utiliser vos coordonnées par défaut"
                className="bg-surface-container text-on-surface px-3.5 py-2 rounded-xl text-xs focus:outline-none border border-outline-variant/15"
              />
            </div>

            {/* Summary details */}
            <div className="p-3.5 rounded-2xl bg-surface-container flex flex-col gap-1.5 text-xs">
              <div className="flex justify-between text-on-surface-variant">
                <span>Frais de transfert</span>
                <span className="text-emerald-400 font-semibold">0,00 € (Offert par Loveora)</span>
              </div>
              <div className="flex justify-between text-on-surface font-semibold text-sm pt-1 border-t border-outline-variant/10">
                <span>Montant net versé</span>
                <span className="text-secondary font-bold tabular-nums">
                  {formatEuro(cashoutAmount)}
                </span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCashoutModalOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-surface-container text-on-surface text-sm font-medium hover:bg-surface-container-high cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleInitiateCashout}
                className="px-6 py-2.5 rounded-xl bg-secondary text-on-secondary text-sm font-display font-bold hover:opacity-95 transition-opacity shadow-lg cursor-pointer"
              >
                Confirmer l'encaissement ({formatEuro(cashoutAmount)})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2 : CONFIGURATION DES COORDONNÉES DE PAIEMENT (RIB / MOBILE MONEY) */}
      {/* ========================================================================= */}
      {accountSettingsOpen && (
        <div
          className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setAccountSettingsOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl bg-surface-container-high p-6 sm:p-7 shadow-2xl border border-outline-variant/20 flex flex-col gap-5 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container">
                  <span className="material-symbols-outlined text-[20px]">tune</span>
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-on-surface">
                    Coordonnées de Virement Administrateur
                  </h3>
                  <p className="text-xs text-on-surface-variant">
                    Paramétrez vos comptes pour recevoir les fonds des abonnements
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAccountSettingsOpen(false)}
                className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-outline hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            {/* Virement Bancaire SEPA */}
            <div className="p-4 rounded-2xl bg-surface-container flex flex-col gap-3 border border-outline-variant/15">
              <span className="text-xs font-semibold text-secondary uppercase tracking-wider flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">account_balance</span>
                <span>Compte Bancaire (IBAN SEPA / SWIFT)</span>
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] text-on-surface-variant">Nom de la Banque</label>
                  <input
                    type="text"
                    value={payoutForm.bankName}
                    onChange={(e) => setPayoutForm({ ...payoutForm, bankName: e.target.value })}
                    className="bg-surface-container-high text-on-surface px-3 py-2 rounded-xl text-xs focus:outline-none border border-outline-variant/15"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] text-on-surface-variant">Nom du Bénéficiaire</label>
                  <input
                    type="text"
                    value={payoutForm.bankBeneficiary}
                    onChange={(e) =>
                      setPayoutForm({ ...payoutForm, bankBeneficiary: e.target.value })
                    }
                    className="bg-surface-container-high text-on-surface px-3 py-2 rounded-xl text-xs focus:outline-none border border-outline-variant/15"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] text-on-surface-variant">Numéro IBAN</label>
                <input
                  type="text"
                  value={payoutForm.bankIban}
                  onChange={(e) => setPayoutForm({ ...payoutForm, bankIban: e.target.value })}
                  className="bg-surface-container-high text-on-surface px-3 py-2 rounded-xl text-xs font-mono focus:outline-none border border-outline-variant/15"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] text-on-surface-variant">Code BIC / SWIFT</label>
                <input
                  type="text"
                  value={payoutForm.bankBic}
                  onChange={(e) => setPayoutForm({ ...payoutForm, bankBic: e.target.value })}
                  className="bg-surface-container-high text-on-surface px-3 py-2 rounded-xl text-xs font-mono focus:outline-none border border-outline-variant/15"
                />
              </div>
            </div>

            {/* Mobile Money (Orange, MTN, Wave) */}
            <div className="p-4 rounded-2xl bg-surface-container flex flex-col gap-3 border border-outline-variant/15">
              <span className="text-xs font-semibold text-tertiary uppercase tracking-wider flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">smartphone</span>
                <span>Mobile Money (Afrique &amp; Diaspora)</span>
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] text-on-surface-variant">Opérateur</label>
                  <select
                    value={payoutForm.mobileMoneyProvider}
                    onChange={(e) =>
                      setPayoutForm({
                        ...payoutForm,
                        mobileMoneyProvider: e.target.value as AdminPayoutAccount['mobileMoneyProvider'],
                      })
                    }
                    className="bg-surface-container-high text-on-surface px-3 py-2 rounded-xl text-xs focus:outline-none border border-outline-variant/15"
                  >
                    <option value="Orange Money">Orange Money</option>
                    <option value="MTN MoMo">MTN Mobile Money</option>
                    <option value="Wave">Wave</option>
                    <option value="Airtel Money">Airtel Money</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[11px] text-on-surface-variant">Pays</label>
                  <input
                    type="text"
                    value={payoutForm.mobileMoneyCountry}
                    onChange={(e) =>
                      setPayoutForm({ ...payoutForm, mobileMoneyCountry: e.target.value })
                    }
                    className="bg-surface-container-high text-on-surface px-3 py-2 rounded-xl text-xs focus:outline-none border border-outline-variant/15"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] text-on-surface-variant">
                  Numéro de Téléphone Mobile Money
                </label>
                <input
                  type="text"
                  value={payoutForm.mobileMoneyNumber}
                  onChange={(e) =>
                    setPayoutForm({ ...payoutForm, mobileMoneyNumber: e.target.value })
                  }
                  className="bg-surface-container-high text-on-surface px-3 py-2 rounded-xl text-xs font-mono focus:outline-none border border-outline-variant/15"
                />
              </div>
            </div>

            {/* PayPal & Fréquence */}
            <div className="p-4 rounded-2xl bg-surface-container flex flex-col gap-3 border border-outline-variant/15">
              <span className="text-xs font-semibold text-secondary uppercase tracking-wider flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">
                  account_balance_wallet
                </span>
                <span>Compte PayPal &amp; Automatisation</span>
              </span>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] text-on-surface-variant">Email PayPal</label>
                <input
                  type="email"
                  value={payoutForm.paypalEmail}
                  onChange={(e) => setPayoutForm({ ...payoutForm, paypalEmail: e.target.value })}
                  className="bg-surface-container-high text-on-surface px-3 py-2 rounded-xl text-xs focus:outline-none border border-outline-variant/15"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] text-on-surface-variant">Fréquence de virement</label>
                  <select
                    value={payoutSchedule}
                    onChange={(e) => setPayoutSchedule(e.target.value)}
                    className="bg-surface-container-high text-on-surface px-3 py-2 rounded-xl text-xs focus:outline-none border border-outline-variant/15"
                  >
                    <option value="Quotidien">Quotidien</option>
                    <option value="Hebdomadaire (Vendredi)">Hebdomadaire (Vendredi)</option>
                    <option value="Mensuel (le 1er du mois)">Mensuel (le 1er du mois)</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] text-on-surface-variant">Seuil min. (€)</label>
                  <input
                    type="number"
                    min={50}
                    value={payoutThreshold}
                    onChange={(e) => setPayoutThreshold(Number(e.target.value))}
                    className="bg-surface-container-high text-on-surface px-3 py-2 rounded-xl text-xs focus:outline-none border border-outline-variant/15"
                  />
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setAccountSettingsOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-surface-container text-on-surface text-sm font-medium hover:bg-surface-container-high cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => {
                  updateAdminPayoutAccount(payoutForm);
                  updatePayoutConfig(payoutSchedule, payoutThreshold);
                  setAccountSettingsOpen(false);
                }}
                className="px-6 py-2.5 rounded-xl bg-secondary text-on-secondary text-sm font-display font-semibold hover:opacity-95 transition-opacity shadow-lg cursor-pointer"
              >
                Enregistrer mes coordonnées
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Inspect Report Modal */}
      {inspectingReport && (
        <div
          className="fixed inset-0 z-[80] bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setInspectingReport(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-surface-container-high p-6 shadow-2xl border border-outline-variant/20 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-on-surface">
                Dossier Modération · {inspectingReport.targetName}
              </h3>
              <button
                type="button"
                onClick={() => setInspectingReport(null)}
                className="text-outline hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-container">
              <div className="w-12 h-12 rounded-full overflow-hidden shrink-0">
                <ResilientImage
                  src={inspectingReport.targetAvatar}
                  alt={inspectingReport.targetName}
                  fallbackLabel={inspectingReport.targetName}
                  className="w-full h-full rounded-full"
                />
              </div>
              <div>
                <p className="text-sm font-semibold text-on-surface">
                  {inspectingReport.targetName} ({inspectingReport.targetId})
                </p>
                <p className="text-xs text-error">{inspectingReport.reason}</p>
              </div>
            </div>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              {inspectingReport.details}
            </p>
            <p className="text-xs text-outline">
              Signalé par {inspectingReport.reportedBy} · {inspectingReport.timestamp}
            </p>
            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  resolveReport(inspectingReport.id, 'dismissed');
                  setInspectingReport(null);
                }}
                className="px-3.5 py-2 rounded-xl bg-surface-container text-xs text-on-surface cursor-pointer"
              >
                Classer sans suite
              </button>
              <button
                type="button"
                onClick={() => {
                  resolveReport(inspectingReport.id, 'warned');
                  setInspectingReport(null);
                }}
                className="px-3.5 py-2 rounded-xl bg-secondary-container text-on-secondary-container text-xs font-semibold cursor-pointer"
              >
                Avertir
              </button>
              <button
                type="button"
                onClick={() => {
                  resolveReport(inspectingReport.id, 'banned');
                  setInspectingReport(null);
                }}
                className="px-3.5 py-2 rounded-xl bg-error-container text-error text-xs font-semibold cursor-pointer"
              >
                Bannir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
