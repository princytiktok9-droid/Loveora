/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { CountryPicker } from '../CountryPicker';
import { useLoveora } from '../../context/LoveoraContext';
import {
  COUNTRY_BY_CODE,
  getCountryByCode,
  REGIONAL_PAYMENT_METHODS,
  resolveCountryCodeFromScope,
} from '../../data/countries';
import {
  buildReceiptHtml,
  fetchRecentLoveoraEmails,
  GmailMessageSummary,
  sendGmailMessage,
} from '../../services/gmailService';
import {
  PaymentMethodId,
  PaymentPlan,
  PaymentRegionPreset,
  PlanId,
  Transaction,
} from '../../types/loveora';

const SINGLE_MONTHLY_PLAN: PaymentPlan = {
  id: 'monthly',
  name: 'Abonnement Unique LOVEORA VIP',
  badge: '7 Jours d’Essai Gratuit Offerts',
  popular: true,
  durationLabel: '1 Mois (31 jours)',
  priceEur: 2.5,
  priceFormatted: '2,50 €',
  periodLabel: '/ mois TTC',
  description:
    'Une offre unique et accessible pour débloquer l’ensemble des fonctionnalités de rencontres entre l’Afrique, l’Europe et la diaspora.',
  features: [
    '7 jours d’essai VIP 100% gratuit offert dès votre inscription',
    'Premier prélèvement de 2,50 € uniquement après les 7 jours d’essai',
    'Messagerie & Traduction instantanée illimitées',
    'Découvrez en direct tous les profils qui vous ont aimé',
    'Filtres géographiques avancés sur 99 pays et villes cibles (Paris, Douala, Abidjan, Dakar, Montréal)',
    'Badge VIP certifié affiché sur votre profil',
    '2 Turbo Boosts inclus chaque mois (visibilité x5)',
    'Reçus certifiés et confirmations officiels expédiés par Gmail',
    'Sans aucun engagement · Annulable à tout moment en 1 clic',
  ],
};

const MOBILE_OPERATORS = [
  { name: 'Orange Money', color: 'bg-orange-500', icon: 'payments' },
  { name: 'MTN Mobile Money', color: 'bg-yellow-500', icon: 'payments' },
  { name: 'Wave', color: 'bg-cyan-500', icon: 'waves' },
  { name: 'Moov Money', color: 'bg-blue-600', icon: 'payments' },
  { name: 'Airtel Money', color: 'bg-red-600', icon: 'payments' },
  { name: 'M-Pesa', color: 'bg-emerald-600', icon: 'phone_iphone' },
];

export const PaymentPage: React.FC = () => {
  const {
    vip,
    transactions,
    selectedCountry,
    currentUser,
    firebaseUser,
    gmailAccessToken,
    connectGmail,
    disconnectGmail,
    processPayment,
    pushToast,
    setActivePage,
  } = useLoveora();

  // Active Billing Country
  const resolveCountryFromScope = (scope: string): string => {
    return resolveCountryCodeFromScope(scope, currentUser.countryCode || 'FR');
  };

  const [billingCountry, setBillingCountry] = useState<string>(() =>
    resolveCountryFromScope(selectedCountry)
  );

  useEffect(() => {
    if (selectedCountry !== 'ALL') {
      setBillingCountry(resolveCountryFromScope(selectedCountry));
    }
  }, [selectedCountry]);

  const activeCountryInfo = getCountryByCode(billingCountry) ?? COUNTRY_BY_CODE.FR;
  const activePreset: PaymentRegionPreset = activeCountryInfo.paymentPreset;
  const regionalMethods = REGIONAL_PAYMENT_METHODS[activePreset];

  // Selected Method
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodId>(regionalMethods[0].id);

  // Form Fields
  const [billingEmail, setBillingEmail] = useState(firebaseUser?.email || '');
  const [cardHolder, setCardHolder] = useState(currentUser.name || '');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8842');
  const [cardExpiry, setCardExpiry] = useState('11/28');
  const [cardCvv, setCardCvv] = useState('382');
  const [mobileOperator, setMobileOperator] = useState(MOBILE_OPERATORS[0].name);
  const [mobilePhone, setMobilePhone] = useState('+237 699 00 11 22');
  const [sepaIban, setSepaIban] = useState('FR76 3000 6000 0112 3456 7890 189');
  const [autoRenew, setAutoRenew] = useState(true);
  const [sendGmailReceipt, setSendGmailReceipt] = useState(true);

  // States
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastSuccessTx, setLastSuccessTx] = useState<Transaction | null>(null);

  // Gmail Confirmation Modal (Required by Workspace Integration guidelines)
  const [gmailConfirmModal, setGmailConfirmModal] = useState<{
    show: boolean;
    tx: Transaction;
    to: string;
    subject: string;
    html: string;
  } | null>(null);

  const [isSendingGmail, setIsSendingGmail] = useState(false);
  const [gmailMessages, setGmailMessages] = useState<GmailMessageSummary[]>([]);
  const [isLoadingGmail, setIsLoadingGmail] = useState(false);
  const [activeTab, setActiveTab] = useState<'checkout' | 'history' | 'gmail'>('checkout');

  useEffect(() => {
    const methods = REGIONAL_PAYMENT_METHODS[activePreset];
    if (!methods.some((m) => m.id === selectedMethod)) {
      setSelectedMethod(methods[0].id);
    }
  }, [activePreset]);

  // Load Gmail messages if connected and tab opened
  useEffect(() => {
    if (activeTab === 'gmail' && gmailAccessToken) {
      void handleRefreshGmail();
    }
  }, [activeTab, gmailAccessToken]);

  const handleRefreshGmail = async () => {
    if (!gmailAccessToken) return;
    setIsLoadingGmail(true);
    try {
      const msgs = await fetchRecentLoveoraEmails(gmailAccessToken);
      setGmailMessages(msgs);
    } finally {
      setIsLoadingGmail(false);
    }
  };

  const handleDownloadInvoice = (tx: Transaction) => {
    const content = [
      '=====================================================',
      '               LOVEORA — FACTURE OFFICIELLE          ',
      '          Afrique · Europe · Diaspora (SAS)          ',
      '=====================================================',
      `Référence Facture  : ${tx.reference}`,
      `Date d'émission    : ${tx.date}`,
      `Client             : ${cardHolder || currentUser.name || 'Membre Loveora'}`,
      `E-mail             : ${billingEmail || firebaseUser?.email || 'N/A'}`,
      `Pays de facturation: ${activeCountryInfo.nameFr} (${activeCountryInfo.code})`,
      `Prestation         : ${tx.label}`,
      `Moyen de paiement  : ${tx.method}`,
      `Montant TTC        : ${tx.amount}`,
      `Statut             : ${tx.status}`,
      '-----------------------------------------------------',
      'Offre : Abonnement unique de 2,50 € / mois TTC',
      'Essai gratuit de 7 jours offert dès l’inscription',
      'TVA incluse (taux légal en vigueur) · Chiffrement TLS',
      'Pour toute réclamation : support@loveora.app',
      '=====================================================',
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Facture_LOVEORA_${tx.reference.replace(/[^a-zA-Z0-9_-]/g, '')}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    pushToast(`Facture ${tx.reference} téléchargée avec succès.`, 'success');
  };

  const prepareGmailReceiptModal = (tx: Transaction) => {
    const targetEmail = billingEmail.trim() || firebaseUser?.email || '';
    if (!targetEmail) {
      pushToast('Veuillez renseigner votre adresse e-mail pour recevoir le reçu.', 'warning');
      return;
    }

    const { subject, html } = buildReceiptHtml({
      to: targetEmail,
      recipientName: cardHolder || currentUser.name || 'Membre Loveora',
      txReference: tx.reference,
      txDate: tx.date,
      planName: tx.label,
      amount: tx.amount,
      paymentMethod: tx.method,
      billingCountry: `${activeCountryInfo.flag} ${activeCountryInfo.nameFr}`,
    });

    setGmailConfirmModal({
      show: true,
      tx,
      to: targetEmail,
      subject,
      html,
    });
  };

  const executeSendGmail = async () => {
    if (!gmailConfirmModal) return;
    if (!gmailAccessToken) {
      pushToast('Veuillez d’abord autoriser votre compte Gmail.', 'warning');
      const token = await connectGmail();
      if (!token) return;
    }

    setIsSendingGmail(true);
    try {
      const activeToken = gmailAccessToken || (await connectGmail());
      if (!activeToken) {
        pushToast('Jeton d’accès Gmail introuvable.', 'error');
        return;
      }

      const res = await sendGmailMessage(
        activeToken,
        gmailConfirmModal.to,
        gmailConfirmModal.subject,
        gmailConfirmModal.html
      );

      if (res.success) {
        pushToast(
          `Reçu officiel envoyé avec succès via Gmail à ${gmailConfirmModal.to} !`,
          'success'
        );
        setGmailConfirmModal(null);
        void handleRefreshGmail();
      } else {
        pushToast(`Échec de l'envoi Gmail : ${res.error || 'Erreur inconnue'}`, 'error');
      }
    } finally {
      setIsSendingGmail(false);
    }
  };

  const handleProcessSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    try {
      let detailLabel = '';
      if (selectedMethod === 'card') {
        const last4 = cardNumber.replace(/\D/g, '').slice(-4) || '8842';
        detailLabel = `Carte Bancaire (•••• ${last4})`;
      } else if (selectedMethod === 'mobile_money' || selectedMethod === 'wave_orange') {
        detailLabel = `${mobileOperator} (${mobilePhone.trim() || '+237 ...'})`;
      } else if (selectedMethod === 'sepa') {
        const lastIban = sepaIban.replace(/\s/g, '').slice(-4) || '0189';
        detailLabel = `Prélèvement SEPA (•••• ${lastIban})`;
      } else {
        const found = regionalMethods.find((m) => m.id === selectedMethod);
        detailLabel = found?.label || 'Paiement Sécurisé';
      }

      // Process payment with single monthly plan (2,50 €)
      const tx = await processPayment({
        planId: 'monthly',
        method: selectedMethod,
        detailLabel,
        billingEmail: billingEmail.trim() || undefined,
        billingName: cardHolder.trim() || undefined,
        billingCountry: activeCountryInfo.nameFr,
      });

      setLastSuccessTx(tx);

      // If user requested automatic Gmail receipt
      if (sendGmailReceipt) {
        if (gmailAccessToken) {
          prepareGmailReceiptModal(tx);
        } else {
          pushToast(
            'Abonnement validé ! Connectez Gmail ci-dessous pour recevoir votre reçu officiel.',
            'info'
          );
        }
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const isInTrial = vip.status === 'trial';

  return (
    <div className="flex flex-col w-full pb-20">
      {/* Top Banner / Header */}
      <section className="relative w-full overflow-hidden bg-surface-container-lowest py-10 sm:py-16 px-4 sm:px-10 border-b border-outline-variant/15">
        <div className="max-w-5xl mx-auto flex flex-col items-center text-center">
          <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
            <div className="inline-flex items-center gap-2 bg-secondary-container/60 text-on-secondary-container px-4 py-1.5 rounded-full text-xs font-semibold">
              <span className="material-symbols-outlined text-[18px]">workspace_premium</span>
              <span>Abonnement Unique : 2,50 € / mois TTC</span>
            </div>
            <div className="inline-flex items-center gap-1.5 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 px-3.5 py-1.5 rounded-full text-xs font-semibold border border-emerald-500/30">
              <span className="material-symbols-outlined text-[16px]">card_giftcard</span>
              <span>7 Jours d'essai gratuit offerts à l'inscription</span>
            </div>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-bold text-on-surface mb-3 tracking-tight">
            Une formule unique et accessible à{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-secondary to-tertiary">
              2,50 € par mois
            </span>
          </h1>

          <p className="text-sm sm:text-base text-on-surface-variant max-w-2xl mb-8">
            Dès votre inscription, profitez de <strong>7 jours d’essai 100% gratuit</strong> sans engagement.
            Votre abonnement de 2,50 € / mois démarre uniquement après votre période d'essai gratuit.
          </p>

          {/* User Status Ribbon */}
          <div className="w-full max-w-2xl bg-surface-container rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 border border-outline-variant/20 shadow-sm">
            <div className="flex items-center gap-3 text-left">
              <div className="w-12 h-12 rounded-full bg-secondary-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-on-secondary-container text-[24px]">
                  {isInTrial ? 'timer' : 'verified'}
                </span>
              </div>
              <div>
                <p className="text-xs text-on-surface-variant">Statut de votre compte :</p>
                <p className="font-display font-bold text-on-surface text-sm sm:text-base">
                  {isInTrial
                    ? `Essai Gratuit Actif (${vip.daysRemaining} jours restants sur 7)`
                    : 'Abonnement VIP Actif (2,50 € / mois)'}
                </p>
                <p className="text-xs text-on-surface-variant tabular-nums">
                  {isInTrial
                    ? `Aucun prélèvement avant la fin de votre essai · ${vip.boostTokens} Boost(s) inclus`
                    : `Renouvellement automatique : ${vip.renewsAt}`}
                </p>
              </div>
            </div>

            {/* Gmail Connection Indicator */}
            <div className="flex items-center gap-2 bg-surface-container-high px-3.5 py-2 rounded-xl border border-outline-variant/15 text-xs shrink-0">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
              {gmailAccessToken ? (
                <div className="flex items-center gap-2">
                  <span className="font-medium text-on-surface">Gmail synchronisé</span>
                  <button
                    type="button"
                    onClick={disconnectGmail}
                    className="text-[11px] text-secondary hover:underline"
                    title="Déconnecter Gmail de l'application"
                  >
                    (Déconnecter)
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => void connectGmail()}
                  className="inline-flex items-center gap-1.5 font-semibold text-secondary hover:underline"
                >
                  <span className="material-symbols-outlined text-[16px]">mail</span>
                  <span>Connecter Gmail pour reçus</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Container */}
      <main className="max-w-5xl mx-auto w-full px-4 sm:px-8 py-8 sm:py-12">
        {/* Navigation Tabs */}
        <div className="flex items-center justify-center mb-10">
          <div className="inline-flex p-1.5 rounded-2xl bg-surface-container border border-outline-variant/20 shadow-sm gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('checkout')}
              className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
                activeTab === 'checkout'
                  ? 'bg-secondary text-on-secondary shadow'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">credit_card</span>
              <span>Abonnement &amp; Règlement</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
                activeTab === 'history'
                  ? 'bg-secondary text-on-secondary shadow'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">receipt_long</span>
              <span>Factures ({transactions.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('gmail')}
              className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
                activeTab === 'gmail'
                  ? 'bg-secondary text-on-secondary shadow'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">mail</span>
              <span>Reçus Gmail</span>
            </button>
          </div>
        </div>

        {/* TAB 1: SINGLE MONTHLY SUBSCRIPTION (2,50 €) & 7-DAY FREE TRIAL */}
        {activeTab === 'checkout' && (
          <div className="flex flex-col gap-10">
            {/* 7-DAY FREE TRIAL TIMELINE */}
            <div className="bg-surface-container-low rounded-3xl p-6 sm:p-8 border border-outline-variant/20 shadow-lg">
              <div className="flex items-center gap-2 text-secondary mb-2">
                <span className="material-symbols-outlined text-[20px]">calendar_month</span>
                <span className="text-xs font-bold uppercase tracking-wider">
                  Comment fonctionne votre essai gratuit
                </span>
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-on-surface mb-6">
                7 Jours 100% gratuits, puis 2,50 € / mois sans engagement
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative">
                {/* Step 1 */}
                <div className="p-5 rounded-2xl bg-surface-container border border-outline-variant/15 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold text-xs">
                        Étape 1 · Jour 1
                      </span>
                      <span className="font-bold text-sm text-emerald-600 dark:text-emerald-400">
                        0,00 €
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-base text-on-surface mb-1">
                      Inscription &amp; Activation
                    </h3>
                    <p className="text-xs text-on-surface-variant leading-relaxed">
                      Dès votre inscription, vos 7 jours d'essai VIP gratuit démarrent automatiquement. Accès complet sans rien payer.
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-outline-variant/10 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px]">check_circle</span>
                    <span>Actif dès la création du compte</span>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="p-5 rounded-2xl bg-surface-container border border-outline-variant/15 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container font-bold text-xs">
                        Étape 2 · Jour 1 à 7
                      </span>
                      <span className="font-semibold text-xs text-on-surface-variant">
                        Découverte totale
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-base text-on-surface mb-1">
                      7 Jours d'accès illimité
                    </h3>
                    <p className="text-xs text-on-surface-variant leading-relaxed">
                      Discutez en illimité avec traduction instantanée, découvrez qui vous a aimé et explorez les profils de 99 pays.
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-outline-variant/10 text-[11px] text-secondary font-medium flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px]">favorite</span>
                    <span>{vip.daysRemaining} jour(s) d'essai restant(s)</span>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="p-5 rounded-2xl bg-surface-container border border-outline-variant/15 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="px-2.5 py-1 rounded-full bg-surface-container-high text-on-surface font-bold text-xs">
                        Étape 3 · Jour 8+
                      </span>
                      <span className="font-bold text-sm text-secondary">
                        2,50 € / mois
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-base text-on-surface mb-1">
                      Abonnement mensuel
                    </h3>
                    <p className="text-xs text-on-surface-variant leading-relaxed">
                      Premier prélèvement de 2,50 € uniquement après les 7 jours. Sans engagement, annulable à tout moment en 1 clic.
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-outline-variant/10 text-[11px] text-on-surface-variant font-medium flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px]">lock_reset</span>
                    <span>Annulation sans frais en 1 clic</span>
                  </div>
                </div>
              </div>
            </div>

            {/* SINGLE SUBSCRIPTION CARD */}
            <div className="bg-gradient-to-br from-surface-container-low via-surface-container to-surface-container-high rounded-3xl p-6 sm:p-10 border-2 border-secondary/40 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-secondary text-on-secondary px-6 py-2 rounded-bl-3xl font-display font-bold text-xs uppercase tracking-wider shadow">
                Formule Unique LOVEORA VIP
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7 space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
                    <span className="material-symbols-outlined text-[16px]">card_giftcard</span>
                    <span>7 Jours d'essai gratuit offerts à l'inscription</span>
                  </div>

                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-on-surface">
                    Abonnement Mensuel LOVEORA VIP
                  </h2>

                  <p className="text-sm text-on-surface-variant leading-relaxed">
                    Accédez à toutes les fonctionnalités exclusives pour multiplier vos chances de rencontres sincères entre l’Afrique, l’Europe et l’Amérique du Nord.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 text-xs text-on-surface">
                    {SINGLE_MONTHLY_PLAN.features.map((f, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <span className="material-symbols-outlined text-secondary text-[17px] shrink-0 mt-0.5">
                          check_circle
                        </span>
                        <span className="leading-snug">{f}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 bg-surface-container-lowest p-6 sm:p-8 rounded-3xl border border-outline-variant/20 text-center flex flex-col justify-between shadow-inner">
                  <div>
                    <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider block">
                      Tarif unique &amp; unifié
                    </span>
                    <div className="flex items-baseline justify-center gap-1.5 my-3">
                      <span className="font-display text-5xl font-extrabold text-on-surface tabular-nums">
                        2,50 €
                      </span>
                      <span className="text-xs text-on-surface-variant font-medium">/ mois TTC</span>
                    </div>
                    <span className="inline-block px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container text-xs font-semibold mb-4">
                      7 jours d'essai gratuit inclus
                    </span>
                    <p className="text-xs text-on-surface-variant leading-relaxed mb-6">
                      Sans engagement de durée. Vous pouvez annuler votre renouvellement à tout moment avant ou après la fin des 7 jours d'essai.
                    </p>
                  </div>

                  <a
                    href="#payment-form"
                    className="w-full py-3.5 px-6 rounded-2xl bg-secondary text-on-secondary font-display font-semibold text-sm hover:opacity-90 transition-opacity shadow-lg shadow-secondary/25 block"
                  >
                    {isInTrial ? 'Configurer mon règlement (2,50 €)' : 'Activer / Prolonger mon VIP'}
                  </a>
                </div>
              </div>
            </div>

            {/* PAYMENT FORM */}
            <div id="payment-form" className="bg-surface-container-low rounded-3xl p-6 sm:p-10 border border-outline-variant/20 shadow-xl">
              <div className="text-center mb-8">
                <span className="text-xs font-semibold text-secondary uppercase tracking-wider">
                  Règlement sécurisé
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-on-surface mt-1">
                  Moyen de paiement adapté à votre pays
                </h2>
                <p className="text-sm text-on-surface-variant mt-1">
                  Tarif unique en euros (2,50 € / mois) avec prise en charge automatique des solutions locales.
                </p>
              </div>

              {/* Country Selector */}
              <div className="bg-surface-container p-4 sm:p-5 rounded-2xl mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-outline-variant/15">
                <div>
                  <p className="text-xs text-on-surface-variant uppercase tracking-wider font-semibold">
                    Pays de facturation
                  </p>
                  <p className="text-sm font-semibold text-on-surface mt-0.5 flex items-center gap-2">
                    <span className="text-xl">{activeCountryInfo.flag}</span>
                    <span>{activeCountryInfo.nameFr}</span>
                    <span className="text-xs text-on-surface-variant font-normal">
                      ({activeCountryInfo.subRegion})
                    </span>
                  </p>
                </div>
                <div className="w-full sm:w-72">
                  <CountryPicker
                    value={billingCountry}
                    onChange={setBillingCountry}
                    allowScopePresets={false}
                    fullWidth
                    ariaLabel="Changer le pays de facturation"
                  />
                </div>
              </div>

              {/* Payment Methods */}
              <div className="mb-8">
                <label className="block text-xs font-semibold text-on-surface uppercase tracking-wider mb-3">
                  Choisissez votre moyen de paiement sécurisé
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {regionalMethods.map((m) => {
                    const isMethodSelected = selectedMethod === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelectedMethod(m.id)}
                        className={`p-4 rounded-2xl flex flex-col items-center justify-center gap-2.5 transition-all border-2 text-center ${
                          isMethodSelected
                            ? 'bg-secondary-container/70 border-secondary text-on-secondary-container shadow-md'
                            : 'bg-surface-container border-outline-variant/15 text-on-surface-variant hover:border-outline-variant/40 hover:text-on-surface'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[28px]">{m.icon}</span>
                        <span className="font-display font-semibold text-xs leading-tight">
                          {m.label}
                        </span>
                        <span className="text-[10px] text-outline line-clamp-1">{m.hint}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Detailed Form */}
              <form onSubmit={handleProcessSubmit} className="space-y-6">
                <div className="border-t border-outline-variant/15 pt-6">
                  <h3 className="font-display font-bold text-base text-on-surface mb-4 flex items-center gap-2">
                    <span className="material-symbols-outlined text-secondary">verified</span>
                    <span>Coordonnées de règlement</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-xs font-medium text-on-surface-variant mb-1.5">
                        Adresse e-mail (pour le reçu de paiement)
                      </label>
                      <input
                        type="email"
                        required
                        value={billingEmail}
                        onChange={(e) => setBillingEmail(e.target.value)}
                        placeholder="nom@exemple.com"
                        className="w-full bg-surface-container text-on-surface px-4 py-2.5 rounded-xl text-sm border border-outline-variant/25 focus:outline-none focus:ring-2 focus:ring-secondary"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-on-surface-variant mb-1.5">
                        Nom complet du titulaire
                      </label>
                      <input
                        type="text"
                        required
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        placeholder="Ex : Mariam Touré"
                        className="w-full bg-surface-container text-on-surface px-4 py-2.5 rounded-xl text-sm border border-outline-variant/25 focus:outline-none focus:ring-2 focus:ring-secondary"
                      />
                    </div>
                  </div>

                  {/* Card fields */}
                  {selectedMethod === 'card' && (
                    <div className="bg-surface-container p-5 rounded-2xl border border-outline-variant/15 space-y-4">
                      <div className="flex items-center justify-between text-xs text-on-surface-variant">
                        <span>Carte Visa, Mastercard ou CB acceptée</span>
                        <div className="flex gap-2 text-[18px]">
                          <span className="material-symbols-outlined">credit_card</span>
                          <span className="material-symbols-outlined">lock</span>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-on-surface-variant mb-1">
                          Numéro de carte
                        </label>
                        <input
                          type="text"
                          required
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          placeholder="4532 •••• •••• ••••"
                          className="w-full bg-surface-container-high text-on-surface px-4 py-2.5 rounded-xl text-sm font-mono tracking-wider focus:outline-none focus:ring-2 focus:ring-secondary"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium text-on-surface-variant mb-1">
                            Date d'expiration (MM/AA)
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={5}
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            placeholder="MM/AA"
                            className="w-full bg-surface-container-high text-on-surface px-4 py-2.5 rounded-xl text-sm font-mono text-center focus:outline-none focus:ring-2 focus:ring-secondary"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-on-surface-variant mb-1">
                            Code de sécurité CVC
                          </label>
                          <input
                            type="password"
                            required
                            maxLength={4}
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value)}
                            placeholder="•••"
                            className="w-full bg-surface-container-high text-on-surface px-4 py-2.5 rounded-xl text-sm font-mono text-center focus:outline-none focus:ring-2 focus:ring-secondary"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Mobile Money */}
                  {(selectedMethod === 'mobile_money' ||
                    selectedMethod === 'wave_orange' ||
                    selectedMethod === 'mpesa') && (
                    <div className="bg-surface-container p-5 rounded-2xl border border-outline-variant/15 space-y-4">
                      <div>
                        <label className="block text-xs font-medium text-on-surface-variant mb-2">
                          Sélectionnez votre opérateur Mobile Money
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {MOBILE_OPERATORS.map((op) => {
                            const isOpSelected = mobileOperator === op.name;
                            return (
                              <button
                                key={op.name}
                                type="button"
                                onClick={() => setMobileOperator(op.name)}
                                className={`py-2 px-3 rounded-xl text-xs font-medium flex items-center gap-2 border transition-colors ${
                                  isOpSelected
                                    ? 'bg-secondary text-on-secondary border-secondary'
                                    : 'bg-surface-container-high text-on-surface border-transparent hover:border-outline-variant/30'
                                }`}
                              >
                                <span className={`w-2.5 h-2.5 rounded-full ${op.color}`} />
                                <span className="truncate">{op.name}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-on-surface-variant mb-1">
                          Numéro de téléphone lié au compte {mobileOperator}
                        </label>
                        <input
                          type="tel"
                          required
                          value={mobilePhone}
                          onChange={(e) => setMobilePhone(e.target.value)}
                          placeholder="+237 ... ou +225 ..."
                          className="w-full bg-surface-container-high text-on-surface px-4 py-2.5 rounded-xl text-sm font-mono tracking-wider focus:outline-none focus:ring-2 focus:ring-secondary"
                        />
                      </div>

                      <div className="p-3 bg-secondary-container/40 rounded-xl text-xs text-on-secondary-container flex items-start gap-2">
                        <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5">
                          info
                        </span>
                        <span>
                          Une notification Push USSD ou SMS sera envoyée sur votre téléphone portable pour valider la transaction en toute sécurité.
                        </span>
                      </div>
                    </div>
                  )}

                  {/* SEPA */}
                  {selectedMethod === 'sepa' && (
                    <div className="bg-surface-container p-5 rounded-2xl border border-outline-variant/15 space-y-4">
                      <div>
                        <label className="block text-xs font-medium text-on-surface-variant mb-1">
                          IBAN Européen
                        </label>
                        <input
                          type="text"
                          required
                          value={sepaIban}
                          onChange={(e) => setSepaIban(e.target.value)}
                          placeholder="FR76 •••• •••• ••••"
                          className="w-full bg-surface-container-high text-on-surface px-4 py-2.5 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-secondary"
                        />
                      </div>
                      <p className="text-xs text-on-surface-variant">
                        Prélèvement direct sécurisé conforme aux normes de l'Espace Unique de Paiement en Euros (SEPA).
                      </p>
                    </div>
                  )}

                  {/* PayPal / Apple Pay */}
                  {(selectedMethod === 'paypal' || selectedMethod === 'apple_google_pay') && (
                    <div className="bg-surface-container p-5 rounded-2xl border border-outline-variant/15 text-center py-6">
                      <span className="material-symbols-outlined text-secondary text-[36px] mb-2">
                        account_balance_wallet
                      </span>
                      <p className="text-sm font-semibold text-on-surface">
                        Règlement express via {selectedMethod === 'paypal' ? 'PayPal' : 'Apple / Google Pay'}
                      </p>
                      <p className="text-xs text-on-surface-variant mt-1 max-w-sm mx-auto">
                        Vous serez redirigé vers l'interface sécurisée de votre fournisseur pour autoriser le montant de 2,50 € / mois.
                      </p>
                    </div>
                  )}
                </div>

                {/* Toggles */}
                <div className="pt-2 border-t border-outline-variant/15 space-y-3">
                  <label className="flex items-center gap-3 text-xs text-on-surface cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoRenew}
                      onChange={(e) => setAutoRenew(e.target.checked)}
                      className="accent-secondary w-4 h-4 rounded"
                    />
                    <span>
                      Renouvellement automatique mensuel (2,50 € / mois, résiliable à tout moment en 1 clic sans frais).
                    </span>
                  </label>

                  <label className="flex items-center gap-3 text-xs text-on-surface cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sendGmailReceipt}
                      onChange={(e) => setSendGmailReceipt(e.target.checked)}
                      className="accent-secondary w-4 h-4 rounded"
                    />
                    <span>
                      M'envoyer une confirmation officielle et facture détaillée sur mon compte Gmail ({billingEmail || 'adresse e-mail'}).
                    </span>
                  </label>
                </div>

                {/* Summary & Submit */}
                <div className="bg-surface-container p-6 rounded-2xl border border-outline-variant/20 flex flex-col sm:flex-row items-center justify-between gap-6">
                  <div>
                    <p className="text-xs text-on-surface-variant">
                      {isInTrial
                        ? 'Essai gratuit actif · Prélèvement à l’issue des 7 jours :'
                        : 'Montant de votre abonnement :'}
                    </p>
                    <div className="flex items-baseline gap-2">
                      <span className="font-display text-3xl font-extrabold text-on-surface tabular-nums">
                        2,50 €
                      </span>
                      <span className="text-xs text-on-surface-variant font-medium">/ mois TTC</span>
                    </div>
                    <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">lock</span>
                      <span>
                        {isInTrial
                          ? `7 jours d'essai gratuit offert (${vip.daysRemaining} jours restants)`
                          : 'Paiement sécurisé TLS 256 bits · Zéro frais cachés'}
                      </span>
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-secondary text-on-secondary font-display font-semibold text-sm hover:opacity-90 transition-all shadow-lg shadow-secondary/25 flex items-center justify-center gap-2.5 disabled:opacity-60"
                  >
                    {isProcessing ? (
                      <>
                        <span className="w-4 h-4 rounded-full border-2 border-on-secondary border-t-transparent animate-spin" />
                        <span>Validation en cours...</span>
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-[20px]">lock</span>
                        <span>
                          {isInTrial
                            ? 'Activer mon abonnement (2,50 € / mois)'
                            : 'Prolonger mon abonnement (2,50 €)'}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* TAB 2: INVOICES & TRANSACTION HISTORY */}
        {activeTab === 'history' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-on-surface">
                  Historique de vos factures et transactions
                </h2>
                <p className="text-sm text-on-surface-variant mt-1">
                  Téléchargez vos reçus certifiés au tarif unique de 2,50 € / mois ou renvoyez-les directement par e-mail via Gmail.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  transactions.forEach((tx) => handleDownloadInvoice(tx));
                }}
                className="px-4 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high border border-outline-variant/20 text-xs font-semibold text-on-surface transition-colors flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[16px]">download</span>
                <span>Télécharger tout ({transactions.length})</span>
              </button>
            </div>

            <div className="bg-surface-container-low rounded-3xl overflow-hidden border border-outline-variant/20 shadow-md">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-surface-container text-on-surface-variant text-xs border-b border-outline-variant/15">
                      <th className="py-3.5 px-4 font-semibold">Référence</th>
                      <th className="py-3.5 px-4 font-semibold">Date</th>
                      <th className="py-3.5 px-4 font-semibold">Prestation</th>
                      <th className="py-3.5 px-4 font-semibold">Mode de paiement</th>
                      <th className="py-3.5 px-4 font-semibold">Montant</th>
                      <th className="py-3.5 px-4 font-semibold">Statut</th>
                      <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/10 text-on-surface">
                    {transactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-surface-container/50 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-medium text-secondary">
                          {tx.reference}
                        </td>
                        <td className="py-3.5 px-4 tabular-nums text-on-surface-variant">
                          {tx.date}
                        </td>
                        <td className="py-3.5 px-4 font-medium">{tx.label}</td>
                        <td className="py-3.5 px-4">
                          <span className="inline-flex items-center gap-1.5 text-xs text-on-surface-variant">
                            <span className="material-symbols-outlined text-[16px] text-secondary">
                              {tx.methodIcon}
                            </span>
                            <span>{tx.method}</span>
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-bold tabular-nums">{tx.amount}</td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                              tx.status.startsWith('Actif')
                                ? 'bg-secondary-container text-on-secondary-container'
                                : 'bg-surface-container-high text-on-surface-variant'
                            }`}
                          >
                            {tx.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() => handleDownloadInvoice(tx)}
                            title="Télécharger la facture officielle"
                            className="p-1.5 rounded-lg hover:bg-surface-container text-secondary"
                          >
                            <span className="material-symbols-outlined text-[18px]">download</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => prepareGmailReceiptModal(tx)}
                            title="Envoyer un reçu officiel par Gmail"
                            className="p-1.5 rounded-lg hover:bg-surface-container text-secondary"
                          >
                            <span className="material-symbols-outlined text-[18px]">
                              forward_to_inbox
                            </span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: GMAIL HUB & SYNC */}
        {activeTab === 'gmail' && (
          <div className="space-y-6">
            <div className="bg-surface-container-low rounded-3xl p-6 sm:p-8 border border-outline-variant/20 shadow-md">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-secondary-container flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-on-secondary-container text-[24px]">
                      mark_email_read
                    </span>
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-bold text-on-surface">
                      Centre Gmail &amp; Reçus LOVEORA
                    </h2>
                    <p className="text-xs text-on-surface-variant">
                      Vos reçus d'abonnement (2,50 € / mois) et vos confirmations d'essai gratuit sont directement synchronisés.
                    </p>
                  </div>
                </div>

                {gmailAccessToken ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleRefreshGmail}
                      disabled={isLoadingGmail}
                      className="px-4 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-xs font-semibold text-on-surface transition-colors flex items-center gap-1.5"
                    >
                      <span
                        className={`material-symbols-outlined text-[16px] ${
                          isLoadingGmail ? 'animate-spin' : ''
                        }`}
                      >
                        refresh
                      </span>
                      <span>Actualiser</span>
                    </button>
                    <button
                      type="button"
                      onClick={disconnectGmail}
                      className="px-4 py-2 rounded-xl bg-surface-container text-xs font-semibold text-error hover:bg-error-container/20 transition-colors"
                    >
                      Déconnecter
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => void connectGmail()}
                    className="px-5 py-2.5 rounded-xl bg-secondary text-on-secondary text-xs font-semibold hover:opacity-90 transition-opacity flex items-center gap-2"
                  >
                    <span className="material-symbols-outlined text-[18px]">login</span>
                    <span>Autoriser mon compte Gmail</span>
                  </button>
                )}
              </div>

              {gmailAccessToken ? (
                <div>
                  <div className="mb-4 flex items-center justify-between text-xs text-on-surface-variant">
                    <span>Derniers e-mails reçus ou envoyés concernant LOVEORA sur Gmail :</span>
                    <span className="font-semibold">{gmailMessages.length} résultat(s)</span>
                  </div>

                  {isLoadingGmail ? (
                    <div className="py-12 flex flex-col items-center justify-center gap-2 text-xs text-on-surface-variant">
                      <span className="w-5 h-5 rounded-full border-2 border-secondary border-t-transparent animate-spin" />
                      <span>Recherche dans votre boîte Gmail...</span>
                    </div>
                  ) : gmailMessages.length > 0 ? (
                    <div className="divide-y divide-outline-variant/15 border border-outline-variant/15 rounded-2xl overflow-hidden bg-surface-container">
                      {gmailMessages.map((msg) => (
                        <div
                          key={msg.id}
                          className="p-4 hover:bg-surface-container-high/40 transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="font-semibold text-sm text-on-surface truncate">
                              {msg.subject}
                            </span>
                            <span className="text-xs text-on-surface-variant shrink-0 tabular-nums">
                              {msg.date}
                            </span>
                          </div>
                          <p className="text-xs text-on-surface-variant line-clamp-2">
                            {msg.snippet}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-8 rounded-2xl bg-surface-container text-center text-xs text-on-surface-variant">
                      <span className="material-symbols-outlined text-[32px] text-outline mb-1 block">
                        inbox
                      </span>
                      <p className="font-medium text-on-surface">Aucun e-mail LOVEORA trouvé</p>
                      <p className="mt-1">
                        Vos futurs reçus d’abonnement de 2,50 € envoyés via Gmail apparaîtront ici.
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-8 rounded-2xl bg-surface-container text-center space-y-3">
                  <span className="material-symbols-outlined text-[40px] text-secondary block">
                    mail
                  </span>
                  <p className="font-display font-semibold text-base text-on-surface">
                    Associez Gmail pour une traçabilité totale
                  </p>
                  <p className="text-xs text-on-surface-variant max-w-md mx-auto">
                    Grâce aux autorisations Google Workspace, LOVEORA peut expédier directement depuis votre adresse vos factures officielles certifiées sans passer par un serveur tiers.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* MANDATORY GMAIL SEND CONFIRMATION MODAL (Workspace Integration Guidelines) */}
      {gmailConfirmModal && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface-container-high text-on-surface rounded-3xl max-w-lg w-full border border-outline-variant/30 shadow-2xl p-6 sm:p-7 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-outline-variant/15">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-secondary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-on-secondary-container text-[20px]">
                    send
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-on-surface">
                    Confirmer l'envoi via Gmail
                  </h3>
                  <p className="text-[11px] text-on-surface-variant">
                    Reçu certifié LOVEORA expédié avec votre compte Gmail
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setGmailConfirmModal(null)}
                className="p-1 rounded-lg hover:bg-surface-container text-outline hover:text-on-surface"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="space-y-3 text-xs flex-1 overflow-y-auto pr-1">
              <div className="p-3 bg-surface-container rounded-xl space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Destinataire :</span>
                  <span className="font-semibold text-on-surface">{gmailConfirmModal.to}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Objet :</span>
                  <span className="font-semibold text-on-surface truncate max-w-[280px]">
                    {gmailConfirmModal.subject}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Référence :</span>
                  <span className="font-mono text-secondary">{gmailConfirmModal.tx.reference}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Montant TTC :</span>
                  <span className="font-bold text-on-surface">{gmailConfirmModal.tx.amount}</span>
                </div>
              </div>

              <div>
                <p className="font-semibold text-on-surface mb-1">Aperçu du contenu :</p>
                <div className="p-3 bg-surface-container rounded-xl text-[11px] text-on-surface-variant border border-outline-variant/10 leading-relaxed max-h-36 overflow-y-auto font-mono">
                  {`[LOVEORA OFFICIAL RECEIPT]\n\nBonjour,\nNous vous confirmons votre paiement de ${gmailConfirmModal.tx.amount} pour l'Abonnement Unique LOVEORA VIP.\nRéférence : ${gmailConfirmModal.tx.reference}\nStatut : Validé et Actif.\n\nTous vos avantages VIP sont immédiatement débloqués.`}
                </div>
              </div>

              <p className="text-[11px] text-on-surface-variant">
                En confirmant, l'e-mail sera envoyé immédiatement depuis votre boîte Gmail via l'API officielle Google.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 mt-6 pt-3 border-t border-outline-variant/15">
              <button
                type="button"
                disabled={isSendingGmail}
                onClick={() => setGmailConfirmModal(null)}
                className="px-4 py-2.5 rounded-xl bg-surface-container text-xs font-semibold text-on-surface hover:bg-surface-container-highest transition-colors"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={isSendingGmail}
                onClick={() => void executeSendGmail()}
                className="px-5 py-2.5 rounded-xl bg-secondary text-on-secondary text-xs font-semibold hover:opacity-90 transition-opacity flex items-center gap-2 shadow"
              >
                {isSendingGmail ? (
                  <>
                    <span className="w-3.5 h-3.5 rounded-full border-2 border-on-secondary border-t-transparent animate-spin" />
                    <span>Envoi en cours...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[16px]">send</span>
                    <span>Confirmer et envoyer via Gmail</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PAYMENT SUCCESS DIALOG */}
      {lastSuccessTx && !gmailConfirmModal && (
        <div className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface-container-high text-on-surface rounded-3xl max-w-md w-full border border-outline-variant/30 shadow-2xl p-6 sm:p-7 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center mx-auto mb-4">
              <span className="material-symbols-outlined text-[36px]">check_circle</span>
            </div>

            <h3 className="font-display text-2xl font-bold text-on-surface">
              Abonnement validé avec succès !
            </h3>
            <p className="text-xs text-on-surface-variant mt-1.5">
              Votre formule <strong>Abonnement Unique LOVEORA VIP</strong> est désormais active à 2,50 € / mois.
            </p>

            <div className="p-4 rounded-2xl bg-surface-container my-5 text-left text-xs space-y-1.5 border border-outline-variant/15">
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Référence :</span>
                <span className="font-mono font-bold text-secondary">
                  {lastSuccessTx.reference}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Date :</span>
                <span>{lastSuccessTx.date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Montant TTC :</span>
                <span className="font-bold">{lastSuccessTx.amount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Règlement :</span>
                <span>{lastSuccessTx.method}</span>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => handleDownloadInvoice(lastSuccessTx)}
                className="w-full py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-highest text-xs font-semibold text-on-surface border border-outline-variant/20 flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-[16px]">download</span>
                <span>Télécharger la facture officielle</span>
              </button>

              <button
                type="button"
                onClick={() => prepareGmailReceiptModal(lastSuccessTx)}
                className="w-full py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-highest text-xs font-semibold text-secondary border border-secondary/20 flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-[16px]">mail</span>
                <span>M'envoyer le reçu via Gmail</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setLastSuccessTx(null);
                  setActivePage('feed');
                }}
                className="w-full mt-1 py-3 rounded-xl bg-secondary text-on-secondary font-semibold text-xs hover:opacity-90 shadow"
              >
                Profiter de mes avantages VIP
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
