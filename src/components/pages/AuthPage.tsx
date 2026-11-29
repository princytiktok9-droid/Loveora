/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { SignupOnboardingInput, useLoveora } from '../../context/LoveoraContext';
import { getCountryByCode, TARGET_CITIES } from '../../data/countries';
import { CountryPicker } from '../CountryPicker';

type AuthTab = 'login' | 'register';

const GoogleMark: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
    <path
      fill="#EA4335"
      d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.4 9 5 12 5z"
    />
    <path
      fill="#4285F4"
      d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.6h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.9z"
    />
    <path
      fill="#FBBC05"
      d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.8s.2-2.1.4-2.8L1.9 6.3C.7 8.7 0 10.3 0 12s.7 3.3 1.9 5.7l3.7-2.9z"
    />
    <path
      fill="#12233c"
      d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2-6.4-4.8L1.9 16.4C3.7 20.1 7.5 23 12 23z"
      fillOpacity="0"
    />
  </svg>
);

const AppleMark: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current shrink-0" aria-hidden="true">
    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.47c.62-.75 1.04-1.8 1.01-2.85-.92.04-2.02.62-2.66 1.37-.56.65-1.06 1.71-1.02 2.73 1.03.08 2.05-.5 2.67-1.25z" />
  </svg>
);

const GOALS = ['Relation sérieuse', 'Échange culturel', 'Amitié & Réseau'] as const;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const AuthPage: React.FC = () => {
  const {
    theme,
    toggleTheme,
    authBusy,
    authError,
    clearAuthError,
    signInWithGoogle,
    signUpWithEmail,
    signInWithEmail,
    resetPasswordWithEmail,
  } = useLoveora();

  const [tab, setTab] = useState<AuthTab>('login');

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPwd, setShowLoginPwd] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  // Register form state
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerConfirmPassword, setRegisterConfirmPassword] = useState('');
  const [showRegisterPwd, setShowRegisterPwd] = useState(false);
  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState('26');
  const [countryCode, setCountryCode] = useState('FR');
  const [city, setCity] = useState('Paris');
  const [goal, setGoal] = useState<string>(GOALS[0]);
  const [bio, setBio] = useState('');

  const [formError, setFormError] = useState<string | null>(null);

  const switchTab = (next: AuthTab) => {
    setTab(next);
    setFormError(null);
    setResetSent(false);
    clearAuthError();
  };

  const handleSelectTargetCity = (targetCity: string, code: string) => {
    setCity(targetCity);
    setCountryCode(code);
  };

  const handleCountryChange = (code: string) => {
    setCountryCode(code);
    const info = getCountryByCode(code);
    if (info && info.cities.length > 0) {
      setCity(info.cities[0]);
    }
  };

  const buildOnboardingPayload = (requireName: boolean): SignupOnboardingInput | null => {
    const parsedAge = Number(age);
    if (!Number.isFinite(parsedAge) || parsedAge < 18 || parsedAge > 110) {
      setFormError('Vous devez avoir au moins 18 ans pour rejoindre Loveora.');
      return null;
    }

    const trimmedName = fullName.trim();
    if (requireName && trimmedName.length < 2) {
      setFormError('Veuillez saisir votre nom ou pseudo (au moins 2 caractères).');
      return null;
    }
    if (!requireName && trimmedName.length > 0 && trimmedName.length < 2) {
      setFormError('Veuillez saisir un nom complet d’au moins 2 caractères.');
      return null;
    }

    return {
      name: trimmedName || undefined,
      age: Math.round(parsedAge),
      city: city.trim() || getCountryByCode(countryCode)?.cities[0] || 'Paris',
      countryCode,
      relationshipGoal: goal,
      bio: bio.trim() || undefined,
    };
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setResetSent(false);
    clearAuthError();

    const cleanEmail = loginEmail.trim();
    if (!EMAIL_REGEX.test(cleanEmail)) {
      setFormError('Veuillez saisir une adresse e-mail valide.');
      return;
    }
    if (loginPassword.length < 6) {
      setFormError('Veuillez saisir votre mot de passe (au moins 6 caractères).');
      return;
    }

    void signInWithEmail(cleanEmail, loginPassword);
  };

  const handleForgotPassword = async () => {
    setFormError(null);
    setResetSent(false);
    clearAuthError();

    const cleanEmail = loginEmail.trim();
    if (!EMAIL_REGEX.test(cleanEmail)) {
      setFormError('Saisissez d’abord votre adresse e-mail ci-dessus pour réinitialiser votre mot de passe.');
      return;
    }

    const ok = await resetPasswordWithEmail(cleanEmail);
    if (ok) {
      setResetSent(true);
    }
  };

  const handleEmailRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    clearAuthError();

    const cleanEmail = registerEmail.trim();
    if (!EMAIL_REGEX.test(cleanEmail)) {
      setFormError('Veuillez saisir une adresse e-mail valide.');
      return;
    }
    if (registerPassword.length < 8) {
      setFormError('Pour votre sécurité, choisissez un mot de passe d’au moins 8 caractères.');
      return;
    }
    if (registerPassword !== registerConfirmPassword) {
      setFormError('Les deux mots de passe ne correspondent pas.');
      return;
    }

    const onboarding = buildOnboardingPayload(true);
    if (!onboarding) return;

    void signUpWithEmail(cleanEmail, registerPassword, onboarding);
  };

  const handleGoogleRegister = () => {
    setFormError(null);
    clearAuthError();
    const onboarding = buildOnboardingPayload(false);
    if (!onboarding) return;
    void signInWithGoogle(onboarding);
  };

  const activeError = formError || authError;

  return (
    <div className="bg-background font-body-md text-body-md text-on-surface min-h-screen flex flex-col justify-between selection:bg-secondary-container selection:text-on-secondary-container">
      {/* Header matching the design */}
      <header className="fixed top-0 left-0 w-full z-50 bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
        <div className="h-20 w-full px-6 md:px-12 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center shadow-[0_0_24px_rgba(139,92,246,0.25)]">
              <span className="material-symbols-outlined text-secondary text-[22px]">favorite</span>
            </div>
            <span className="font-headline-sm text-headline-sm font-semibold tracking-tight text-on-surface">
              Loveora
            </span>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Passer au thème clair' : 'Passer au thème sombre'}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container-low text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px] text-secondary">
                {theme === 'dark' ? 'light_mode' : 'dark_mode'}
              </span>
              <span className="font-label-md text-label-md uppercase tracking-wider hidden sm:inline">
                {theme === 'dark' ? 'Clair' : 'Sombre'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="w-full pt-20 flex-1 flex flex-col bg-background relative overflow-hidden">
        <div className="flex flex-col w-full relative">
          {/* Ambient Atmospheric Glows */}
          <div className="absolute -top-32 left-1/4 w-96 h-96 bg-secondary-container/20 rounded-full blur-[128px] pointer-events-none -z-10" />
          <div className="absolute top-1/2 -right-24 w-[30rem] h-[30rem] bg-tertiary-container/25 rounded-full blur-[140px] pointer-events-none -z-10" />
          <div className="absolute -bottom-24 left-1/3 w-80 h-80 bg-secondary/10 rounded-full blur-[100px] pointer-events-none -z-10" />

          {/* Main Grid Canvas */}
          <div className="w-full max-w-7xl mx-auto px-6 md:px-12 py-10 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* LEFT COLUMN: Brand Storytelling & Social Proof */}
              <div className="lg:col-span-6 flex flex-col justify-center space-y-8">
                {/* Premium Pill Tag */}
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-surface-container-high/70 backdrop-blur-md w-fit shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-secondary animate-ping" />
                  <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary-fixed">
                    7 Jours d'Essai Gratuit Offerts
                  </span>
                  <span
                    className="material-symbols-outlined text-[14px] text-tertiary"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    verified
                  </span>
                </div>

                {/* Headline & Narrative */}
                <div className="space-y-4">
                  <h1 className="font-display-lg text-display-lg font-bold text-on-surface tracking-tight leading-[1.08]">
                    Connectez-vous à <br className="hidden sm:inline" />
                    <span className="bg-gradient-to-r from-secondary-fixed via-secondary to-tertiary bg-clip-text text-transparent">
                      l'amour sans
                    </span>{' '}
                    <br />
                    frontières.
                  </h1>
                  <p className="font-body-lg text-body-lg text-on-surface-variant max-w-lg leading-relaxed">
                    Plongez dans un écosystème d'exception réunissant célibataires cosmopolites, esthètes et créateurs à Paris, Douala, Abidjan, Dakar, Montréal et dans 99 pays. Abonnement unique à 2,50 € / mois.
                  </p>
                </div>

                {/* Hero Feature Card Mosaic with Overlap */}
                <div className="relative w-full pt-4">
                  {/* Main Media Showcase Card */}
                  <div className="relative rounded-lg overflow-hidden bg-surface-container-low shadow-xl p-4">
                    <div
                      className="w-full h-64 sm:h-72 rounded-DEFAULT bg-cover bg-center relative overflow-hidden"
                      style={{
                        backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuCL0IPLlkzMsW7QkmHeov1ZqL7KTV1iqMJGcrpDczGj2Z4dza4ls6sZZDreuSgPn3xzBtpLpjQc94g2BOk5xhLD3dwzhlZhm9facjMYOUOyJ3qsh68lhGOfx2HkyMCb-rZJzF3LCUS4iT9Fru9mKP6zRCjTsLMTduz5Q4Sa7dZMKMjKfMJ-fr7OXQXNQcVcV4zXXWV8wgPAzUVmJ1-iJ_-1Yhgo8fY59npT8HMykcze')`,
                      }}
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest/30 to-transparent" />
                      {/* Floating Live Badge on Image */}
                      <div className="absolute top-4 left-4 px-4 py-1.5 rounded-full bg-surface-container-lowest/80 backdrop-blur-lg flex items-center gap-2 text-on-surface">
                        <span
                          className="material-symbols-outlined text-[16px] text-secondary"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          auto_awesome
                        </span>
                        <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
                          Matchs Instantanés
                        </span>
                      </div>
                      {/* Bottom Content Overlay */}
                      <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                              Éléonore &amp; Marc
                            </span>
                            <span
                              className="material-symbols-outlined text-secondary text-[20px]"
                              style={{ fontVariationSettings: "'FILL' 1" }}
                            >
                              verified
                            </span>
                          </div>
                          <p className="font-body-sm text-body-sm text-on-surface-variant">
                            Fiancés après s'être rencontrés à Milan &amp; Paris
                          </p>
                        </div>
                        <div className="flex items-center gap-1 bg-surface-container-high/90 px-3 py-1 rounded-full text-tertiary">
                          <span
                            className="material-symbols-outlined text-[16px]"
                            style={{ fontVariationSettings: "'FILL' 1" }}
                          >
                            favorite
                          </span>
                          <span className="font-label-md text-label-md font-semibold">99.4%</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Overlapping Social Counter Pill */}
                  <div className="sm:absolute -bottom-8 -right-4 mt-4 sm:mt-0 bg-surface-container-high/90 backdrop-blur-xl p-4 rounded-DEFAULT shadow-xl flex items-center gap-4 z-10 max-w-sm">
                    <div className="flex -space-x-3 shrink-0">
                      <div className="w-10 h-10 rounded-full overflow-hidden shadow-md">
                        <img
                          className="w-full h-full object-cover"
                          src="https://lh3.googleusercontent.com/aida-public/AB6AXuBLwdwCpW4UWQRjK4dqaVUyfeOTY4xvzNpcjhn2OecUwcy7kU24xfJVAToiS3OBUaIfN38hZ5kfnhmYWtKXArDrb-Cvy1szl3Prh8YfFK3scE1AAY1wBhKpA_ByIEtPCNH8MoEG48tFOiAYPcoEX72Gz8uTfqo9Qp_Y8p51Jn2YPOsdRiE-gKKi_zmOeM7LOfLEV2GxHT6hGRCNAvoGpo7af8aBME5Rw8r1XObwti4A"
                          alt="Membre"
                        />
                      </div>
                      <div className="w-10 h-10 rounded-full overflow-hidden shadow-md">
                        <img
                          className="w-full h-full object-cover"
                          src="https://lh3.googleusercontent.com/aida-public/AB6AXuCw6KPNCFOKwa9wNKYQkMRM2P82ps0aWJM8dE21SAb3Vo-_R6YbTBRFBE8xnJfFH-awvCqU3TvDE5LJoWk5KMCtj5hE0r5YjmZcNYR0TG4LneUg0TAS7K6XtuOhQdFcwWU0-NsROZG8o4UYJ392LYbW_OZYDcyyxuYHdixTLHTHT_ySPlyjcbiWw7icfQW2A-cTfazF4tnwwVplC21FVlR1tNKkNIFjLgBWt--VfW1I"
                          alt="Membre"
                        />
                      </div>
                      <div className="w-10 h-10 rounded-full overflow-hidden shadow-md">
                        <img
                          className="w-full h-full object-cover"
                          src="https://lh3.googleusercontent.com/aida-public/AB6AXuB7gkS2PnBHrXmQjZiKnEO18QkxkCK5NAndV0iN-8AFefmYjGCUWG1NZfRUugvXQYOOLTYySjfFj6RqQ_LhBALB9nmRlVf9Aq9yTJ4fN9hMsYVsfvRf6esNlkfkf88Y_OwKw1oKJSjmWa_45d5euOHDir0y-SAVCE8QBupIdwloo-y2Rg51-Qe0o3fJYG8Y6frJCdbxVLb0-BJHO5hY2KF4OpSuMt2KNThRwmwuW7dw"
                          alt="Membre"
                        />
                      </div>
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="font-headline-sm text-headline-sm font-bold text-on-surface">
                          +125 000
                        </span>
                        <span className="w-2 h-2 rounded-full bg-emerald-400" />
                      </div>
                      <p className="font-label-sm text-label-sm text-on-surface-variant truncate">
                        Membres vérifiés dans 99 pays
                      </p>
                    </div>
                  </div>
                </div>

                {/* Trust Badges List */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-6">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[18px] text-secondary">
                        verified_user
                      </span>
                    </div>
                    <span className="font-label-md text-label-md text-on-surface-variant">
                      Profils 100% Vérifiés
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[18px] text-tertiary">lock</span>
                    </div>
                    <span className="font-label-md text-label-md text-on-surface-variant">
                      Chiffrement AES 256
                    </span>
                  </div>
                  <div className="flex items-center gap-2 col-span-2 sm:col-span-1">
                    <div className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[18px] text-secondary">
                        shield
                      </span>
                    </div>
                    <span className="font-label-md text-label-md text-on-surface-variant">
                      Discrétion Absolue
                    </span>
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: Authentication Card (Connexion & Inscription Tabs) */}
              <div className="lg:col-span-6 flex justify-center w-full">
                <div className="w-full max-w-md bg-surface-container/85 backdrop-blur-2xl p-6 sm:p-8 rounded-lg shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-secondary-container via-secondary to-tertiary" />

                  {/* Segmented Tabs (Connexion / Inscription) */}
                  <div
                    className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-surface-container mb-6"
                    role="tablist"
                    aria-label="Connexion ou Inscription"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={tab === 'login'}
                      onClick={() => switchTab('login')}
                      className={`py-2.5 px-4 rounded-xl text-sm font-semibold transition-all ${
                        tab === 'login'
                          ? 'bg-secondary text-on-secondary shadow-sm'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      Connexion
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={tab === 'register'}
                      onClick={() => switchTab('register')}
                      className={`py-2.5 px-4 rounded-xl text-sm font-semibold transition-all ${
                        tab === 'register'
                          ? 'bg-secondary text-on-secondary shadow-sm'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      Inscription (7j offerts)
                    </button>
                  </div>

                  {/* Error Alert */}
                  {activeError && (
                    <div
                      role="alert"
                      className="mb-5 p-3.5 rounded-2xl bg-error-container/70 text-on-error-container border border-error/30 flex items-start gap-2.5 text-xs"
                    >
                      <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5">
                        error
                      </span>
                      <span className="flex-1 leading-relaxed">{activeError}</span>
                      <button
                        type="button"
                        aria-label="Fermer l'alerte"
                        onClick={() => {
                          setFormError(null);
                          clearAuthError();
                        }}
                        className="opacity-70 hover:opacity-100"
                      >
                        <span className="material-symbols-outlined text-[16px]">close</span>
                      </button>
                    </div>
                  )}

                  {/* Password Reset Sent */}
                  {resetSent && (
                    <div
                      role="status"
                      className="mb-5 p-3.5 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30 flex items-start gap-2.5 text-xs"
                    >
                      <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5">
                        mark_email_read
                      </span>
                      <span className="flex-1 leading-relaxed">
                        Un lien de réinitialisation vient d’être envoyé à <strong>{loginEmail}</strong>.
                      </span>
                    </div>
                  )}

                  {tab === 'login' ? (
                    <div className="flex flex-col space-y-5">
                      <div className="space-y-1 text-left">
                        <div className="inline-block px-3 py-0.5 rounded-full bg-surface-container-high text-secondary font-label-sm text-label-sm uppercase tracking-wider mb-1">
                          Espace Membre
                        </div>
                        <h2 className="font-headline-lg text-headline-lg font-bold text-on-surface tracking-tight">
                          Bon retour parmi nous
                        </h2>
                        <p className="font-body-md text-body-md text-on-surface-variant">
                          Renseignez vos identifiants pour accéder à vos correspondances et messages privés.
                        </p>
                      </div>

                      {/* Social Login */}
                      <div className="space-y-3">
                        <button
                          type="button"
                          disabled={authBusy}
                          onClick={() => void signInWithGoogle()}
                          className="w-full py-3 px-4 rounded-full bg-surface-container-low hover:bg-surface-container-high transition-colors flex items-center justify-center gap-3 text-on-surface font-label-lg text-label-lg group shadow-sm disabled:opacity-60"
                        >
                          <GoogleMark />
                          <span className="group-hover:text-on-surface transition-colors">
                            Continuer avec Google
                          </span>
                        </button>
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            disabled={authBusy}
                            onClick={() => void signInWithGoogle()}
                            className="w-full py-3 px-3 rounded-full bg-surface-container-low hover:bg-surface-container-high transition-colors flex items-center justify-center gap-2 text-on-surface font-label-lg text-label-lg group shadow-sm disabled:opacity-60"
                          >
                            <AppleMark />
                            <span>Apple</span>
                          </button>
                          <button
                            type="button"
                            disabled={authBusy}
                            onClick={() => void signInWithGoogle()}
                            className="w-full py-3 px-3 rounded-full bg-surface-container-low hover:bg-surface-container-high transition-colors flex items-center justify-center gap-2 text-on-surface font-label-lg text-label-lg group shadow-sm disabled:opacity-60"
                          >
                            <span className="material-symbols-outlined text-[20px] text-secondary">
                              smartphone
                            </span>
                            <span>Téléphone</span>
                          </button>
                        </div>
                      </div>

                      {/* Divider */}
                      <div className="relative flex items-center justify-center my-4">
                        <div className="w-full h-px bg-surface-variant" />
                        <span className="absolute bg-surface-container px-4 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                          ou avec votre e-mail
                        </span>
                      </div>

                      {/* Login Form */}
                      <form onSubmit={handleLoginSubmit} className="space-y-4">
                        <div className="space-y-1 text-left">
                          <label
                            className="font-label-md text-label-md text-on-surface-variant"
                            htmlFor="signin-email"
                          >
                            Adresse e-mail ou nom d'utilisateur
                          </label>
                          <div className="relative flex items-center">
                            <span className="material-symbols-outlined absolute left-4 text-[20px] text-on-surface-variant pointer-events-none">
                              alternate_email
                            </span>
                            <input
                              id="signin-email"
                              type="email"
                              required
                              autoComplete="email"
                              value={loginEmail}
                              onChange={(e) => setLoginEmail(e.target.value)}
                              placeholder="nom@domaine.com"
                              className="w-full pl-12 pr-4 py-3 bg-surface-container-low text-on-surface placeholder:text-outline rounded-DEFAULT text-body-md font-body-md focus:outline-none focus:bg-surface-container-high transition-colors"
                            />
                          </div>
                        </div>

                        <div className="space-y-1 text-left">
                          <div className="flex items-center justify-between">
                            <label
                              className="font-label-md text-label-md text-on-surface-variant"
                              htmlFor="signin-password"
                            >
                              Mot de passe
                            </label>
                            <button
                              type="button"
                              onClick={() => void handleForgotPassword()}
                              disabled={authBusy}
                              className="font-label-sm text-label-sm text-secondary hover:text-secondary-fixed transition-colors"
                            >
                              Mot de passe oublié ?
                            </button>
                          </div>
                          <div className="relative flex items-center">
                            <span className="material-symbols-outlined absolute left-4 text-[20px] text-on-surface-variant pointer-events-none">
                              lock
                            </span>
                            <input
                              id="signin-password"
                              type={showLoginPwd ? 'text' : 'password'}
                              required
                              autoComplete="current-password"
                              value={loginPassword}
                              onChange={(e) => setLoginPassword(e.target.value)}
                              placeholder="••••••••••••"
                              className="w-full pl-12 pr-12 py-3 bg-surface-container-low text-on-surface placeholder:text-outline rounded-DEFAULT text-body-md font-body-md focus:outline-none focus:bg-surface-container-high transition-colors"
                            />
                            <button
                              type="button"
                              onClick={() => setShowLoginPwd((v) => !v)}
                              aria-label="Afficher ou masquer le mot de passe"
                              className="absolute right-4 text-on-surface-variant hover:text-on-surface transition-colors p-1"
                            >
                              <span className="material-symbols-outlined text-[20px]">
                                {showLoginPwd ? 'visibility_off' : 'visibility'}
                              </span>
                            </button>
                          </div>
                        </div>

                        {/* Remember Me */}
                        <div className="flex items-center justify-between pt-1">
                          <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              defaultChecked
                              className="accent-secondary w-4 h-4 rounded"
                            />
                            <span className="font-label-md text-label-md text-on-surface-variant">
                              Se souvenir de moi
                            </span>
                          </label>
                          <span className="flex items-center gap-1 text-on-surface-variant font-label-sm text-label-sm">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            Serveur Sécurisé
                          </span>
                        </div>

                        {/* Submit CTA */}
                        <button
                          type="submit"
                          disabled={authBusy}
                          className="w-full mt-4 py-3.5 px-6 rounded-full bg-gradient-to-r from-secondary-container via-secondary-container to-secondary text-on-surface font-label-lg text-label-lg font-semibold flex items-center justify-center gap-2 shadow-[0_0_28px_rgba(139,92,246,0.35)] hover:shadow-[0_0_36px_rgba(139,92,246,0.5)] transition-all cursor-pointer disabled:opacity-60"
                        >
                          {authBusy ? (
                            <>
                              <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin inline-block" />
                              <span>Authentification...</span>
                            </>
                          ) : (
                            <>
                              <span>Se connecter</span>
                              <span className="material-symbols-outlined text-[18px]">
                                arrow_forward
                              </span>
                            </>
                          )}
                        </button>
                      </form>

                      {/* Register Referral */}
                      <div className="text-center pt-2">
                        <p className="font-body-md text-body-md text-on-surface-variant">
                          Vous n'avez pas encore de compte ?
                          <button
                            type="button"
                            onClick={() => switchTab('register')}
                            className="font-label-lg text-label-lg text-secondary hover:text-secondary-fixed font-semibold ml-1 inline-flex items-center gap-0.5 group"
                          >
                            <span>S'inscrire gratuitement</span>
                            <span className="material-symbols-outlined text-[16px] group-hover:translate-x-0.5 transition-transform">
                              chevron_right
                            </span>
                          </button>
                        </p>
                      </div>

                      {/* Security Footer Reassurance inside Card */}
                      <div className="mt-4 pt-3 bg-surface-container-lowest/60 -mx-6 sm:-mx-8 -mb-6 sm:-mb-8 px-4 py-2.5 flex items-center justify-center gap-2 text-on-surface-variant font-label-sm text-label-sm">
                        <span className="material-symbols-outlined text-[14px] text-tertiary">
                          lock
                        </span>
                        <span>Chiffrement SSL 256-bit</span>
                        <span>•</span>
                        <span>Profils 100% Vérifiés</span>
                      </div>
                    </div>
                  ) : (
                    /* REGISTER FORM */
                    <form onSubmit={handleEmailRegisterSubmit} className="flex flex-col space-y-4">
                      <div className="space-y-1 text-left">
                        <div className="inline-block px-3 py-0.5 rounded-full bg-surface-container-high text-secondary font-label-sm text-label-sm uppercase tracking-wider mb-1">
                          Nouveau Membre · 7 Jours Offerts
                        </div>
                        <h2 className="font-headline-lg text-headline-lg font-bold text-on-surface tracking-tight">
                          Créer votre compte VIP
                        </h2>
                        <p className="font-body-md text-body-md text-on-surface-variant">
                          Profitez de 7 jours d'essai gratuit, puis abonnement unique à 2,50 € / mois.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-medium text-on-surface-variant mb-1">
                            Nom ou pseudo
                          </label>
                          <input
                            type="text"
                            required
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            maxLength={100}
                            placeholder="Ex : Aminata Diallo"
                            className="w-full bg-surface-container-low text-on-surface px-4 py-2.5 rounded-DEFAULT text-sm focus:outline-none focus:bg-surface-container-high"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-on-surface-variant mb-1">
                            Âge (18+)
                          </label>
                          <input
                            type="number"
                            min={18}
                            max={110}
                            required
                            value={age}
                            onChange={(e) => setAge(e.target.value)}
                            className="w-full bg-surface-container-low text-on-surface px-4 py-2.5 rounded-DEFAULT text-sm tabular-nums focus:outline-none focus:bg-surface-container-high"
                          />
                        </div>
                      </div>

                      <div className="text-left">
                        <label
                          className="font-label-md text-label-md text-on-surface-variant"
                          htmlFor="register-email"
                        >
                          Adresse e-mail
                        </label>
                        <input
                          id="register-email"
                          type="email"
                          required
                          autoComplete="email"
                          value={registerEmail}
                          onChange={(e) => setRegisterEmail(e.target.value)}
                          placeholder="nom@domaine.com"
                          className="w-full mt-1 px-4 py-2.5 bg-surface-container-low text-on-surface rounded-DEFAULT text-sm focus:outline-none focus:bg-surface-container-high"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                        <div>
                          <label
                            className="font-label-md text-label-md text-on-surface-variant"
                            htmlFor="register-password"
                          >
                            Mot de passe (8+ car.)
                          </label>
                          <input
                            id="register-password"
                            type={showRegisterPwd ? 'text' : 'password'}
                            required
                            minLength={8}
                            autoComplete="new-password"
                            value={registerPassword}
                            onChange={(e) => setRegisterPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full mt-1 px-4 py-2.5 bg-surface-container-low text-on-surface rounded-DEFAULT text-sm focus:outline-none focus:bg-surface-container-high"
                          />
                        </div>
                        <div>
                          <label
                            className="font-label-md text-label-md text-on-surface-variant"
                            htmlFor="register-confirm-password"
                          >
                            Confirmer
                          </label>
                          <input
                            id="register-confirm-password"
                            type={showRegisterPwd ? 'text' : 'password'}
                            required
                            minLength={8}
                            autoComplete="new-password"
                            value={registerConfirmPassword}
                            onChange={(e) => setRegisterConfirmPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full mt-1 px-4 py-2.5 bg-surface-container-low text-on-surface rounded-DEFAULT text-sm focus:outline-none focus:bg-surface-container-high"
                          />
                        </div>
                      </div>

                      {/* Target city & country */}
                      <div className="text-left">
                        <label className="block text-xs font-medium text-on-surface-variant mb-1">
                          Ville principale &amp; Pays
                        </label>
                        <div className="flex flex-wrap gap-1.5 mb-2">
                          {TARGET_CITIES.map((tc) => {
                            const active =
                              countryCode === tc.countryCode &&
                              city.toLowerCase() === tc.city.toLowerCase();
                            return (
                              <button
                                key={tc.code}
                                type="button"
                                onClick={() => handleSelectTargetCity(tc.city, tc.countryCode)}
                                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                                  active
                                    ? 'bg-secondary text-on-secondary font-semibold'
                                    : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface border border-outline-variant/15'
                                }`}
                              >
                                {tc.flag} {tc.city}
                              </button>
                            );
                          })}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <CountryPicker
                            value={countryCode}
                            onChange={handleCountryChange}
                            allowScopePresets={false}
                            fullWidth
                            ariaLabel="Choisir votre pays"
                          />
                          <input
                            type="text"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            maxLength={120}
                            placeholder="Votre ville"
                            className="w-full bg-surface-container-low text-on-surface px-4 py-2.5 rounded-DEFAULT text-sm focus:outline-none focus:bg-surface-container-high"
                          />
                        </div>
                      </div>

                      <div className="text-left">
                        <label className="block text-xs font-medium text-on-surface-variant mb-1">
                          Ce que vous recherchez
                        </label>
                        <div className="grid grid-cols-3 gap-1.5">
                          {GOALS.map((g) => (
                            <button
                              key={g}
                              type="button"
                              onClick={() => setGoal(g)}
                              className={`py-2 px-1 rounded-xl text-xs font-medium text-center border transition-colors ${
                                goal === g
                                  ? 'bg-secondary-container text-on-secondary-container border-secondary/40 font-semibold'
                                  : 'bg-surface-container-low text-on-surface-variant border-outline-variant/15'
                              }`}
                            >
                              {g}
                            </button>
                          ))}
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={authBusy}
                        className="w-full mt-2 py-3.5 px-6 rounded-full bg-secondary text-on-secondary font-label-lg text-label-lg font-semibold hover:opacity-90 shadow-lg flex items-center justify-center gap-2 disabled:opacity-60"
                      >
                        {authBusy ? (
                          <>
                            <span className="w-4 h-4 border-2 border-on-secondary border-t-transparent animate-spin inline-block" />
                            <span>Création du compte...</span>
                          </>
                        ) : (
                          <>
                            <span>Démarrer l'essai gratuit de 7 jours</span>
                            <span className="material-symbols-outlined text-[18px]">
                              card_giftcard
                            </span>
                          </>
                        )}
                      </button>

                      {/* Google Register option */}
                      <div className="relative flex items-center justify-center my-2">
                        <div className="w-full h-px bg-surface-variant" />
                        <span className="absolute bg-surface-container px-3 font-label-sm text-label-sm text-on-surface-variant uppercase">
                          ou
                        </span>
                      </div>

                      <button
                        type="button"
                        disabled={authBusy}
                        onClick={handleGoogleRegister}
                        className="w-full py-3 px-4 rounded-full bg-surface-container-low hover:bg-surface-container-high transition-colors flex items-center justify-center gap-3 text-on-surface font-label-lg text-label-lg group shadow-sm disabled:opacity-60"
                      >
                        <GoogleMark />
                        <span>S'inscrire avec Google (7j offerts)</span>
                      </button>

                      <div className="text-center pt-2">
                        <p className="font-body-md text-body-md text-on-surface-variant">
                          Vous avez déjà un compte ?{' '}
                          <button
                            type="button"
                            onClick={() => switchTab('login')}
                            className="font-label-lg text-label-lg text-secondary hover:text-secondary-fixed font-semibold"
                          >
                            Se connecter
                          </button>
                        </p>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer matching design */}
      <footer className="w-full bg-surface-container-lowest/80 backdrop-blur-xl shadow-[0_-1px_8px_rgba(0,0,0,0.04)]">
        <div className="w-full px-6 md:px-12 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="font-label-md text-label-md text-on-surface-variant">
            © 2026 Loveora Inc. All rights reserved. Intimacy meets luxury.
          </div>
          <nav className="flex flex-wrap items-center justify-center gap-6 text-on-surface-variant text-xs">
            <a href="#" className="hover:text-on-surface transition-colors">
              Privacy Policy
            </a>
            <a href="#" className="hover:text-on-surface transition-colors">
              Terms of Service
            </a>
            <a href="#" className="hover:text-on-surface transition-colors">
              Community Guidelines
            </a>
            <a href="#" className="hover:text-on-surface transition-colors">
              Safety Tips
            </a>
            <a href="#" className="hover:text-on-surface transition-colors">
              Support
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
};
