import React, { useEffect, useMemo, useState } from 'react';
import { useLoveora } from '../../context/LoveoraContext';
import { matchesCountryScope } from '../../data/countries';
import { DiscoverProfile } from '../../types/loveora';
import { CountryPicker } from '../CountryPicker';
import { ResilientImage } from '../ResilientImage';

type AgeFilter = 'ALL' | '18-25' | '26-30' | '31-40';
type GoalFilter = 'ALL' | 'Relation sérieuse' | 'Échange culturel' | 'Amitié & Réseau';

export const DiscoverPage: React.FC = () => {
  const {
    discoverProfiles,
    passedProfileIds,
    likedProfileIds,
    selectedCountry,
    setSelectedCountry,
    searchQuery,
    currentUser,
    vip,
    conversations,
    likeDiscoverProfile,
    passDiscoverProfile,
    resetDiscoverQueue,
    activateBoost,
    openChatWithProfile,
    setActivePage,
  } = useLoveora();

  const [ageFilter, setAgeFilter] = useState<AgeFilter>('ALL');
  const [goalFilter, setGoalFilter] = useState<GoalFilter>('ALL');
  const [interestFilter, setInterestFilter] = useState<string>('ALL');
  const [showFiltersModal, setShowFiltersModal] = useState(false);
  const [cardAnim, setCardAnim] = useState<'idle' | 'left' | 'right'>('idle');
  const [matchedProfile, setMatchedProfile] = useState<DiscoverProfile | null>(null);
  const [boostRemainingSec, setBoostRemainingSec] = useState<number>(0);

  useEffect(() => {
    if (!vip.boostActiveUntil) {
      setBoostRemainingSec(0);
      return;
    }
    const updateTimer = () => {
      const diff = Math.max(0, Math.floor((vip.boostActiveUntil! - Date.now()) / 1000));
      setBoostRemainingSec(diff);
    };
    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [vip.boostActiveUntil]);

  const allInterests = useMemo(() => {
    const set = new Set<string>();
    discoverProfiles.forEach((p) => p.interests.forEach((i) => set.add(i)));
    return Array.from(set);
  }, [discoverProfiles]);

  const availableProfiles = useMemo(() => {
    return discoverProfiles.filter((p) => {
      if (passedProfileIds.includes(p.id)) return false;
      if (!matchesCountryScope(p.countryCode, selectedCountry, p.city)) return false;
      if (ageFilter === '18-25' && (p.age < 18 || p.age > 25)) return false;
      if (ageFilter === '26-30' && (p.age < 26 || p.age > 30)) return false;
      if (ageFilter === '31-40' && (p.age < 31 || p.age > 40)) return false;
      if (goalFilter !== 'ALL' && p.relationshipGoal !== goalFilter) return false;
      if (interestFilter !== 'ALL' && !p.interests.includes(interestFilter)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hit =
          p.name.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.profession.toLowerCase().includes(q) ||
          p.interests.some((i) => i.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });
  }, [
    discoverProfiles,
    passedProfileIds,
    selectedCountry,
    ageFilter,
    goalFilter,
    interestFilter,
    searchQuery,
  ]);

  const activeProfile = availableProfiles[0] ?? null;

  const recentMatches = useMemo(() => {
    return conversations.filter((c) => c.isMatch).slice(0, 4);
  }, [conversations]);

  const handlePass = () => {
    if (!activeProfile) return;
    setCardAnim('left');
    setTimeout(() => {
      passDiscoverProfile(activeProfile.id);
      setCardAnim('idle');
    }, 240);
  };

  const handleLike = (isSuperLike = false) => {
    if (!activeProfile) return;
    setCardAnim('right');
    const target = activeProfile;
    setTimeout(() => {
      const isMatch = likeDiscoverProfile(target, isSuperLike);
      passDiscoverProfile(target.id);
      setCardAnim('idle');
      if (isMatch) {
        setMatchedProfile(target);
      }
    }, 240);
  };

  const formatBoostTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col w-full">
      {/* Top Advanced Filters Bar - Sticky blur header matching provided design */}
      <section className="w-full px-4 sm:px-6 py-3.5 bg-surface/80 backdrop-blur-md sticky top-20 z-30 border-b border-outline-variant/10">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Horizontal Filter Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none max-w-full">
            {/* Country / City Scope Picker */}
            <CountryPicker
              value={selectedCountry}
              onChange={setSelectedCountry}
              allowScopePresets
              compact
              ariaLabel="Filtrer Découvrir par pays ou ville"
            />

            {/* Age Filter Chip */}
            <div className="relative flex items-center gap-1.5 bg-surface-container-high px-3.5 py-2 rounded-full text-on-surface text-xs font-medium cursor-pointer hover:bg-surface-container-highest transition-colors shrink-0">
              <span className="material-symbols-outlined text-primary text-[18px]">cake</span>
              <span>
                {ageFilter === 'ALL'
                  ? 'Tous âges'
                  : ageFilter === '18-25'
                    ? '18 - 25 ans'
                    : ageFilter === '26-30'
                      ? '26 - 30 ans'
                      : '31 - 40 ans'}
              </span>
              <span className="material-symbols-outlined text-[16px] text-outline">expand_more</span>
              <select
                aria-label="Filtrer par tranche d'âge"
                value={ageFilter}
                onChange={(e) => setAgeFilter(e.target.value as AgeFilter)}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              >
                <option value="ALL" className="bg-surface text-on-surface">
                  Tous âges
                </option>
                <option value="18-25" className="bg-surface text-on-surface">
                  18 - 25 ans
                </option>
                <option value="26-30" className="bg-surface text-on-surface">
                  26 - 30 ans
                </option>
                <option value="31-40" className="bg-surface text-on-surface">
                  31 - 40 ans
                </option>
              </select>
            </div>

            {/* Relationship Goal Filter Chip */}
            <div className="relative flex items-center gap-1.5 bg-surface-container-high px-3.5 py-2 rounded-full text-on-surface text-xs font-medium cursor-pointer hover:bg-surface-container-highest transition-colors shrink-0">
              <span className="material-symbols-outlined text-primary text-[18px]">favorite</span>
              <span>{goalFilter === 'ALL' ? 'Relation recherchée' : goalFilter}</span>
              <span className="material-symbols-outlined text-[16px] text-outline">expand_more</span>
              <select
                aria-label="Filtrer par type de relation"
                value={goalFilter}
                onChange={(e) => setGoalFilter(e.target.value as GoalFilter)}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              >
                <option value="ALL" className="bg-surface text-on-surface">
                  Toutes les relations
                </option>
                <option value="Relation sérieuse" className="bg-surface text-on-surface">
                  Relation sérieuse
                </option>
                <option value="Échange culturel" className="bg-surface text-on-surface">
                  Échange culturel
                </option>
                <option value="Amitié & Réseau" className="bg-surface text-on-surface">
                  Amitié &amp; Réseau
                </option>
              </select>
            </div>

            {/* Interests Filter Chip */}
            <div className="relative flex items-center gap-1.5 bg-surface-container-high px-3.5 py-2 rounded-full text-on-surface text-xs font-medium cursor-pointer hover:bg-surface-container-highest transition-colors shrink-0">
              <span className="material-symbols-outlined text-primary text-[18px]">interests</span>
              <span className="max-w-[140px] truncate">
                {interestFilter === 'ALL' ? "Centres d'intérêt" : interestFilter}
              </span>
              <span className="material-symbols-outlined text-[16px] text-outline">expand_more</span>
              <select
                aria-label="Filtrer par centre d'intérêt"
                value={interestFilter}
                onChange={(e) => setInterestFilter(e.target.value)}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              >
                <option value="ALL" className="bg-surface text-on-surface">
                  Tous centres d'intérêt
                </option>
                {allInterests.map((interest) => (
                  <option key={interest} value={interest} className="bg-surface text-on-surface">
                    {interest}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Advanced Filters Button */}
          <button
            type="button"
            onClick={() => setShowFiltersModal(true)}
            className="flex items-center gap-2 bg-secondary-container text-on-secondary-container px-4 py-2 rounded-full text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">tune</span>
            <span>Filtres avancés</span>
          </button>
        </div>
      </section>

      {/* Main Content Grid: Discovery Profile + Recent Matches Sidebar */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left/Center: Swipe & Profile Discovery (8 cols) */}
        <div className="lg:col-span-8 flex flex-col items-center relative">
          {/* Background Ambient Glow */}
          <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-96 h-96 bg-secondary/10 rounded-full blur-3xl pointer-events-none" />

          {activeProfile ? (
            <>
              {/* Profile Card Container */}
              <div
                className={`relative w-full max-w-xl h-[580px] sm:h-[620px] rounded-2xl overflow-hidden shadow-xl bg-surface-container flex flex-col justify-end transition-all duration-300 border border-outline-variant/15 ${
                  cardAnim === 'left'
                    ? '-translate-x-12 -rotate-6 opacity-0'
                    : cardAnim === 'right'
                      ? 'translate-x-12 rotate-6 opacity-0'
                      : 'translate-x-0 rotate-0 opacity-100'
                }`}
                id="profile-card"
              >
                {/* Profile Background Image */}
                <ResilientImage
                  src={activeProfile.avatarUrl}
                  alt={activeProfile.name}
                  fallbackLabel={activeProfile.name}
                  className="absolute inset-0 w-full h-full"
                />

                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/40 to-transparent pointer-events-none" />

                {/* Top Status & Compatibility Badges */}
                <div className="absolute top-5 left-5 right-5 flex items-center justify-between gap-2 z-10">
                  <div className="bg-surface-container-lowest/80 backdrop-blur-md px-3.5 py-1.5 rounded-full flex items-center gap-1.5 text-xs font-medium text-on-surface shadow-md">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span>{activeProfile.online ? 'En ligne' : 'Actif récemment'}</span>
                  </div>

                  <div className="bg-surface-container-lowest/80 backdrop-blur-md px-3.5 py-1.5 rounded-full flex items-center gap-1.5 shadow-md">
                    <span className="material-symbols-outlined text-tertiary text-[18px] material-symbols-filled">
                      bolt
                    </span>
                    <span className="text-xs font-display font-semibold text-tertiary tabular-nums">
                      {activeProfile.compatibility}% Compatibilité
                    </span>
                  </div>
                </div>

                {/* Profile Details Content */}
                <div className="relative z-10 p-6 flex flex-col gap-2">
                  <div className="flex items-end justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-display text-3xl sm:text-4xl font-bold text-on-surface">
                          {activeProfile.name.split(' ')[0]}, {activeProfile.age}
                        </h2>
                        <span className="text-2xl">{activeProfile.countryFlag}</span>
                        {activeProfile.verified && (
                          <span
                            className="material-symbols-outlined text-secondary text-[22px] material-symbols-filled"
                            title="Profil vérifié"
                          >
                            verified
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-on-surface-variant flex items-center gap-1.5 mt-0.5">
                        <span className="material-symbols-outlined text-[16px]">work</span>
                        <span>
                          {activeProfile.profession} • Basé(e) à {activeProfile.city}
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Bio */}
                  <p className="text-sm sm:text-base text-on-surface/95 line-clamp-2 leading-relaxed mt-1">
                    {activeProfile.bio}
                  </p>

                  {/* Interest Tags */}
                  <div className="flex flex-wrap gap-2 mt-1">
                    <span className="px-3 py-1 rounded-full bg-surface-container-highest/80 backdrop-blur-sm text-xs font-medium text-tertiary">
                      {activeProfile.relationshipGoal}
                    </span>
                    {activeProfile.interests.map((tag) => (
                      <span
                        key={tag}
                        className="px-3 py-1 rounded-full bg-surface-container-highest/80 backdrop-blur-sm text-xs text-on-surface"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons Bar */}
              <div className="flex items-center justify-center gap-5 sm:gap-6 mt-6 z-20">
                {/* Pass Button */}
                <button
                  type="button"
                  onClick={handlePass}
                  aria-label="Passer"
                  className="w-16 h-16 rounded-full bg-surface-container-high hover:bg-surface-container-highest text-on-surface-variant hover:text-error flex items-center justify-center shadow-lg transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[28px]">close</span>
                </button>

                {/* Super Like Button */}
                <button
                  type="button"
                  onClick={() => handleLike(true)}
                  aria-label="Super Like"
                  className="w-14 h-14 rounded-full bg-surface-container-high hover:bg-surface-container-highest text-tertiary flex items-center justify-center shadow-lg transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[24px] material-symbols-filled">
                    star
                  </span>
                </button>

                {/* Like Button */}
                <button
                  type="button"
                  onClick={() => handleLike(false)}
                  aria-label="J'aime"
                  className="w-20 h-20 rounded-full bg-secondary-container hover:opacity-90 text-on-secondary-container flex items-center justify-center shadow-xl transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[36px] material-symbols-filled">
                    favorite
                  </span>
                </button>

                {/* Direct Message Button */}
                <button
                  type="button"
                  onClick={() => {
                    openChatWithProfile(activeProfile);
                    setActivePage('messaging');
                  }}
                  aria-label="Message direct"
                  className="w-14 h-14 rounded-full bg-surface-container-high hover:bg-surface-container-highest text-secondary flex items-center justify-center shadow-lg transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[24px]">chat</span>
                </button>
              </div>

              <p className="text-xs text-outline mt-3 tabular-nums text-center">
                {availableProfiles.length} profil(s) restant(s) selon vos critères
              </p>
            </>
          ) : (
            /* Empty Queue State */
            <div className="w-full max-w-xl h-[520px] rounded-2xl bg-surface-container border border-outline-variant/15 flex flex-col items-center justify-center p-8 text-center gap-4 relative overflow-hidden shadow-xl">
              <div className="w-16 h-16 rounded-full bg-secondary-container/40 flex items-center justify-center text-secondary">
                <span className="material-symbols-outlined text-3xl">explore</span>
              </div>
              <h3 className="font-display text-2xl font-semibold text-on-surface">
                Vous avez parcouru tous les profils
              </h3>
              <p className="text-sm text-on-surface-variant max-w-md leading-relaxed">
                Réinitialisez la file d'attente ou élargissez vos filtres géographiques (pays ou
                villes cibles : Paris, Douala, Abidjan, Dakar, Montréal) pour découvrir de nouveaux
                célibataires.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
                <button
                  type="button"
                  onClick={resetDiscoverQueue}
                  className="px-5 py-2.5 bg-secondary text-on-secondary rounded-full text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer shadow-md"
                >
                  Revoir les profils
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCountry('ALL');
                    setAgeFilter('ALL');
                    setGoalFilter('ALL');
                    setInterestFilter('ALL');
                    resetDiscoverQueue();
                  }}
                  className="px-5 py-2.5 bg-surface-container-high text-on-surface rounded-full text-sm font-medium hover:bg-surface-container-highest transition-colors cursor-pointer"
                >
                  Réinitialiser tous les filtres
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar: Recent Matches & Discovery Boost (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-6 w-full">
          {/* Recent Matches Container */}
          <div className="bg-surface-container p-5 rounded-2xl shadow-md flex flex-col gap-4 border border-outline-variant/10">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-on-surface">
                Mes Matchs récents
              </h3>
              <span className="text-xs text-secondary bg-secondary-container px-2.5 py-0.5 rounded-full font-medium tabular-nums">
                {likedProfileIds.length + 12} actifs
              </span>
            </div>

            {/* Avatars Grid */}
            <div className="grid grid-cols-4 gap-2.5">
              {recentMatches.map((match, idx) => (
                <button
                  key={match.id}
                  type="button"
                  onClick={() => {
                    const targetProfile = discoverProfiles.find(
                      (p) => p.id === match.profileId
                    ) ?? {
                      id: match.profileId,
                      name: match.name,
                      avatarUrl: match.avatarUrl,
                      age: match.age,
                      countryCode: match.countryCode,
                      countryFlag: '🌍',
                      city: match.city,
                      profession: match.profession,
                      bio: '',
                      interests: [],
                      relationshipGoal: 'Relation sérieuse' as const,
                      compatibility: 96,
                      online: match.online,
                      verified: true,
                      vip: match.isVip,
                    };
                    openChatWithProfile(targetProfile);
                    setActivePage('messaging');
                  }}
                  className="flex flex-col items-center gap-1.5 cursor-pointer group"
                >
                  <div
                    className={`relative w-14 h-14 rounded-full p-0.5 ${
                      idx % 2 === 0
                        ? 'bg-gradient-to-tr from-tertiary to-secondary'
                        : 'bg-gradient-to-tr from-secondary to-primary'
                    }`}
                  >
                    <ResilientImage
                      src={match.avatarUrl}
                      alt={match.name}
                      fallbackLabel={match.name}
                      className="w-full h-full rounded-full"
                    />
                    {match.online && (
                      <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-tertiary border-2 border-surface" />
                    )}
                  </div>
                  <span className="text-xs text-on-surface truncate w-full text-center group-hover:text-secondary transition-colors">
                    {match.name.split(' ')[0]}
                  </span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setActivePage('messaging')}
              className="w-full py-2 text-center text-xs text-secondary hover:underline font-medium cursor-pointer"
            >
              Voir tous les matchs ({currentUser.matchesCount})
            </button>
          </div>

          {/* Discovery Boost Card */}
          <div className="bg-gradient-to-br from-secondary-container/40 via-surface-container to-surface-container p-5 rounded-2xl flex flex-col gap-3.5 shadow-lg relative overflow-hidden border border-secondary/20">
            <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-secondary/20 rounded-full blur-2xl pointer-events-none" />
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-tertiary-container flex items-center justify-center text-on-tertiary-container shrink-0">
                <span className="material-symbols-outlined material-symbols-filled">
                  local_fire_department
                </span>
              </div>
              <div>
                <h4 className="font-display font-semibold text-on-surface">
                  Boostez votre visibilité
                </h4>
                <p className="text-xs text-on-surface-variant">
                  Soyez le profil #1 dans votre région
                </p>
              </div>
            </div>

            <p className="text-sm text-on-surface-variant leading-relaxed">
              Multipliez vos chances de coups de cœur par 5 pendant 30 minutes avec le mode Turbo
              Loveora.
            </p>

            {boostRemainingSec > 0 ? (
              <div className="w-full py-2.5 px-4 bg-tertiary-container text-tertiary rounded-xl text-sm font-semibold text-center tabular-nums">
                Boost actif · {formatBoostTimer(boostRemainingSec)} restantes
              </div>
            ) : (
              <button
                type="button"
                onClick={activateBoost}
                className="w-full py-2.5 bg-secondary text-on-secondary rounded-xl text-sm font-display font-semibold hover:opacity-90 transition-opacity shadow-md cursor-pointer tabular-nums"
              >
                Activer le Boost ({vip.boostTokens} jeton{vip.boostTokens > 1 ? 's' : ''})
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Advanced Filters Modal */}
      {showFiltersModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setShowFiltersModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-surface-container-high p-6 shadow-2xl border border-outline-variant/20 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-on-surface">
                Filtres avancés Découvrir
              </h3>
              <button
                type="button"
                onClick={() => setShowFiltersModal(false)}
                className="text-outline hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <div>
                <label className="text-xs text-on-surface-variant mb-1.5 block">
                  Pays, Continent ou Ville cible
                </label>
                <CountryPicker
                  value={selectedCountry}
                  onChange={setSelectedCountry}
                  allowScopePresets
                  fullWidth
                  ariaLabel="Choisir un pays ou continent dans les filtres avancés"
                />
              </div>

              <div>
                <label className="text-xs text-on-surface-variant mb-1.5 block">
                  Tranche d'âge
                </label>
                <select
                  value={ageFilter}
                  onChange={(e) => setAgeFilter(e.target.value as AgeFilter)}
                  className="w-full bg-surface-container text-on-surface px-3.5 py-2.5 rounded-xl text-sm border border-outline-variant/20 focus:outline-none"
                >
                  <option value="ALL">Tous âges</option>
                  <option value="18-25">18 - 25 ans</option>
                  <option value="26-30">26 - 30 ans</option>
                  <option value="31-40">31 - 40 ans</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-on-surface-variant mb-1.5 block">
                  Relation recherchée
                </label>
                <select
                  value={goalFilter}
                  onChange={(e) => setGoalFilter(e.target.value as GoalFilter)}
                  className="w-full bg-surface-container text-on-surface px-3.5 py-2.5 rounded-xl text-sm border border-outline-variant/20 focus:outline-none"
                >
                  <option value="ALL">Toutes les relations</option>
                  <option value="Relation sérieuse">Relation sérieuse</option>
                  <option value="Échange culturel">Échange culturel</option>
                  <option value="Amitié & Réseau">Amitié &amp; Réseau</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-on-surface-variant mb-1.5 block">
                  Centre d'intérêt
                </label>
                <select
                  value={interestFilter}
                  onChange={(e) => setInterestFilter(e.target.value)}
                  className="w-full bg-surface-container text-on-surface px-3.5 py-2.5 rounded-xl text-sm border border-outline-variant/20 focus:outline-none"
                >
                  <option value="ALL">Tous centres d'intérêt</option>
                  {allInterests.map((interest) => (
                    <option key={interest} value={interest}>
                      {interest}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-2 border-t border-outline-variant/15">
              <button
                type="button"
                onClick={() => {
                  setSelectedCountry('ALL');
                  setAgeFilter('ALL');
                  setGoalFilter('ALL');
                  setInterestFilter('ALL');
                  resetDiscoverQueue();
                }}
                className="text-xs text-secondary hover:underline cursor-pointer"
              >
                Tout réinitialiser
              </button>
              <button
                type="button"
                onClick={() => setShowFiltersModal(false)}
                className="px-5 py-2 bg-secondary text-on-secondary rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer shadow-md"
              >
                Appliquer ({availableProfiles.length})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Match Success Modal */}
      {matchedProfile && (
        <div
          className="fixed inset-0 z-50 bg-surface/80 backdrop-blur-xl flex items-center justify-center p-4"
          onClick={() => setMatchedProfile(null)}
          id="match-modal"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-surface-container-high max-w-md w-full rounded-2xl p-8 flex flex-col items-center text-center shadow-2xl relative border border-secondary/30 scale-100 transition-transform"
            id="match-modal-content"
          >
            <button
              type="button"
              onClick={() => setMatchedProfile(null)}
              aria-label="Fermer"
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface hover:bg-surface-container-highest transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined">close</span>
            </button>

            <span className="material-symbols-outlined text-tertiary text-[48px] mb-2 animate-bounce material-symbols-filled">
              favorite
            </span>
            <h3 className="font-display text-3xl font-bold text-on-surface mb-1">
              C'est un Match !
            </h3>
            <p className="text-sm text-on-surface-variant mb-6">
              Vous et <span className="text-on-surface font-semibold">{matchedProfile.name}</span>{' '}
              avez eu un coup de cœur mutuel.
            </p>

            {/* Matched Avatars Side by Side */}
            <div className="flex items-center justify-center gap-4 mb-8">
              <div className="w-20 h-20 rounded-full p-1 bg-secondary shadow-lg">
                <ResilientImage
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  fallbackLabel={currentUser.name}
                  className="w-full h-full rounded-full"
                />
              </div>
              <span className="material-symbols-outlined text-tertiary text-[24px] material-symbols-filled">
                favorite
              </span>
              <div className="w-20 h-20 rounded-full p-1 bg-tertiary shadow-lg">
                <ResilientImage
                  src={matchedProfile.avatarUrl}
                  alt={matchedProfile.name}
                  fallbackLabel={matchedProfile.name}
                  className="w-full h-full rounded-full"
                />
              </div>
            </div>

            <div className="flex flex-col w-full gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const target = matchedProfile;
                  setMatchedProfile(null);
                  openChatWithProfile(target);
                  setActivePage('messaging');
                }}
                className="w-full py-3 bg-secondary text-on-secondary rounded-xl text-sm font-display font-semibold hover:opacity-95 transition-opacity shadow-lg cursor-pointer"
              >
                Envoyer un message
              </button>
              <button
                type="button"
                onClick={() => setMatchedProfile(null)}
                className="w-full py-2.5 bg-surface-container text-on-surface rounded-xl text-sm hover:bg-surface-container-highest transition-colors cursor-pointer"
              >
                Continuer de découvrir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
