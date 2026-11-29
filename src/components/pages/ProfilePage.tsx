import React, { useRef, useState } from 'react';
import { useLoveora } from '../../context/LoveoraContext';
import { getCountryByCode } from '../../data/countries';
import { GalleryPhoto } from '../../types/loveora';
import { CountryPicker } from '../CountryPicker';
import { ResilientImage } from '../ResilientImage';

type ProfileTab = 'about' | 'posts' | 'gallery' | 'premium' | 'privacy';

const SAMPLE_COVER_PRESETS = [
  'https://lh3.googleusercontent.com/aida-public/AB6AXuA0dhaiZC5sRIqmPH5JkKMA4WNz2KSFBo1yE46pcf3xoQIXDOpJl_H_uYIgh9e0IpXjDos2dLhtBeQn_eNVT-ORSRcoHY_GJiI--KM6G7Mw_HCMwg65OVzlgWByisbxHKctzIrY1d1mdXYihxYWKTPtr79eK4xcIHSQNrPek-sxJJY8v9zHBHl_3yL6oNgZTwfeziRfLpqw8-c_-8NrXazPdn4cQvy5yqb5b8hJkbSQ',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuBhvQL0mjHm_ECFTn2eh-B0YY7DXvOdlp8fgwpoBdIH7x--KfTB8XjrNdoeC1CnutvzXDHkFgg5vUXVRAgk13umDl1JcqxLpPF17WGPe_ByPCux8C8KRfbfLUvT1hfdUAakp4Av7i6pQ6bXs2rBetf3qmBtkzhBrV_zVIvrTChMCiCx4kMzizUPBm4TqHZGUUmVrZ-9Gn9j7jt_shknOmQQBQMaawLjo0Uw09UFvqzb',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAjh2KVaJ5mfzphPlQaEJYSs_l5NL1jyIensJiFWC3PwponxxSbL4-jqgYXcba3mmiPlPJhBNH-6XupTIbzmAE93i2cOaIfv-KxBq3lHPG2MB_afoGR3uRN2eNi8nTDa1InqtoT18q4fgyWJrbSygdJ7KZfYZyycp01EdJBypjOimWvfcP0PfmLEJNkRql3tjNPgJOB3EBYAubcphXZ6MOx5Vd29FJktxrfUi3su10s',
];

export const ProfilePage: React.FC = () => {
  const {
    currentUser,
    posts,
    vip,
    transactions,
    theme,
    setTheme,
    updateCurrentUser,
    updatePrivacy,
    addGalleryPhoto,
    deleteGalleryPhoto,
    setMainGalleryPhoto,
    moveGalleryPhoto,
    setActivePage,
    toggleAutoRenew,
    resetDemoData,
    pushToast,
  } = useLoveora();

  const [activeTab, setActiveTab] = useState<ProfileTab>('about');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [addPhotoModalOpen, setAddPhotoModalOpen] = useState(false);
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [newPhotoCaption, setNewPhotoCaption] = useState('');
  const [lightboxPhoto, setLightboxPhoto] = useState<GalleryPhoto | null>(null);

  const [editForm, setEditForm] = useState({
    name: currentUser.name,
    age: currentUser.age,
    countryCode: currentUser.countryCode,
    city: currentUser.city,
    originCity: currentUser.originCity,
    bio: currentUser.bio,
  });

  const coverFileRef = useRef<HTMLInputElement>(null);
  const galleryFileRef = useRef<HTMLInputElement>(null);

  const myPosts = posts.filter((p) => p.authorId === currentUser.id);

  const handleCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateCurrentUser({ coverUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGalleryFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setNewPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateCurrentUser({
      name: editForm.name.trim() || currentUser.name,
      age: Number(editForm.age) || currentUser.age,
      countryCode: editForm.countryCode || currentUser.countryCode,
      city: editForm.city.trim() || currentUser.city,
      originCity: editForm.originCity.trim() || currentUser.originCity,
      bio: editForm.bio.trim() || currentUser.bio,
    });
    setEditModalOpen(false);
  };

  return (
    <div className="flex flex-col w-full min-h-screen pb-16">
      {/* Cover Photo Banner */}
      <div className="relative w-full h-64 md:h-88 overflow-hidden bg-surface-container-low">
        <ResilientImage
          src={currentUser.coverUrl}
          alt="Bannière de profil"
          fallbackIcon="landscape"
          className="w-full h-full"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/45 to-transparent" />
        <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
          <input
            ref={coverFileRef}
            type="file"
            accept="image/*"
            onChange={handleCoverUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => coverFileRef.current?.click()}
            className="px-4 py-2 bg-surface/80 backdrop-blur-md rounded-full text-xs font-medium text-on-surface hover:bg-surface-container transition-colors flex items-center gap-1.5 shadow-lg"
          >
            <span className="material-symbols-outlined text-[18px]">photo_camera</span>
            <span>Changer la bannière</span>
          </button>
          <button
            type="button"
            onClick={() => {
              const currentIdx = SAMPLE_COVER_PRESETS.indexOf(currentUser.coverUrl);
              const nextUrl =
                SAMPLE_COVER_PRESETS[(currentIdx + 1) % SAMPLE_COVER_PRESETS.length];
              updateCurrentUser({ coverUrl: nextUrl });
            }}
            title="Essayer un autre décor"
            className="w-9 h-9 bg-surface/80 backdrop-blur-md rounded-full text-on-surface hover:bg-surface-container transition-colors flex items-center justify-center shadow-lg"
          >
            <span className="material-symbols-outlined text-[18px]">autorenew</span>
          </button>
        </div>
      </div>

      {/* Profile Main Info Container */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 relative z-10 -mt-20 md:-mt-28">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6 mb-8">
          {/* Avatar & Titles */}
          <div className="flex flex-col md:flex-row items-center md:items-end gap-5 w-full md:w-auto">
            <div className="relative shrink-0">
              <div className="w-32 h-32 md:w-40 md:h-40 rounded-full p-1 bg-gradient-to-tr from-secondary via-tertiary to-secondary shadow-2xl">
                <div className="w-full h-full rounded-full overflow-hidden border-4 border-surface">
                  <ResilientImage
                    src={currentUser.avatarUrl}
                    alt={currentUser.name}
                    fallbackLabel={currentUser.name}
                    className="w-full h-full rounded-full"
                  />
                </div>
              </div>
              {currentUser.verified && (
                <span className="absolute bottom-2 right-2 w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-on-secondary shadow-lg">
                  <span className="material-symbols-outlined text-[18px]">verified</span>
                </span>
              )}
            </div>

            <div className="text-center md:text-left">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 mb-1">
                <h1 className="font-display text-2xl sm:text-4xl font-bold text-on-surface">
                  {currentUser.name}, {currentUser.age}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-xs font-semibold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">workspace_premium</span>
                  <span>{vip.status === 'vip' ? 'VIP Actif' : 'Essai VIP'}</span>
                </span>
              </div>
              <p className="text-sm text-on-surface-variant flex items-center justify-center md:justify-start gap-1.5">
                <span className="material-symbols-outlined text-primary text-[18px]">
                  location_on
                </span>
                <span>
                  {getCountryByCode(currentUser.countryCode)?.flag ?? '🌍'} {currentUser.city} · Originaire de {currentUser.originCity}
                </span>
              </p>
              <p className="text-sm text-on-surface/85 mt-2 max-w-xl italic leading-relaxed">
                "{currentUser.bio}"
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 w-full md:w-auto shrink-0">
            <button
              type="button"
              onClick={() => {
                setEditForm({
                  name: currentUser.name,
                  age: currentUser.age,
                  countryCode: currentUser.countryCode,
                  city: currentUser.city,
                  originCity: currentUser.originCity,
                  bio: currentUser.bio,
                });
                setEditModalOpen(true);
              }}
              className="px-4 py-2 bg-secondary text-on-secondary rounded-full font-display font-semibold text-sm hover:opacity-90 transition-opacity flex items-center gap-1.5 shadow-lg shadow-secondary/20 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]">edit</span>
              <span>Modifier mon profil</span>
            </button>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href).catch(() => {});
                pushToast('Lien de votre profil Loveora copié !', 'success');
              }}
              className="px-4 py-2 bg-surface-container-high text-on-surface rounded-full font-display font-medium text-sm hover:bg-surface-bright transition-colors flex items-center gap-1.5 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]">share</span>
              <span>Partager</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('privacy')}
              aria-label="Paramètres du compte"
              className="w-10 h-10 rounded-full bg-surface-container-high text-on-surface flex items-center justify-center hover:bg-surface-bright transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">settings</span>
            </button>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <div className="bg-surface-container p-4 rounded-2xl flex flex-col items-center justify-center border border-outline-variant/10">
            <span className="text-2xl text-secondary font-display font-bold tabular-nums">
              {(currentUser.followers / 1000).toFixed(1)}k
            </span>
            <span className="text-xs text-on-surface-variant">Abonnés</span>
          </div>
          <div className="bg-surface-container p-4 rounded-2xl flex flex-col items-center justify-center border border-outline-variant/10">
            <span className="text-2xl text-secondary font-display font-bold tabular-nums">
              {currentUser.following}
            </span>
            <span className="text-xs text-on-surface-variant">Abonnements</span>
          </div>
          <div className="bg-surface-container p-4 rounded-2xl flex flex-col items-center justify-center border border-outline-variant/10">
            <span className="text-2xl text-tertiary font-display font-bold tabular-nums">
              {currentUser.matchesCount}
            </span>
            <span className="text-xs text-on-surface-variant">Matchs</span>
          </div>
          <div className="bg-surface-container p-4 rounded-2xl flex flex-col items-center justify-center border border-outline-variant/10">
            <span className="text-2xl text-on-surface font-display font-bold tabular-nums">
              {15 + myPosts.length}
            </span>
            <span className="text-xs text-on-surface-variant">Publications</span>
          </div>
        </div>

        {/* Internal Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 scrollbar-none border-b border-surface-container-high">
          {(
            [
              { id: 'about', label: 'À propos & Galerie' },
              { id: 'posts', label: `Publications (${15 + myPosts.length})` },
              { id: 'gallery', label: `Gestion galerie (${currentUser.gallery.length}/6)` },
              { id: 'premium', label: 'Abonnement Premium' },
              { id: 'privacy', label: 'Confidentialité' },
            ] as { id: ProfileTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-full text-sm whitespace-nowrap transition-colors shrink-0 ${
                activeTab === tab.id
                  ? 'bg-secondary-container text-on-secondary-container font-semibold'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Main Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left 2 Columns */}
          <div className="lg:col-span-2 flex flex-col gap-8">
            {activeTab === 'about' && (
              <>
                <div className="bg-surface-container p-6 rounded-2xl flex flex-col gap-6 border border-outline-variant/10">
                  <h2 className="font-display text-lg font-semibold text-on-surface flex items-center gap-2">
                    <span className="material-symbols-outlined text-secondary">info</span>
                    <span>À propos de moi</span>
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="flex flex-col gap-2">
                      <span className="text-xs text-on-surface-variant font-medium">
                        Langues parlées
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {currentUser.languages.map((lang) => (
                          <span
                            key={lang}
                            className="px-3 py-1 bg-surface-container-high rounded-full text-xs text-on-surface"
                          >
                            {lang}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <span className="text-xs text-on-surface-variant font-medium">
                        Type de relation recherchée
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {currentUser.relationshipGoals.map((goal, idx) => (
                          <span
                            key={goal}
                            className={`px-3 py-1 rounded-full text-xs ${
                              idx === 0
                                ? 'bg-tertiary-container text-on-tertiary-container'
                                : 'bg-surface-container-high text-on-surface'
                            }`}
                          >
                            {goal}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <span className="text-xs text-on-surface-variant font-medium">
                      Centres d'intérêt
                    </span>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {currentUser.interests.map((item) => (
                        <span
                          key={item.label}
                          className="px-3.5 py-2 bg-surface-container-high rounded-full text-sm text-on-surface flex items-center gap-1.5"
                        >
                          <span className="material-symbols-outlined text-[16px] text-secondary">
                            {item.icon}
                          </span>
                          <span>{item.label}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Recent Gallery Preview */}
                <div className="bg-surface-container p-6 rounded-2xl flex flex-col gap-5 border border-outline-variant/10">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-semibold text-on-surface flex items-center gap-2">
                      <span className="material-symbols-outlined text-secondary">
                        photo_library
                      </span>
                      <span>Galerie récente</span>
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('gallery')}
                      className="text-sm text-secondary hover:underline font-medium"
                    >
                      Gérer la galerie ({currentUser.gallery.length})
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {currentUser.gallery.map((photo) => (
                      <button
                        key={photo.id}
                        type="button"
                        onClick={() => setLightboxPhoto(photo)}
                        className="relative group aspect-square rounded-xl overflow-hidden cursor-pointer"
                      >
                        <ResilientImage
                          src={photo.url}
                          alt={photo.caption}
                          fallbackIcon="image"
                          className="w-full h-full"
                        />
                        <div className="absolute inset-0 bg-secondary/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <span className="material-symbols-outlined text-on-surface text-2xl bg-surface/80 p-2 rounded-full">
                            visibility
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {activeTab === 'gallery' && (
              <div className="bg-surface-container p-6 rounded-2xl flex flex-col gap-5 border border-secondary/20 shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-lg font-semibold text-on-surface flex items-center gap-2">
                    <span className="material-symbols-outlined text-secondary">
                      photo_library
                    </span>
                    <span>Gestion de la galerie photo</span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => setAddPhotoModalOpen(true)}
                    disabled={currentUser.gallery.length >= 6}
                    className="px-4 py-2 bg-secondary text-on-secondary rounded-full text-sm font-semibold flex items-center gap-1.5 hover:opacity-90 transition-opacity disabled:opacity-40"
                  >
                    <span className="material-symbols-outlined text-[18px]">add</span>
                    <span>Ajouter une photo</span>
                  </button>
                </div>

                <p className="text-xs text-on-surface-variant">
                  Réorganisez vos photos ou définissez la photo principale de votre profil. (
                  <span className="tabular-nums">{currentUser.gallery.length} / 6</span> photos
                  utilisées)
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {currentUser.gallery.map((photo, index) => (
                    <div
                      key={photo.id}
                      className={`relative group aspect-square rounded-2xl overflow-hidden border-2 ${
                        photo.isMain ? 'border-secondary shadow-md' : 'border-outline-variant/40'
                      }`}
                    >
                      <ResilientImage
                        src={photo.url}
                        alt={photo.caption}
                        fallbackIcon="image"
                        className="w-full h-full"
                      />
                      {photo.isMain && (
                        <div className="absolute top-2 left-2 bg-secondary text-on-secondary px-2 py-0.5 rounded-full text-[11px] font-bold">
                          Principale
                        </div>
                      )}
                      <div className="absolute inset-0 bg-surface/75 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-2">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => moveGalleryPhoto(photo.id, 'left')}
                            disabled={index === 0}
                            aria-label="Déplacer à gauche"
                            className="w-8 h-8 rounded-full bg-surface-container text-on-surface flex items-center justify-center hover:bg-surface-bright disabled:opacity-30"
                          >
                            <span className="material-symbols-outlined text-[18px]">
                              arrow_back
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => moveGalleryPhoto(photo.id, 'right')}
                            disabled={index === currentUser.gallery.length - 1}
                            aria-label="Déplacer à droite"
                            className="w-8 h-8 rounded-full bg-surface-container text-on-surface flex items-center justify-center hover:bg-surface-bright disabled:opacity-30"
                          >
                            <span className="material-symbols-outlined text-[18px]">
                              arrow_forward
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteGalleryPhoto(photo.id)}
                            aria-label="Supprimer"
                            className="w-8 h-8 rounded-full bg-error-container text-on-error-container flex items-center justify-center hover:opacity-90"
                          >
                            <span className="material-symbols-outlined text-[18px]">delete</span>
                          </button>
                        </div>
                        {!photo.isMain && (
                          <button
                            type="button"
                            onClick={() => setMainGalleryPhoto(photo.id)}
                            className="px-3 py-1 rounded-full bg-secondary text-on-secondary text-[11px] font-semibold"
                          >
                            Définir principale
                          </button>
                        )}
                      </div>
                    </div>
                  ))}

                  {currentUser.gallery.length < 6 && (
                    <button
                      type="button"
                      onClick={() => setAddPhotoModalOpen(true)}
                      className="aspect-square rounded-2xl border-2 border-dashed border-outline-variant flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-secondary hover:bg-surface-container-high transition-all"
                    >
                      <span className="material-symbols-outlined text-secondary text-3xl">
                        add_photo_alternate
                      </span>
                      <span className="text-xs text-on-surface-variant">Ajouter</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'posts' && (
              <div className="bg-surface-container p-6 rounded-2xl flex flex-col gap-4 border border-outline-variant/10">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold text-on-surface">
                    Mes publications récentes
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActivePage('feed')}
                    className="px-4 py-1.5 bg-secondary text-on-secondary rounded-full text-xs font-semibold"
                  >
                    Nouvelle publication
                  </button>
                </div>
                {myPosts.length === 0 ? (
                  <p className="text-sm text-on-surface-variant py-6 text-center">
                    Vous n'avez pas encore créé de nouvelle publication pendant cette session. Rendez-vous sur l'Accueil pour partager un moment !
                  </p>
                ) : (
                  <div className="flex flex-col gap-3">
                    {myPosts.map((p) => (
                      <div
                        key={p.id}
                        className="p-4 rounded-xl bg-surface-container-low flex flex-col gap-2"
                      >
                        <div className="flex items-center justify-between text-xs text-outline">
                          <span>{p.timestamp}</span>
                          <span>{p.likes} J'aime</span>
                        </div>
                        <p className="text-sm text-on-surface">{p.content}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'premium' && (
              <div className="bg-surface-container p-6 rounded-2xl flex flex-col gap-5 border border-outline-variant/10">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-on-surface">
                      Mon Abonnement Loveora VIP
                    </h2>
                    <p className="text-xs text-on-surface-variant mt-1">
                      {vip.status === 'vip'
                        ? 'Statut VIP complet actif · 2,50 € / mois'
                        : `Essai gratuit actif · ${vip.daysRemaining} jours restants sur 7`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActivePage('vip')}
                    className="px-4 py-2 bg-secondary text-on-secondary rounded-xl text-sm font-semibold"
                  >
                    Gérer l'abonnement
                  </button>
                </div>
                <div className="flex items-center justify-between p-4 rounded-xl bg-surface-container-low">
                  <div>
                    <p className="text-sm font-medium text-on-surface">
                      Renouvellement automatique
                    </p>
                    <p className="text-xs text-on-surface-variant">
                      Annulable à tout moment sans frais
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={toggleAutoRenew}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold ${
                      vip.autoRenew
                        ? 'bg-secondary-container text-on-secondary-container'
                        : 'bg-surface-container-high text-on-surface-variant'
                    }`}
                  >
                    {vip.autoRenew ? 'Activé' : 'Désactivé'}
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'privacy' && (
              <div className="bg-surface-container p-6 rounded-2xl flex flex-col gap-5 border border-outline-variant/10">
                <h2 className="font-display text-lg font-semibold text-on-surface">
                  Paramètres de confidentialité &amp; apparence
                </h2>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-surface-container-low border border-outline-variant/15">
                  <div>
                    <p className="text-sm font-medium text-on-surface">Thème d'affichage</p>
                    <p className="text-xs text-on-surface-variant">
                      Basculer entre le mode sombre et le mode clair
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 bg-surface-container p-1 rounded-xl shrink-0">
                    <button
                      type="button"
                      onClick={() => setTheme('light')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                        theme === 'light'
                          ? 'bg-secondary text-on-secondary font-semibold'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[16px]">light_mode</span>
                      <span>Clair</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTheme('dark')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                        theme === 'dark'
                          ? 'bg-secondary text-on-secondary font-semibold'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[16px]">dark_mode</span>
                      <span>Sombre</span>
                    </button>
                  </div>
                </div>
                <div className="divide-y divide-surface-container-high">
                  <div className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-sm font-medium text-on-surface">Profil Public</p>
                      <p className="text-xs text-on-surface-variant">
                        Visible dans le flux Découvrir
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={currentUser.privacy.publicProfile}
                      onChange={(e) => updatePrivacy({ publicProfile: e.target.checked })}
                      className="w-5 h-5 accent-secondary cursor-pointer"
                    />
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-sm font-medium text-on-surface">Masquer le numéro</p>
                      <p className="text-xs text-on-surface-variant">
                        Masqué pour les non-matchs
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={currentUser.privacy.hidePhone}
                      onChange={(e) => updatePrivacy({ hidePhone: e.target.checked })}
                      className="w-5 h-5 accent-secondary cursor-pointer"
                    />
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-sm font-medium text-on-surface">Notifications push</p>
                      <p className="text-xs text-on-surface-variant">
                        Matchs et messages instantanés
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={currentUser.privacy.pushNotifications}
                      onChange={(e) => updatePrivacy({ pushNotifications: e.target.checked })}
                      className="w-5 h-5 accent-secondary cursor-pointer"
                    />
                  </div>
                </div>
                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={resetDemoData}
                    className="px-4 py-2 rounded-xl bg-surface-container-high hover:bg-surface-bright text-xs text-on-surface-variant"
                  >
                    Réinitialiser les données de démo
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right 1 Column: Sidebar Panels */}
          <div className="flex flex-col gap-6">
            {/* Premium Status Card */}
            <div className="bg-gradient-to-br from-secondary-container/40 to-tertiary-container/30 border border-secondary/20 p-5 rounded-2xl flex flex-col gap-4 shadow-xl">
              <div className="flex items-center justify-between">
                <span className="text-sm text-tertiary font-semibold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[18px]">bolt</span>
                  <span>Loveora VIP</span>
                </span>
                <span className="text-xs bg-tertiary text-on-tertiary px-2.5 py-0.5 rounded-full font-semibold tabular-nums">
                  {vip.daysRemaining} jours restants
                </span>
              </div>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Profitez de l'expérience complète Loveora pour débloquer les messages illimités et voir qui vous a liké.
              </p>
              <button
                type="button"
                onClick={() => setActivePage('payment')}
                className="w-full py-2.5 bg-secondary text-on-secondary rounded-xl text-sm font-display font-semibold hover:opacity-90 transition-opacity shadow-lg shadow-secondary/20 flex items-center justify-center gap-1.5"
              >
                <span>Passer VIP (2,50 € / mois)</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>
            </div>

            {/* Quick Privacy Settings */}
            <div className="bg-surface-container p-5 rounded-2xl flex flex-col gap-3 border border-outline-variant/10">
              <h3 className="font-display text-base font-semibold text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-[20px]">lock</span>
                <span>Confidentialité rapide</span>
              </h3>
              <label className="flex items-center justify-between py-2 border-b border-surface-container-high cursor-pointer">
                <div className="flex flex-col">
                  <span className="text-sm text-on-surface font-medium">Profil Public</span>
                  <span className="text-xs text-on-surface-variant">Visible dans Découvrir</span>
                </div>
                <input
                  type="checkbox"
                  checked={currentUser.privacy.publicProfile}
                  onChange={(e) => updatePrivacy({ publicProfile: e.target.checked })}
                  className="w-4 h-4 accent-secondary"
                />
              </label>
              <label className="flex items-center justify-between py-2 border-b border-surface-container-high cursor-pointer">
                <div className="flex flex-col">
                  <span className="text-sm text-on-surface font-medium">Masquer le numéro</span>
                  <span className="text-xs text-on-surface-variant">Masqué pour non-matchs</span>
                </div>
                <input
                  type="checkbox"
                  checked={currentUser.privacy.hidePhone}
                  onChange={(e) => updatePrivacy({ hidePhone: e.target.checked })}
                  className="w-4 h-4 accent-secondary"
                />
              </label>
              <label className="flex items-center justify-between py-2 cursor-pointer">
                <div className="flex flex-col">
                  <span className="text-sm text-on-surface font-medium">Notifications push</span>
                  <span className="text-xs text-on-surface-variant">Matchs et messages</span>
                </div>
                <input
                  type="checkbox"
                  checked={currentUser.privacy.pushNotifications}
                  onChange={(e) => updatePrivacy({ pushNotifications: e.target.checked })}
                  className="w-4 h-4 accent-secondary"
                />
              </label>
            </div>

            {/* Payment History */}
            <div className="bg-surface-container p-5 rounded-2xl flex flex-col gap-3 border border-outline-variant/10">
              <h3 className="font-display text-base font-semibold text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-[20px]">
                  receipt_long
                </span>
                <span>Historique des paiements</span>
              </h3>
              <div className="flex flex-col gap-2.5">
                {transactions.slice(0, 3).map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between p-3 bg-surface-container-high rounded-xl"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container shrink-0">
                        <span className="material-symbols-outlined text-[16px]">
                          {tx.status.startsWith('Actif') ? 'check' : 'history'}
                        </span>
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-xs text-on-surface font-medium truncate">
                          {tx.label}
                        </span>
                        <span className="text-[11px] text-on-surface-variant tabular-nums">
                          {tx.date} · {tx.amount}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded-full shrink-0 ${
                        tx.status.startsWith('Actif')
                          ? 'text-tertiary bg-tertiary-container'
                          : 'text-on-surface-variant'
                      }`}
                    >
                      {tx.status.startsWith('Actif') ? 'Actif' : 'Terminé'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {editModalOpen && (
        <div
          className="fixed inset-0 z-[75] bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setEditModalOpen(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveProfile}
            className="w-full max-w-lg rounded-2xl bg-surface-container-high p-6 shadow-2xl border border-outline-variant/20 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-on-surface">
                Modifier mon profil
              </h3>
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="text-outline hover:text-on-surface"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="text-xs text-on-surface-variant mb-1 block">Nom complet</label>
                <input
                  value={editForm.name}
                  onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full bg-surface-container text-on-surface px-3.5 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
                />
              </div>
              <div>
                <label className="text-xs text-on-surface-variant mb-1 block">Âge</label>
                <input
                  type="number"
                  min={18}
                  max={99}
                  value={editForm.age}
                  onChange={(e) => setEditForm((f) => ({ ...f, age: Number(e.target.value) }))}
                  className="w-full bg-surface-container text-on-surface px-3.5 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-on-surface-variant mb-1 block">
                Pays de résidence (Afrique &amp; Europe)
              </label>
              <CountryPicker
                value={editForm.countryCode}
                onChange={(code) => {
                  const info = getCountryByCode(code);
                  setEditForm((f) => ({
                    ...f,
                    countryCode: code,
                    city: info ? `${info.cities[0]}, ${info.nameFr}` : f.city,
                  }));
                }}
                allowScopePresets={false}
                fullWidth
                ariaLabel="Pays de résidence"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-on-surface-variant mb-1 block">Ville actuelle</label>
                <input
                  value={editForm.city}
                  onChange={(e) => setEditForm((f) => ({ ...f, city: e.target.value }))}
                  className="w-full bg-surface-container text-on-surface px-3.5 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
                />
              </div>
              <div>
                <label className="text-xs text-on-surface-variant mb-1 block">Originaire de</label>
                <input
                  value={editForm.originCity}
                  onChange={(e) => setEditForm((f) => ({ ...f, originCity: e.target.value }))}
                  className="w-full bg-surface-container text-on-surface px-3.5 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-on-surface-variant mb-1 block">Biographie</label>
              <textarea
                rows={3}
                value={editForm.bio}
                onChange={(e) => setEditForm((f) => ({ ...f, bio: e.target.value }))}
                className="w-full bg-surface-container text-on-surface p-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-secondary resize-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-surface-container text-on-surface text-sm"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-secondary text-on-secondary text-sm font-semibold"
              >
                Enregistrer
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Photo Modal */}
      {addPhotoModalOpen && (
        <div
          className="fixed inset-0 z-[75] bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setAddPhotoModalOpen(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              if (!newPhotoUrl.trim()) {
                pushToast('Veuillez importer un fichier ou saisir une URL.', 'warning');
                return;
              }
              addGalleryPhoto(newPhotoUrl.trim(), newPhotoCaption.trim());
              setNewPhotoUrl('');
              setNewPhotoCaption('');
              setAddPhotoModalOpen(false);
            }}
            className="w-full max-w-md rounded-2xl bg-surface-container-high p-6 shadow-2xl border border-outline-variant/20 flex flex-col gap-4"
          >
            <h3 className="font-display text-lg font-semibold text-on-surface">
              Ajouter une photo à la galerie
            </h3>
            <input
              ref={galleryFileRef}
              type="file"
              accept="image/*"
              onChange={handleGalleryFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => galleryFileRef.current?.click()}
              className="py-3 px-4 rounded-xl border border-dashed border-secondary/60 bg-surface-container text-sm text-secondary font-medium hover:bg-surface-container-highest"
            >
              Importer une image depuis votre appareil
            </button>
            <input
              type="text"
              value={newPhotoUrl}
              onChange={(e) => setNewPhotoUrl(e.target.value)}
              placeholder="Ou coller l'URL d'une image..."
              className="bg-surface-container text-on-surface px-3.5 py-2.5 rounded-xl text-sm focus:outline-none"
            />
            <input
              type="text"
              value={newPhotoCaption}
              onChange={(e) => setNewPhotoCaption(e.target.value)}
              placeholder="Légende de la photo..."
              className="bg-surface-container text-on-surface px-3.5 py-2.5 rounded-xl text-sm focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAddPhotoModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-surface-container text-on-surface text-sm"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-secondary text-on-secondary text-sm font-semibold"
              >
                Ajouter
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-[80] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-xl w-full rounded-2xl overflow-hidden bg-surface-container-high shadow-2xl"
          >
            <div className="h-[60vh]">
              <ResilientImage
                src={lightboxPhoto.url}
                alt={lightboxPhoto.caption}
                fallbackIcon="image"
                className="w-full h-full"
              />
            </div>
            <div className="p-4 flex items-center justify-between">
              <span className="text-sm text-on-surface">{lightboxPhoto.caption}</span>
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                className="px-3 py-1.5 rounded-lg bg-surface-container text-xs text-on-surface"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
