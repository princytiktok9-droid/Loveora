import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AFRICAN_COUNTRIES,
  ALL_COUNTRIES,
  EUROPEAN_COUNTRIES,
  getScopeLabel,
  TARGET_CITIES,
} from '../data/countries';
import { CountryCode, CountryInfo } from '../types/loveora';

type ContinentTab = 'ALL' | 'Africa' | 'Europe';

interface CountryPickerProps {
  value: CountryCode;
  onChange: (code: CountryCode) => void;
  allowScopePresets?: boolean;
  compact?: boolean;
  fullWidth?: boolean;
  responsiveMobile?: boolean;
  ariaLabel?: string;
}

export const CountryPicker: React.FC<CountryPickerProps> = ({
  value,
  onChange,
  allowScopePresets = true,
  compact = false,
  fullWidth = false,
  responsiveMobile = false,
  ariaLabel = 'Sélectionner une région, un pays ou une ville cible',
}) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [continentTab, setContinentTab] = useState<ContinentTab>('ALL');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => searchInputRef.current?.focus(), 20);
    }
  }, [open]);

  const currentScope = getScopeLabel(value);

  const matchingTargetCities = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return TARGET_CITIES;
    return TARGET_CITIES.filter(
      (tc) =>
        tc.city.toLowerCase().includes(q) || tc.regionLabel.toLowerCase().includes(q)
    );
  }, [search]);

  const filteredCountries = useMemo<CountryInfo[]>(() => {
    const base =
      continentTab === 'Africa'
        ? AFRICAN_COUNTRIES
        : continentTab === 'Europe'
          ? EUROPEAN_COUNTRIES
          : ALL_COUNTRIES;

    const q = search.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (c) =>
        c.nameFr.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.subRegion.toLowerCase().includes(q) ||
        c.cities.some((city) => city.toLowerCase().includes(q))
    );
  }, [continentTab, search]);

  const handleSelect = (code: CountryCode) => {
    onChange(code);
    setOpen(false);
    setSearch('');
  };

  return (
    <div ref={containerRef} className={`relative ${fullWidth ? 'w-full' : 'inline-block'}`}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        title={`Région / Ville active : ${currentScope.label}`}
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center justify-between gap-1.5 sm:gap-2 transition-colors focus:outline-none focus:ring-2 focus:ring-secondary whitespace-nowrap ${
          fullWidth
            ? 'w-full bg-surface-container text-on-surface px-3.5 py-2.5 rounded-xl text-sm border border-outline-variant/20 hover:bg-surface-container-high'
            : compact
              ? 'bg-surface-container-high px-3.5 py-2 rounded-full text-on-surface text-xs font-medium hover:bg-surface-container-highest'
              : 'bg-surface-container px-2.5 sm:px-3.5 py-2 rounded-full border border-outline-variant/15 text-on-surface text-xs sm:text-sm font-medium hover:bg-surface-container-high'
        }`}
      >
        <span className="flex items-center gap-1.5 min-w-0">
          <span className="text-base leading-none shrink-0">{currentScope.flag}</span>
          <span
            className={`truncate ${
              responsiveMobile ? 'hidden sm:inline max-w-[140px]' : ''
            }`}
          >
            {currentScope.label}
          </span>
        </span>
        <span className="material-symbols-outlined text-[18px] text-outline shrink-0">
          {open ? 'expand_less' : 'expand_more'}
        </span>
      </button>

      {open && (
        <div
          className={`absolute z-[90] mt-2 rounded-2xl bg-surface-container-high border border-outline-variant/25 shadow-2xl overflow-hidden ${
            fullWidth ? 'left-0 right-0' : 'right-0 w-80 sm:w-96'
          }`}
        >
          {/* Search Input */}
          <div className="p-3 border-b border-outline-variant/15">
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]">
                search
              </span>
              <input
                ref={searchInputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher une ville cible ou un pays..."
                className="w-full bg-surface-container text-on-surface pl-9 pr-8 py-2 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-secondary placeholder:text-outline"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Effacer"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface"
                >
                  <span className="material-symbols-outlined text-[16px]">close</span>
                </button>
              )}
            </div>

            {/* Continent Tabs */}
            <div className="flex items-center gap-1.5 mt-2.5">
              {(
                [
                  { id: 'ALL', label: `Tous (${ALL_COUNTRIES.length})` },
                  { id: 'Africa', label: `Afrique (${AFRICAN_COUNTRIES.length})` },
                  { id: 'Europe', label: `Europe (${EUROPEAN_COUNTRIES.length})` },
                ] as { id: ContinentTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setContinentTab(tab.id)}
                  className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap tabular-nums ${
                    continentTab === tab.id
                      ? 'bg-secondary-container text-on-secondary-container font-semibold'
                      : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Target Cities Quick Select (Paris, Douala, Abidjan, Dakar, Montréal) */}
          {allowScopePresets && matchingTargetCities.length > 0 && (
            <div className="px-3 py-2.5 border-b border-outline-variant/15 bg-surface-container/35">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-outline mb-2">
                Villes cibles
              </p>
              <div className="flex flex-wrap gap-1.5">
                {matchingTargetCities.map((tc) => {
                  const isSelected = value === tc.code;
                  return (
                    <button
                      key={tc.code}
                      type="button"
                      onClick={() => handleSelect(tc.code)}
                      title={tc.regionLabel}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                        isSelected
                          ? 'bg-secondary text-on-secondary font-semibold shadow-sm'
                          : 'bg-surface-container text-on-surface hover:bg-surface-container-highest border border-outline-variant/15'
                      }`}
                    >
                      <span>{tc.flag}</span>
                      <span>{tc.city}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quick Region Presets */}
          {allowScopePresets && !search.trim() && (
            <div className="p-2 border-b border-outline-variant/15 grid grid-cols-3 gap-1.5 bg-surface-container/40">
              <button
                type="button"
                onClick={() => handleSelect('ALL')}
                className={`px-2 py-1.5 rounded-lg text-[11px] font-medium text-center transition-colors whitespace-nowrap ${
                  value === 'ALL'
                    ? 'bg-secondary text-on-secondary font-semibold'
                    : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                }`}
              >
                🌍 Toutes
              </button>
              <button
                type="button"
                onClick={() => handleSelect('CONTINENT:Africa')}
                className={`px-2 py-1.5 rounded-lg text-[11px] font-medium text-center transition-colors whitespace-nowrap ${
                  value === 'CONTINENT:Africa'
                    ? 'bg-secondary text-on-secondary font-semibold'
                    : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Afrique (54)
              </button>
              <button
                type="button"
                onClick={() => handleSelect('CONTINENT:Europe')}
                className={`px-2 py-1.5 rounded-lg text-[11px] font-medium text-center transition-colors whitespace-nowrap ${
                  value === 'CONTINENT:Europe'
                    ? 'bg-secondary text-on-secondary font-semibold'
                    : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Europe (44)
              </button>
            </div>
          )}

          {/* Countries List */}
          <div className="max-h-60 overflow-y-auto divide-y divide-outline-variant/10">
            {filteredCountries.length === 0 ? (
              <div className="py-8 px-4 text-center text-xs text-on-surface-variant">
                Aucun pays trouvé pour « {search} ».
              </div>
            ) : (
              filteredCountries.map((country) => {
                const isSelected = value === country.code;
                return (
                  <button
                    key={country.code}
                    type="button"
                    onClick={() => handleSelect(country.code)}
                    className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left transition-colors ${
                      isSelected
                        ? 'bg-secondary-container/35 text-on-surface'
                        : 'hover:bg-surface-container text-on-surface'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-lg leading-none shrink-0">{country.flag}</span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-on-surface truncate">
                          {country.nameFr}
                        </p>
                        <p className="text-[11px] text-on-surface-variant truncate">
                          {country.subRegion} · {country.cities[0]}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[10px] font-mono text-outline">{country.code}</span>
                      {isSelected && (
                        <span className="material-symbols-outlined text-secondary text-[16px]">
                          check_circle
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
