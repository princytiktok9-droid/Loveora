import React, { useEffect, useState } from 'react';
import { useLoveora } from '../../context/LoveoraContext';
import {
  COUNTRY_BY_CODE,
  getCountryByCode,
  REGIONAL_PAYMENT_METHODS,
  resolveCountryCodeFromScope,
} from '../../data/countries';
import { PaymentMethodId, PaymentRegionPreset, Transaction } from '../../types/loveora';
import { CountryPicker } from '../CountryPicker';

const REGION_LABELS: Record<PaymentRegionPreset, string> = {
  west_central_africa: 'Afrique de l’Ouest & Centrale',
  east_south_africa: 'Afrique de l’Est & Australe',
  north_africa: 'Afrique du Nord',
  europe: 'Europe & Diaspora',
};

const FAQ_ITEMS = [
  {
    q: 'Puis-je annuler mon abonnement VIP à tout moment ?',
    a: "Oui, l'abonnement est sans engagement. Vous pouvez désactiver le renouvellement automatique depuis vos paramètres de profil en un seul clic.",
  },
  {
    q: 'Comment fonctionne la facturation internationale ?',
    a: "Les tarifs restent unifiés en euros (2,50 € / mois TTC avec 7 jours d'essai gratuit offert) et Loveora adapte automatiquement les moyens de paiement selon votre pays en Afrique ou en Europe (Mobile Money, Wave, Orange Money, M-Pesa, CMI, SEPA, Carte Bancaire, PayPal).",
  },
  {
    q: 'Mes données bancaires sont-elles sécurisées ?',
    a: 'Absolument. Nous utilisons des protocoles de chiffrement TLS de pointe et ne stockons jamais vos informations bancaires complètes sur nos serveurs.',
  },
];

export const VipPage: React.FC = () => {
  const {
    vip,
    transactions,
    selectedCountry,
    currentUser,
    subscribeVip,
    toggleAutoRenew,
    pushToast,
    setActivePage,
  } = useLoveora();

  const resolveCountryFromScope = (scope: string): string => {
    return resolveCountryCodeFromScope(scope, currentUser.countryCode || 'FR');
  };

  const [billingCountry, setBillingCountry] = useState<string>(() =>
    resolveCountryFromScope(selectedCountry)
  );
  const activeCountryInfo = getCountryByCode(billingCountry) ?? COUNTRY_BY_CODE.FR;
  const activePreset: PaymentRegionPreset = activeCountryInfo.paymentPreset;
  const regionalMethods = REGIONAL_PAYMENT_METHODS[activePreset];

  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodId>(regionalMethods[0].id);
  const [paymentDetail, setPaymentDetail] = useState(regionalMethods[0].defaultDetail);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [invoiceModalTx, setInvoiceModalTx] = useState<Transaction | null>(null);

  useEffect(() => {
    if (selectedCountry !== 'ALL') {
      setBillingCountry(resolveCountryFromScope(selectedCountry));
    }
  }, [selectedCountry]);

  useEffect(() => {
    const methods = REGIONAL_PAYMENT_METHODS[activePreset];
    if (!methods.some((m) => m.id === selectedMethod)) {
      setSelectedMethod(methods[0].id);
      setPaymentDetail(methods[0].defaultDetail);
    } else {
      const matched = methods.find((m) => m.id === selectedMethod);
      if (matched) setPaymentDetail(matched.defaultDetail);
    }
  }, [activePreset]);

  const handleMethodSelect = (id: PaymentMethodId) => {
    setSelectedMethod(id);
    const found = regionalMethods.find((m) => m.id === id);
    if (found) setPaymentDetail(found.defaultDetail);
  };

  const handleDownloadInvoice = (tx: Transaction) => {
    const content = [
      'LOVEORA — FACTURE OFFICIELLE',
      `Référence : ${tx.reference}`,
      `Date : ${tx.date}`,
      `Prestation : ${tx.label}`,
      `Moyen de paiement : ${tx.method}`,
      `Montant TTC : ${tx.amount}`,
      `Statut : ${tx.status}`,
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Facture_${tx.reference.replace('#', '')}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    pushToast(`Facture ${tx.reference} téléchargée.`, 'success');
  };

  const progressWidth = vip.status === 'vip' ? '100%' : '60%';

  return (
    <div className="flex flex-col w-full">
      {/* Hero Section */}
      <section className="relative w-full overflow-hidden bg-surface-container-lowest py-14 sm:py-20 px-4 sm:px-10">
        <div className="max-w-5xl mx-auto flex flex-col items-center text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-surface-container px-4 py-1.5 rounded-full mb-4 text-tertiary">
            <span className="material-symbols-outlined text-[18px]">workspace_premium</span>
            <span className="text-xs font-display font-semibold">Expérience Loveora VIP</span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-on-surface mb-4 max-w-3xl text-balance">
            Connectez-vous à l'international{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-secondary to-tertiary">
              sans limites.
            </span>
          </h1>
          <p className="text-base text-on-surface-variant max-w-2xl mb-10">
            Débloquez tout le potentiel de Loveora avec des fonctionnalités exclusives conçues pour multiplier vos connexions entre l'Europe, l'Afrique et l'Amérique du Nord.
          </p>

          {/* Active Subscription Card */}
          <div className="w-full max-w-xl bg-surface-container-high rounded-3xl p-6 shadow-xl text-left relative overflow-hidden border border-outline-variant/20">
            <div className="flex items-center justify-between mb-4 gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-tertiary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-tertiary">verified</span>
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-on-surface">
                    {vip.status === 'vip' ? 'Abonnement VIP Illimité Actif' : 'Essai Gratuit Actif'}
                  </h3>
                  <p className="text-xs text-on-surface-variant tabular-nums">
                    {vip.status === 'vip'
                      ? `${vip.daysRemaining} jours restants · ${vip.boostTokens} Boost(s) disponible(s)`
                      : `${vip.daysRemaining} jours restants sur 7`}
                  </p>
                </div>
              </div>
              <span className="px-3 py-1 bg-secondary text-on-secondary rounded-full font-display font-semibold text-xs shrink-0">
                {vip.status === 'vip' ? 'VIP Actif' : 'VIP Trial'}
              </span>
            </div>

            <div className="w-full bg-surface-container rounded-full h-3 mb-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-secondary to-tertiary h-full rounded-full transition-all duration-500"
                style={{ width: progressWidth }}
              />
            </div>
            <div className="flex justify-between text-xs text-on-surface-variant tabular-nums">
              <span>Débuté le {vip.startedAt}</span>
              <span>Renouvellement : {vip.renewsAt}</span>
            </div>
          </div>
        </div>
      </section>

      {/* VIP Benefits Grid */}
      <section className="py-12 px-4 sm:px-10 max-w-7xl mx-auto w-full">
        <div className="text-center mb-10">
          <span className="text-xs text-primary font-semibold tracking-wide mb-1 block">
            Privilèges exclusifs
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-on-surface">
            Tout ce dont vous avez besoin pour séduire
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-surface-container rounded-2xl p-6 flex flex-col justify-between hover:bg-surface-container-high transition-colors border border-outline-variant/10">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-secondary-container flex items-center justify-center mb-4">
                <span className="material-symbols-outlined text-on-secondary-container">
                  translate
                </span>
              </div>
              <h3 className="font-display text-lg font-semibold text-on-surface mb-1.5">
                Messagerie &amp; Traduction
              </h3>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                Discutez en illimité avec des profils du monde entier grâce à la traduction instantanée intégrée.
              </p>
            </div>
            <div className="mt-6 flex items-center gap-1.5 text-secondary text-xs font-semibold">
              <span className="material-symbols-outlined text-[16px]">check_circle</span>
              <span>Illimité</span>
            </div>
          </div>

          <div className="bg-surface-container rounded-2xl p-6 flex flex-col justify-between hover:bg-surface-container-high transition-colors border border-outline-variant/10">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-tertiary-container flex items-center justify-center mb-4">
                <span className="material-symbols-outlined text-tertiary">favorite</span>
              </div>
              <h3 className="font-display text-lg font-semibold text-on-surface mb-1.5">
                Qui vous a aimé
              </h3>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                Découvrez instantanément tous les utilisateurs qui ont cliqué sur j'aime pour votre profil.
              </p>
            </div>
            <div className="mt-6 flex items-center gap-1.5 text-tertiary text-xs font-semibold">
              <span className="material-symbols-outlined text-[16px]">check_circle</span>
              <span>Visibilité totale</span>
            </div>
          </div>

          <div className="bg-surface-container rounded-2xl p-6 flex flex-col justify-between hover:bg-surface-container-high transition-colors border border-outline-variant/10">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-primary-container flex items-center justify-center mb-4">
                <span className="material-symbols-outlined text-primary">explore</span>
              </div>
              <h3 className="font-display text-lg font-semibold text-on-surface mb-1.5">
                Filtres Avancés
              </h3>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                Affinez vos recherches sur les 54 pays d'Afrique et les 44 pays d'Europe, par langues et centres d'intérêt.
              </p>
            </div>
            <div className="mt-6 flex items-center gap-1.5 text-primary text-xs font-semibold">
              <span className="material-symbols-outlined text-[16px]">check_circle</span>
              <span>Filtres géographiques</span>
            </div>
          </div>

          <div className="bg-surface-container rounded-2xl p-6 flex flex-col justify-between hover:bg-surface-container-high transition-colors border border-outline-variant/10">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-secondary-container flex items-center justify-center mb-4">
                <span className="material-symbols-outlined text-on-secondary-container">
                  workspace_premium
                </span>
              </div>
              <h3 className="font-display text-lg font-semibold text-on-surface mb-1.5">
                Badge VIP Officiel
              </h3>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                Affichez fièrement votre statut VIP sur votre profil pour inspirer confiance et sérieux.
              </p>
            </div>
            <div className="mt-6 flex items-center gap-1.5 text-secondary text-xs font-semibold">
              <span className="material-symbols-outlined text-[16px]">check_circle</span>
              <span>Badge certifié</span>
            </div>
          </div>

          <div className="bg-surface-container rounded-2xl p-6 flex flex-col justify-between hover:bg-surface-container-high transition-colors md:col-span-2 border border-outline-variant/10">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-tertiary-container flex items-center justify-center mb-4">
                <span className="material-symbols-outlined text-tertiary">bolt</span>
              </div>
              <h3 className="font-display text-lg font-semibold text-on-surface mb-1.5">
                Mode Boost &amp; Visibilité Maximale
              </h3>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                Propulsez votre profil en tête de liste dans votre région géographique pendant les heures de forte affluence. Multipliez vos matchs par 5.
              </p>
            </div>
            <div className="mt-6 flex items-center gap-1.5 text-tertiary text-xs font-semibold">
              <span className="material-symbols-outlined text-[16px]">check_circle</span>
              <span>2 Boosts inclus chaque mois</span>
            </div>
          </div>
        </div>
      </section>

      {/* Subscription & Payment Section */}
      <section className="py-10 px-4 sm:px-10 max-w-4xl mx-auto w-full">
        <div className="bg-surface-container-low rounded-3xl p-6 sm:p-10 shadow-2xl border border-outline-variant/20">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div>
              <span className="text-xs text-secondary font-semibold mb-1 block">
                Offre Standard VIP
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-on-surface">
                31 Jours d'accès illimité
              </h2>
              <p className="text-sm text-on-surface-variant mt-1">
                Sans engagement, renouvellement automatique annulable à tout moment.
              </p>
            </div>
            <div className="text-left md:text-right">
              <span className="font-display text-4xl text-on-surface font-bold tabular-nums">
                2,50 €
              </span>
              <span className="text-xs text-on-surface-variant block">/ mois TTC</span>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 block font-semibold">
                7 jours d'essai gratuit inclus
              </span>
            </div>
          </div>

          {/* Billing Country & Regional Payment Method Selector */}
          <div className="mb-6 flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface-container p-4 rounded-2xl border border-outline-variant/15">
              <div>
                <p className="text-xs font-semibold text-on-surface">
                  Pays de facturation ({REGION_LABELS[activePreset]})
                </p>
                <p className="text-[11px] text-on-surface-variant mt-0.5">
                  Les moyens de paiement s’adaptent automatiquement · Tarif unique en Euro (€)
                </p>
              </div>
              <div className="w-full sm:w-64">
                <CountryPicker
                  value={billingCountry}
                  onChange={setBillingCountry}
                  allowScopePresets={false}
                  fullWidth
                  ariaLabel="Pays de facturation"
                />
              </div>
            </div>

            <div>
              <label className="block font-display text-sm font-semibold text-on-surface mb-3">
                Choisissez votre mode de paiement sécurisé — {activeCountryInfo.flag} {activeCountryInfo.nameFr}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {regionalMethods.map((m) => {
                  const active = selectedMethod === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleMethodSelect(m.id)}
                      className={`rounded-2xl p-4 flex flex-col items-center justify-center gap-2 transition-all border ${
                        active
                          ? 'bg-secondary-container text-on-secondary-container border-secondary/50 shadow-md'
                          : 'bg-surface-container text-on-surface-variant border-transparent hover:bg-surface-container-high hover:text-on-surface'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[26px]">{m.icon}</span>
                      <span className="text-xs font-display font-semibold text-center">
                        {m.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Payment Reference Field */}
          <div className="mb-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-surface-container p-4 rounded-2xl">
            <div className="flex-1">
              <label className="text-xs text-on-surface-variant block mb-1">
                Détail du compte de paiement ({regionalMethods.find((m) => m.id === selectedMethod)?.hint})
              </label>
              <input
                type="text"
                value={paymentDetail}
                onChange={(e) => setPaymentDetail(e.target.value)}
                className="w-full bg-surface-container-high text-on-surface px-3.5 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-on-surface-variant cursor-pointer pt-2 sm:pt-5">
              <input
                type="checkbox"
                checked={vip.autoRenew}
                onChange={toggleAutoRenew}
                className="accent-secondary w-4 h-4"
              />
              <span>Renouvellement auto</span>
            </label>
          </div>

          {/* Call to Action */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-1.5 text-xs text-on-surface-variant">
              <span className="material-symbols-outlined text-[16px] text-tertiary">lock</span>
              <span>Paiement 100% sécurisé et chiffré TLS</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setActivePage('payment')}
                className="w-full sm:w-auto px-6 py-3.5 bg-surface-container hover:bg-surface-container-high border border-outline-variant/30 text-on-surface rounded-full font-display font-semibold text-sm transition-colors flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px] text-secondary">
                  payments
                </span>
                <span>Page de Paiement &amp; Reçus Gmail</span>
              </button>
              <button
                type="button"
                onClick={() => subscribeVip(selectedMethod, paymentDetail)}
                className="w-full sm:w-auto px-8 py-3.5 bg-secondary text-on-secondary rounded-full font-display font-semibold text-sm hover:opacity-90 transition-opacity shadow-lg shadow-secondary/20"
              >
                {vip.status === 'vip'
                  ? 'Prolonger VIP +31 jours (2,50 €)'
                  : 'Souscrire pour 2,50 € / mois (après 7j gratuits)'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Transaction History */}
      <section className="py-10 px-4 sm:px-10 max-w-5xl mx-auto w-full">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display text-xl font-semibold text-on-surface">
            Historique des transactions
          </h2>
          <button
            type="button"
            onClick={() => {
              transactions.forEach((tx) => handleDownloadInvoice(tx));
            }}
            className="text-xs text-secondary hover:underline font-medium"
          >
            Télécharger toutes les factures
          </button>
        </div>
        <div className="bg-surface-container rounded-2xl overflow-hidden border border-outline-variant/10">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-high text-on-surface-variant text-xs">
                  <th className="py-3.5 px-4 font-medium">Référence</th>
                  <th className="py-3.5 px-4 font-medium">Date</th>
                  <th className="py-3.5 px-4 font-medium">Moyen de paiement</th>
                  <th className="py-3.5 px-4 font-medium">Montant</th>
                  <th className="py-3.5 px-4 font-medium">Statut</th>
                  <th className="py-3.5 px-4 font-medium text-right">Facture</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container-high text-sm text-on-surface">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-surface-container-high/50 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-xs text-on-surface-variant tabular-nums">
                      {tx.reference}
                    </td>
                    <td className="py-3.5 px-4 tabular-nums">{tx.date}</td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[16px] text-secondary">
                          {tx.methodIcon}
                        </span>
                        <span>{tx.method}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold tabular-nums">{tx.amount}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs ${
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
                        onClick={() => setInvoiceModalTx(tx)}
                        className="text-secondary hover:underline text-xs font-medium"
                      >
                        Aperçu
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadInvoice(tx)}
                        className="text-tertiary hover:underline text-xs font-medium"
                      >
                        PDF
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-10 px-4 sm:px-10 max-w-4xl mx-auto w-full mb-10">
        <div className="text-center mb-8">
          <span className="text-xs text-primary font-semibold mb-1 block">
            Questions Fréquentes
          </span>
          <h2 className="font-display text-2xl font-bold text-on-surface">
            Tout ce que vous devez savoir
          </h2>
        </div>
        <div className="space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={item.q}
                className="bg-surface-container rounded-2xl border border-outline-variant/10 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4"
                >
                  <span className="font-display font-semibold text-on-surface text-base">
                    {item.q}
                  </span>
                  <span className="material-symbols-outlined text-secondary shrink-0">
                    {isOpen ? 'expand_less' : 'expand_more'}
                  </span>
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-sm text-on-surface-variant leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Invoice Preview Modal */}
      {invoiceModalTx && (
        <div
          className="fixed inset-0 z-[80] bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setInvoiceModalTx(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-surface-container-high p-6 shadow-2xl border border-outline-variant/20 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between border-b border-outline-variant/15 pb-3">
              <div>
                <p className="text-xs text-secondary font-semibold">LOVEORA SAS</p>
                <h3 className="font-display text-lg font-bold text-on-surface">
                  Facture {invoiceModalTx.reference}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInvoiceModalTx(null)}
                className="text-outline hover:text-on-surface"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Date</span>
                <span className="text-on-surface tabular-nums">{invoiceModalTx.date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Formule</span>
                <span className="text-on-surface">{invoiceModalTx.label}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Paiement</span>
                <span className="text-on-surface">{invoiceModalTx.method}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-outline-variant/15 font-semibold">
                <span>Total TTC</span>
                <span className="text-secondary tabular-nums">{invoiceModalTx.amount}</span>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleDownloadInvoice(invoiceModalTx)}
                className="px-4 py-2 bg-secondary text-on-secondary rounded-xl text-sm font-semibold"
              >
                Télécharger
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
