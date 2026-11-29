import React, { useMemo, useState } from 'react';
import { useLoveora } from '../context/LoveoraContext';
import { getCountryByCode, getTargetCityByScope } from '../data/countries';
import { SearchSource } from '../types/loveora';

interface SearchGroundingCardProps {
  onShareToFeed?: (text: string) => void;
  compact?: boolean;
}

export const SearchGroundingCard: React.FC<SearchGroundingCardProps> = ({
  onShareToFeed,
  compact = false,
}) => {
  const { selectedCountry, pushToast } = useLoveora();

  const scopeMeta = useMemo(() => {
    if (selectedCountry === 'ALL') {
      return { city: 'Paris', countryName: 'Europe & Afrique', badge: '🌍 International' };
    }
    if (selectedCountry === 'CONTINENT:Africa') {
      return { city: '', countryName: 'Afrique', badge: '🌍 Afrique' };
    }
    if (selectedCountry === 'CONTINENT:Europe') {
      return { city: '', countryName: 'Europe', badge: '🌍 Europe' };
    }
    const targetCity = getTargetCityByScope(selectedCountry);
    if (targetCity) {
      const c = getCountryByCode(targetCity.countryCode);
      return {
        city: targetCity.city,
        countryName: c?.nameFr ?? targetCity.city,
        badge: `${targetCity.flag} ${targetCity.city}`,
      };
    }
    const c = getCountryByCode(selectedCountry);
    return {
      city: c?.cities[0] ?? '',
      countryName: c?.nameFr ?? '',
      badge: c ? `${c.flag} ${c.nameFr}` : '🌍 International',
    };
  }, [selectedCountry]);

  const targetPlace = scopeMeta.city || scopeMeta.countryName;

  const quickPrompts = useMemo(
    () => [
      `Événements culturels, concerts et expositions à venir à ${targetPlace}`,
      `Festivals et sorties populaires du moment (${scopeMeta.countryName})`,
      `Météo actuelle et conseils pratiques pour voyager vers ${targetPlace}`,
    ],
    [targetPlace, scopeMeta.countryName]
  );

  const [queryText, setQueryText] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [answer, setAnswer] = useState('');
  const [sources, setSources] = useState<SearchSource[]>([]);
  const [searchQueries, setSearchQueries] = useState<string[]>([]);

  const runSearch = async (customQuery?: string) => {
    const q = (customQuery ?? queryText).trim();
    if (!q) {
      pushToast('Saisissez une question ou un sujet d’actualité.', 'warning');
      return;
    }
    if (customQuery) setQueryText(customQuery);
    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/search-grounding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: q,
          city: scopeMeta.city,
          countryName: scopeMeta.countryName,
        }),
      });
      const data = (await res.json()) as {
        answer?: string;
        sources?: SearchSource[];
        webSearchQueries?: string[];
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || 'Erreur lors de la recherche Google.');
      }
      setAnswer(data.answer ?? '');
      setSources(Array.isArray(data.sources) ? data.sources : []);
      setSearchQueries(Array.isArray(data.webSearchQueries) ? data.webSearchQueries : []);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Impossible de récupérer les résultats Google Search.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleShare = () => {
    if (!onShareToFeed || !answer) return;
    const firstSource = sources[0]?.uri ? `\nSource : ${sources[0].uri}` : '';
    const snippet = answer.length > 260 ? `${answer.slice(0, 257)}…` : answer;
    onShareToFeed(`✨ Actu ${targetPlace} : ${snippet}${firstSource} #LoveoraLive`);
  };

  return (
    <div className="w-full bg-surface-container-low rounded-2xl p-5 shadow-sm flex flex-col gap-3.5 border border-outline-variant/15">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="material-symbols-outlined text-secondary text-[20px] shrink-0">
            travel_explore
          </span>
          <span className="font-display font-semibold text-on-surface truncate">
            {compact ? 'Actus & Événements Web' : 'Sorties & Infos en direct'}
          </span>
        </div>
        <span className="text-[11px] font-medium px-2 py-0.5 rounded-lg bg-secondary-container text-on-secondary-container shrink-0">
          Google Search
        </span>
      </div>

      <p className="text-xs text-on-surface-variant leading-relaxed">
        Obtenez des informations à jour sur les événements, sorties culturelles ou voyages pour{' '}
        <span className="font-semibold text-on-surface">{scopeMeta.badge}</span>.
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void runSearch();
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={queryText}
          onChange={(e) => setQueryText(e.target.value)}
          maxLength={300}
          placeholder={`Ex: Concerts ce week-end à ${targetPlace}…`}
          className="flex-1 min-w-0 bg-surface-container text-on-surface px-3.5 py-2 rounded-xl text-xs border border-outline-variant/20 placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-secondary"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-3.5 py-2 rounded-xl bg-secondary text-on-secondary text-xs font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity shrink-0 flex items-center gap-1"
        >
          <span className="material-symbols-outlined text-[16px]">
            {loading ? 'progress_activity' : 'search'}
          </span>
          <span>{loading ? '...' : 'Actus'}</span>
        </button>
      </form>

      <div className="flex flex-wrap gap-1.5">
        {quickPrompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={loading}
            onClick={() => void runSearch(prompt)}
            className="text-[11px] px-2.5 py-1.5 rounded-lg bg-surface-container hover:bg-secondary-container/40 text-on-surface-variant hover:text-on-surface border border-outline-variant/15 transition-colors text-left leading-snug"
          >
            {prompt}
          </button>
        ))}
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-error-container/80 text-on-error-container text-xs flex items-start gap-2">
          <span className="material-symbols-outlined text-[16px] shrink-0">error</span>
          <span>{errorMsg}</span>
        </div>
      )}

      {answer && (
        <div className="space-y-3 pt-1">
          <div className="p-3.5 rounded-xl bg-surface-container border border-outline-variant/15 text-xs text-on-surface leading-relaxed whitespace-pre-line max-h-64 overflow-y-auto">
            {answer}
          </div>

          {onShareToFeed && (
            <button
              type="button"
              onClick={handleShare}
              className="w-full py-2 px-3 rounded-xl bg-secondary-container text-on-secondary-container text-xs font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[16px]">post_add</span>
              <span>Partager cette info dans mon post</span>
            </button>
          )}

          {sources.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-outline">
                Sources Google Search ({sources.length})
              </p>
              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                {sources.map((src) => (
                  <a
                    key={src.uri}
                    href={src.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 p-2 rounded-xl bg-surface-container hover:bg-surface-container-high border border-outline-variant/15 text-xs text-secondary hover:underline transition-colors"
                  >
                    <span className="truncate">{src.title}</span>
                    <span className="material-symbols-outlined text-[14px] shrink-0">
                      open_in_new
                    </span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {searchQueries.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {searchQueries.map((sq) => (
                <span
                  key={sq}
                  className="text-[10px] px-2 py-0.5 rounded-md bg-surface-container-high text-outline"
                >
                  {sq}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
