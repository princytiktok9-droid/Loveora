import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  MapCameraChangedEvent,
  Pin,
  useAdvancedMarkerRef,
  useApiIsLoaded,
  useApiLoadingStatus,
  APILoadingStatus,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { useLoveora } from '../../context/LoveoraContext';
import {
  ALL_COUNTRIES,
  getCountryByCode,
  getTargetCityByScope,
  matchesCountryScope,
} from '../../data/countries';
import { COUNTRY_COORDINATES, getScopeCenter } from '../../data/countryCoordinates';
import { GroundedPlace, MeetupSpot } from '../../types/loveora';
import { CountryPicker } from '../CountryPicker';
import { SearchGroundingCard } from '../SearchGroundingCard';

const MAPS_ATTRIBUTION_IDS = ['gmp_mcp_codeassist_v1_aistudio'];

interface MapPinItem {
  id: string;
  kind: 'hub' | 'grounded' | 'saved' | 'user';
  title: string;
  subtitle: string;
  lat: number;
  lng: number;
  uri?: string;
  countryCode?: string;
  memberCount?: number;
}

const MarkerWithInfo: React.FC<{
  item: MapPinItem;
  isSelected: boolean;
  onSelect: (id: string | null) => void;
  onDiscoverCountry?: (countryCode: string) => void;
}> = ({ item, isSelected, onSelect, onDiscoverCountry }) => {
  const [markerRef, marker] = useAdvancedMarkerRef();

  const pinStyle =
    item.kind === 'grounded'
      ? { background: '#0284c7', borderColor: '#bae6fd', glyphColor: '#ffffff' }
      : item.kind === 'saved'
        ? { background: '#10b981', borderColor: '#a7f3d0', glyphColor: '#ffffff' }
        : item.kind === 'user'
          ? { background: '#f59e0b', borderColor: '#fde68a', glyphColor: '#1e293b' }
          : { background: '#1d4ed8', borderColor: '#93c5fd', glyphColor: '#ffffff' };

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: item.lat, lng: item.lng }}
        title={item.title}
        onClick={() => onSelect(isSelected ? null : item.id)}
      >
        <Pin
          background={pinStyle.background}
          borderColor={pinStyle.borderColor}
          glyphColor={pinStyle.glyphColor}
          scale={isSelected ? 1.25 : 1}
        />
      </AdvancedMarker>
      {isSelected && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={270}
          onCloseClick={() => onSelect(null)}
        >
          <div className="p-1 text-slate-900 space-y-1.5">
            <p className="font-bold text-sm leading-snug">{item.title}</p>
            <p className="text-xs text-slate-600">{item.subtitle}</p>
            {typeof item.memberCount === 'number' && (
              <p className="text-xs font-semibold text-blue-700">
                {item.memberCount} profil(s) LOVEORA actifs
              </p>
            )}
            <div className="flex flex-wrap gap-2 pt-1">
              {item.uri && (
                <a
                  href={item.uri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
                >
                  Ouvrir dans Google Maps ↗
                </a>
              )}
              {item.kind === 'hub' && item.countryCode && onDiscoverCountry && (
                <button
                  type="button"
                  onClick={() => onDiscoverCountry(item.countryCode!)}
                  className="text-xs font-semibold text-blue-700 hover:underline"
                >
                  Voir les profils →
                </button>
              )}
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

interface InteractiveMapContentProps {
  center: { lat: number; lng: number };
  zoom: number;
  pins: MapPinItem[];
  groundedPlaces: GroundedPlace[];
  searchAreaLabel: string;
  onResolvedCoords: (uri: string, coords: { lat: number; lng: number; address?: string }) => void;
  onDiscoverCountry: (countryCode: string) => void;
}

const InteractiveMapContent: React.FC<InteractiveMapContentProps> = ({
  center,
  zoom,
  pins,
  groundedPlaces,
  searchAreaLabel,
  onResolvedCoords,
  onDiscoverCountry,
}) => {
  const isLoaded = useApiIsLoaded();
  const loadingStatus = useApiLoadingStatus();
  const placesLib = useMapsLibrary('places');
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
  const [camera, setCamera] = useState<{ center: { lat: number; lng: number }; zoom: number }>({
    center,
    zoom,
  });
  const resolvedUrisRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    setCamera({ center, zoom });
  }, [center.lat, center.lng, zoom]);

  // Optionally resolve exact coordinates of grounded places via modern Places API New (Place.searchByText)
  useEffect(() => {
    if (!placesLib || !placesLib.Place || groundedPlaces.length === 0) return;

    let cancelled = false;
    const resolvePlaces = async () => {
      const targets = groundedPlaces
        .filter((p) => p.lat === undefined && !resolvedUrisRef.current.has(p.uri))
        .slice(0, 5);

      for (const place of targets) {
        if (cancelled) break;
        resolvedUrisRef.current.add(place.uri);
        try {
          const { places } = await placesLib.Place.searchByText({
            textQuery: `${place.title} ${searchAreaLabel}`.trim(),
            fields: ['displayName', 'location', 'formattedAddress'],
            maxResultCount: 1,
          });
          const first = places?.[0];
          const loc = first?.location;
          if (!cancelled && loc) {
            onResolvedCoords(place.uri, {
              lat: typeof loc.lat === 'function' ? loc.lat() : Number(loc.lat),
              lng: typeof loc.lng === 'function' ? loc.lng() : Number(loc.lng),
              address: first.formattedAddress ?? undefined,
            });
          }
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : String(err);
          if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') || msg.includes('OVER_QUERY_LIMIT')) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
            break;
          }
        }
      }
    };

    void resolvePlaces();
    return () => {
      cancelled = true;
    };
  }, [placesLib, groundedPlaces, searchAreaLabel, onResolvedCoords]);

  const handleCameraChange = useCallback((ev: MapCameraChangedEvent) => {
    setCamera({
      center: ev.detail.center,
      zoom: ev.detail.zoom,
    });
  }, []);

  if (loadingStatus === APILoadingStatus.FAILED || loadingStatus === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="h-[440px] lg:h-[520px] w-full rounded-3xl bg-surface-container-high border border-outline-variant/25 flex flex-col items-center justify-center p-6 text-center gap-3">
        <span className="material-symbols-outlined text-4xl text-amber-400">map</span>
        <p className="font-display font-semibold text-on-surface">
          Chargement Google Maps interrompu
        </p>
        <p className="text-sm text-on-surface-variant max-w-md">
          Vérifiez la clé API Google Maps Platform ou utilisez les liens Google Maps directs dans la
          colonne de recherche ci-contre.
        </p>
      </div>
    );
  }

  return (
    <div className="relative h-[440px] lg:h-[520px] w-full rounded-3xl overflow-hidden border border-outline-variant/20 shadow-xl bg-surface-container">
      {!isLoaded && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-surface-container/80 backdrop-blur-sm">
          <div className="flex items-center gap-2.5 text-sm font-medium text-on-surface">
            <span className="material-symbols-outlined animate-spin text-secondary">
              progress_activity
            </span>
            <span>Chargement de la carte Google Maps…</span>
          </div>
        </div>
      )}
      <GoogleMap
        mapId="DEMO_MAP_ID"
        internalUsageAttributionIds={MAPS_ATTRIBUTION_IDS}
        center={camera.center}
        zoom={camera.zoom}
        onCameraChanged={handleCameraChange}
        gestureHandling="greedy"
        disableDefaultUI={false}
        style={{ width: '100%', height: '100%' }}
      >
        {pins.map((pin) => (
          <MarkerWithInfo
            key={pin.id}
            item={pin}
            isSelected={selectedPinId === pin.id}
            onSelect={setSelectedPinId}
            onDiscoverCountry={onDiscoverCountry}
          />
        ))}
      </GoogleMap>
    </div>
  );
};

export const MapPage: React.FC = () => {
  const {
    selectedCountry,
    setSelectedCountry,
    setActivePage,
    discoverProfiles,
    savedMeetupSpots,
    saveMeetupSpot,
    deleteMeetupSpot,
    firebaseUser,
    signInWithGoogle,
    pushToast,
  } = useLoveora();

  const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  const [queryText, setQueryText] = useState('Cafés chaleureux et terrasses pour un premier rendez-vous');
  const [loadingGrounding, setLoadingGrounding] = useState(false);
  const [groundingError, setGroundingError] = useState<string | null>(null);
  const [groundedAnswer, setGroundedAnswer] = useState<string>('');
  const [groundedPlaces, setGroundedPlaces] = useState<GroundedPlace[]>([]);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);

  const scopeInfo = useMemo(() => {
    if (selectedCountry === 'ALL' || selectedCountry.startsWith('CONTINENT:')) {
      const center = getScopeCenter(selectedCountry);
      return {
        city: '',
        countryName:
          selectedCountry === 'CONTINENT:Africa'
            ? 'Afrique'
            : selectedCountry === 'CONTINENT:Europe'
              ? 'Europe'
              : 'Europe & Afrique',
        countryCode: 'FR',
        center: { lat: center.lat, lng: center.lng },
        zoom: center.zoom,
      };
    }
    const targetCity = getTargetCityByScope(selectedCountry);
    if (targetCity) {
      const country = getCountryByCode(targetCity.countryCode);
      const center = getScopeCenter(selectedCountry);
      return {
        city: targetCity.city,
        countryName: country?.nameFr ?? targetCity.city,
        countryCode: targetCity.countryCode,
        center: { lat: center.lat, lng: center.lng },
        zoom: center.zoom,
      };
    }
    const country = getCountryByCode(selectedCountry);
    const center = getScopeCenter(selectedCountry);
    return {
      city: country?.cities[0] ?? '',
      countryName: country?.nameFr ?? '',
      countryCode: country?.code ?? 'FR',
      center: { lat: center.lat, lng: center.lng },
      zoom: center.zoom,
    };
  }, [selectedCountry]);

  const activeCenter = userLocation ?? scopeInfo.center;
  const activeZoom = userLocation ? 13 : scopeInfo.zoom;

  const toggleGeolocation = () => {
    if (userLocation) {
      setUserLocation(null);
      pushToast('Partage de position désactivé.', 'info');
      return;
    }
    if (!navigator.geolocation) {
      pushToast('La géolocalisation n’est pas prise en charge par ce navigateur.', 'warning');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setLocating(false);
        pushToast('Carte centrée sur votre position actuelle.', 'success');
      },
      () => {
        setLocating(false);
        pushToast('Autorisation de géolocalisation refusée ou indisponible.', 'warning');
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  };

  const handleSearchGrounding = async (customQuery?: string) => {
    const q = (customQuery ?? queryText).trim();
    if (!q) {
      pushToast('Saisissez un type de lieu à rechercher.', 'warning');
      return;
    }
    if (customQuery) setQueryText(customQuery);
    setLoadingGrounding(true);
    setGroundingError(null);

    try {
      const res = await fetch('/api/maps-grounding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: q,
          city: scopeInfo.city || (selectedCountry === 'ALL' ? 'Paris' : ''),
          countryName: scopeInfo.countryName,
          lat: activeCenter.lat,
          lng: activeCenter.lng,
        }),
      });
      const data = (await res.json()) as {
        answer?: string;
        places?: GroundedPlace[];
        error?: string;
      };
      if (!res.ok) {
        if (res.status === 429) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        throw new Error(data.error || 'Erreur lors de la recherche de lieux.');
      }
      setGroundedAnswer(data.answer ?? '');
      setGroundedPlaces(Array.isArray(data.places) ? data.places : []);
    } catch (err) {
      setGroundingError(
        err instanceof Error ? err.message : 'Impossible de joindre le service Maps Grounding.'
      );
    } finally {
      setLoadingGrounding(false);
    }
  };

  const handleResolvedCoords = useCallback(
    (uri: string, coords: { lat: number; lng: number; address?: string }) => {
      setGroundedPlaces((prev) =>
        prev.map((p) =>
          p.uri === uri
            ? { ...p, lat: coords.lat, lng: coords.lng, address: coords.address ?? p.address }
            : p
        )
      );
    },
    []
  );

  // Build pins from LOVEORA hubs, saved spots, grounded spots, and opt-in user location
  const mapPins = useMemo<MapPinItem[]>(() => {
    const list: MapPinItem[] = [];

    // Hubs for matching countries (cap at 30 hubs on global map for clarity)
    const matchingCountries = ALL_COUNTRIES.filter((c) =>
      matchesCountryScope(c.code, selectedCountry)
    ).slice(0, selectedCountry === 'ALL' || selectedCountry.startsWith('CONTINENT:') ? 26 : 5);

    for (const c of matchingCountries) {
      const coords = COUNTRY_COORDINATES[c.code];
      if (!coords) continue;
      const count = discoverProfiles.filter((p) => p.countryCode === c.code).length;
      list.push({
        id: `hub-${c.code}`,
        kind: 'hub',
        title: `${c.flag} ${c.cities[0] ?? c.nameFr}`,
        subtitle: `${c.nameFr} · ${c.subRegion}`,
        lat: coords.lat,
        lng: coords.lng,
        countryCode: c.code,
        memberCount: count,
      });
    }

    for (const gp of groundedPlaces) {
      if (typeof gp.lat === 'number' && typeof gp.lng === 'number') {
        list.push({
          id: `gp-${gp.uri}`,
          kind: 'grounded',
          title: gp.title,
          subtitle: gp.address || 'Lieu recommandé via Google Maps Grounding',
          lat: gp.lat,
          lng: gp.lng,
          uri: gp.uri,
        });
      }
    }

    for (const spot of savedMeetupSpots) {
      if (typeof spot.lat === 'number' && typeof spot.lng === 'number') {
        list.push({
          id: `saved-${spot.id}`,
          kind: 'saved',
          title: spot.title,
          subtitle: spot.address || `${spot.city ?? ''} (Lieu sauvegardé)`.trim(),
          lat: spot.lat,
          lng: spot.lng,
          uri: spot.mapsUri,
        });
      }
    }

    if (userLocation) {
      list.push({
        id: 'user-pos',
        kind: 'user',
        title: 'Votre position actuelle',
        subtitle: 'Position partagée localement (révocable)',
        lat: userLocation.lat,
        lng: userLocation.lng,
      });
    }

    return list;
  }, [selectedCountry, discoverProfiles, groundedPlaces, savedMeetupSpots, userLocation]);

  const quickIdeas = [
    'Cafés romantiques et terrasses calmes',
    'Restaurants tendance pour un premier dîner',
    'Galeries d’art et balades culturelles',
    'Rooftops et salons de thé panoramiques',
  ];

  const handleSaveSpot = (place: GroundedPlace) => {
    void saveMeetupSpot({
      title: place.title,
      address: place.address,
      mapsUri: place.uri,
      placeId: place.placeId,
      lat: place.lat,
      lng: place.lng,
      city: scopeInfo.city || scopeInfo.countryName,
      countryCode: scopeInfo.countryCode,
    });
  };

  const isSavedSpot = (uri: string) => savedMeetupSpots.some((s: MeetupSpot) => s.mapsUri === uri);

  const handleDiscoverCountry = useCallback(
    (code: string) => {
      setSelectedCountry(code);
      setActivePage('discover');
    },
    [setSelectedCountry, setActivePage]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-surface-container rounded-3xl p-6 border border-outline-variant/15">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-secondary">
            <span className="material-symbols-outlined text-[18px]">location_on</span>
            <span>Carte Interactive & Rendez-vous LOVEORA</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-on-surface">
            Explorer les villes & idées de rendez-vous
          </h1>
          <p className="text-sm text-on-surface-variant max-w-2xl">
            Parcourez les communautés LOVEORA en Afrique et en Europe, puis trouvez des cafés,
            restaurants ou lieux culturels réels grâce à Google Maps.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <CountryPicker
            value={selectedCountry}
            onChange={(val) => {
              setSelectedCountry(val);
              setUserLocation(null);
            }}
            allowScopePresets
            ariaLabel="Centrer la carte sur un pays ou continent"
          />
          <button
            type="button"
            onClick={toggleGeolocation}
            disabled={locating}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-colors ${
              userLocation
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-400'
                : 'bg-surface-container-high border-outline-variant/25 text-on-surface hover:bg-surface-container-highest'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">
              {userLocation ? 'location_off' : 'my_location'}
            </span>
            <span>
              {locating
                ? 'Localisation…'
                : userLocation
                  ? 'Couper ma position'
                  : 'Utiliser ma position'}
            </span>
          </button>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Google Map Column */}
        <div className="xl:col-span-7 space-y-4">
          {mapsApiKey ? (
            <APIProvider apiKey={mapsApiKey} language="fr" libraries={['places', 'marker']}>
              <InteractiveMapContent
                center={activeCenter}
                zoom={activeZoom}
                pins={mapPins}
                groundedPlaces={groundedPlaces}
                searchAreaLabel={[scopeInfo.city, scopeInfo.countryName].filter(Boolean).join(', ')}
                onResolvedCoords={handleResolvedCoords}
                onDiscoverCountry={handleDiscoverCountry}
              />
            </APIProvider>
          ) : (
            <div className="h-[440px] lg:h-[520px] w-full rounded-3xl bg-surface-container-high border border-outline-variant/25 flex flex-col items-center justify-center p-6 text-center gap-3">
              <span className="material-symbols-outlined text-4xl text-secondary">public</span>
              <h2 className="font-display text-lg font-semibold text-on-surface">
                Clé Google Maps Platform requise côté client
              </h2>
              <p className="text-sm text-on-surface-variant max-w-md">
                Configurez <code className="font-mono text-secondary">VITE_GOOGLE_MAPS_API_KEY</code>{' '}
                pour afficher la carte interactive. La recherche de lieux Google Maps reste utilisable
                dans le panneau ci-contre.
              </p>
            </div>
          )}

          {/* Map Legend */}
          <div className="flex flex-wrap items-center gap-4 px-4 py-3 rounded-2xl bg-surface-container border border-outline-variant/15 text-xs text-on-surface-variant">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-blue-700 inline-block" />
              Communautés LOVEORA
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-sky-600 inline-block" />
              Lieux trouvés (Maps Grounding)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" />
              Lieux sauvegardés
            </span>
            {userLocation && (
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-amber-500 inline-block" />
                Votre position
              </span>
            )}
          </div>
        </div>

        {/* Gemini Maps Grounding + Saved Spots Column */}
        <div className="xl:col-span-5 space-y-5">
          {/* Maps Grounding Search Card */}
          <div className="rounded-3xl bg-surface-container border border-outline-variant/15 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary">travel_explore</span>
                <span>Trouver un lieu de rendez-vous</span>
              </h2>
              <span className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-secondary-container text-on-secondary-container">
                {scopeInfo.city || scopeInfo.countryName}
              </span>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleSearchGrounding();
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                maxLength={300}
                placeholder="Ex: Café calme près du centre, restaurant rooftop…"
                className="flex-1 bg-surface-container-high text-on-surface px-4 py-2.5 rounded-xl text-sm border border-outline-variant/20 placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-secondary"
              />
              <button
                type="submit"
                disabled={loadingGrounding}
                className="px-4 py-2.5 rounded-xl bg-secondary text-on-secondary text-sm font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity shrink-0 flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {loadingGrounding ? 'progress_activity' : 'search'}
                </span>
                <span>{loadingGrounding ? 'Recherche…' : 'Chercher'}</span>
              </button>
            </form>

            {/* Quick Idea Buttons */}
            <div className="flex flex-wrap gap-2">
              {quickIdeas.map((idea) => (
                <button
                  key={idea}
                  type="button"
                  onClick={() => void handleSearchGrounding(idea)}
                  className="text-xs px-3 py-1.5 rounded-lg bg-surface-container-high hover:bg-secondary-container/40 text-on-surface-variant hover:text-on-surface border border-outline-variant/15 transition-colors text-left"
                >
                  {idea}
                </button>
              ))}
            </div>

            {groundingError && (
              <div className="p-3.5 rounded-2xl bg-error-container/80 text-on-error-container text-xs flex items-start gap-2">
                <span className="material-symbols-outlined text-[18px] shrink-0">error</span>
                <span>{groundingError}</span>
              </div>
            )}

            {groundedAnswer && (
              <div className="p-4 rounded-2xl bg-surface-container-high border border-outline-variant/15 text-sm text-on-surface leading-relaxed whitespace-pre-line">
                {groundedAnswer}
              </div>
            )}

            {/* Grounded Google Maps Places & Citations */}
            {groundedPlaces.length > 0 && (
              <div className="space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-outline">
                  Sources vérifiées Google Maps ({groundedPlaces.length})
                </p>
                <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                  {groundedPlaces.map((place) => {
                    const alreadySaved = isSavedSpot(place.uri);
                    return (
                      <div
                        key={place.uri}
                        className="p-3.5 rounded-2xl bg-surface-container-high border border-outline-variant/20 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <a
                              href={place.uri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-semibold text-sm text-secondary hover:underline inline-flex items-center gap-1"
                            >
                              <span className="truncate">{place.title}</span>
                              <span className="material-symbols-outlined text-[15px] shrink-0">
                                open_in_new
                              </span>
                            </a>
                            {place.address && (
                              <p className="text-xs text-on-surface-variant mt-0.5">
                                {place.address}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            disabled={alreadySaved}
                            onClick={() => handleSaveSpot(place)}
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold shrink-0 flex items-center gap-1 transition-colors ${
                              alreadySaved
                                ? 'bg-emerald-500/15 text-emerald-400 cursor-default'
                                : 'bg-secondary-container text-on-secondary-container hover:opacity-90'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[15px]">
                              {alreadySaved ? 'bookmark_added' : 'bookmark_add'}
                            </span>
                            <span>{alreadySaved ? 'Enregistré' : 'Sauver'}</span>
                          </button>
                        </div>

                        {place.reviewSnippets.length > 0 && (
                          <div className="space-y-1 pt-1 border-t border-outline-variant/15">
                            {place.reviewSnippets.map((snippet, idx) => (
                              <p key={idx} className="text-xs italic text-on-surface-variant">
                                « {snippet} »
                              </p>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Saved Meetup Spots Card (Firestore Synced) */}
          <div className="rounded-3xl bg-surface-container border border-outline-variant/15 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-emerald-400">bookmarks</span>
                <span>Carnet de rendez-vous ({savedMeetupSpots.length})</span>
              </h2>
              {!firebaseUser && (
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="text-xs font-semibold text-secondary hover:underline"
                >
                  Sync Google
                </button>
              )}
            </div>

            {savedMeetupSpots.length === 0 ? (
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Aucun lieu enregistré pour l’instant. Lancez une recherche ci-dessus puis cliquez sur{' '}
                <strong>Sauver</strong> pour conserver vos endroits favoris.
              </p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {savedMeetupSpots.map((spot) => (
                  <div
                    key={spot.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-surface-container-high border border-outline-variant/15"
                  >
                    <div className="min-w-0">
                      <a
                        href={spot.mapsUri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium text-on-surface hover:text-secondary truncate block"
                      >
                        {spot.title}
                      </a>
                      <p className="text-xs text-outline truncate">
                        {spot.address || spot.city || spot.countryCode}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void deleteMeetupSpot(spot.id)}
                      aria-label={`Supprimer ${spot.title}`}
                      className="p-1.5 rounded-lg text-outline hover:text-error hover:bg-error-container/30 transition-colors shrink-0"
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <SearchGroundingCard compact />
        </div>
      </div>
    </div>
  );
};
