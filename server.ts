import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

interface GroundedPlace {
  title: string;
  uri: string;
  placeId?: string;
  reviewSnippets: string[];
}

function isSafeHttpUrl(raw: unknown): raw is string {
  if (typeof raw !== 'string' || !raw.trim()) return false;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function sanitizeText(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().slice(0, maxLen);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/maps-grounding', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error:
          'La clé GEMINI_API_KEY est manquante côté serveur. Configurez-la dans les secrets AI Studio.',
      });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const query = sanitizeText(body.query, 300);
    const city = sanitizeText(body.city, 100);
    const countryName = sanitizeText(body.countryName, 100);
    const lat = typeof body.lat === 'number' && Number.isFinite(body.lat) ? body.lat : undefined;
    const lng = typeof body.lng === 'number' && Number.isFinite(body.lng) ? body.lng : undefined;

    if (!query) {
      res.status(400).json({ error: 'Veuillez saisir une recherche de lieu ou de quartier.' });
      return;
    }

    const hasValidCoords =
      lat !== undefined &&
      lng !== undefined &&
      lat >= -90 &&
      lat <= 90 &&
      lng >= -180 &&
      lng <= 180;

    const locationContext = [city, countryName].filter(Boolean).join(', ');
    const prompt = [
      `Tu es le guide local de LOVEORA pour suggérer des lieux réels, vérifiés et accueillants pour un rendez-vous ou une rencontre culturelle.`,
      locationContext ? `Zone cible : ${locationContext}.` : '',
      `Demande de l'utilisateur : ${query}`,
      `Réponds en français de façon claire et concise en citant des lieux réels issus de Google Maps.`,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          tools: [{ googleMaps: {} }],
          ...(hasValidCoords
            ? {
                toolConfig: {
                  retrievalConfig: {
                    latLng: {
                      latitude: lat,
                      longitude: lng,
                    },
                  },
                },
              }
            : {}),
        },
      });

      const candidate = response.candidates?.[0];
      const metadata = candidate?.groundingMetadata as
        | {
            groundingChunks?: Array<{
              maps?: {
                title?: string;
                uri?: string;
                placeId?: string;
                placeAnswerSources?: {
                  reviewSnippets?: Array<{ content?: string } | string>;
                };
              };
            }>;
          }
        | undefined;

      const places: GroundedPlace[] = [];
      const seenUris = new Set<string>();

      for (const chunk of metadata?.groundingChunks ?? []) {
        const mapsData = chunk?.maps;
        if (!mapsData || !isSafeHttpUrl(mapsData.uri)) continue;
        if (seenUris.has(mapsData.uri)) continue;
        seenUris.add(mapsData.uri);

        const snippets = (mapsData.placeAnswerSources?.reviewSnippets ?? [])
          .map((item) => (typeof item === 'string' ? item : item?.content ?? ''))
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 2);

        places.push({
          title: sanitizeText(mapsData.title, 180) || 'Lieu Google Maps',
          uri: mapsData.uri,
          placeId: typeof mapsData.placeId === 'string' ? mapsData.placeId : undefined,
          reviewSnippets: snippets,
        });
      }

      res.json({
        answer: response.text ?? '',
        places,
      });
    } catch (err: unknown) {
      const status =
        typeof err === 'object' &&
        err !== null &&
        'status' in err &&
        typeof (err as { status?: unknown }).status === 'number'
          ? (err as { status: number }).status
          : 502;
      const rawMessage = err instanceof Error ? err.message : 'Erreur lors de la requête Gemini Maps.';
      const isQuota =
        status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.includes('quota');
      res.status(isQuota ? 429 : status >= 400 && status < 600 ? status : 502).json({
        error: isQuota
          ? 'Quota Gemini / Google Maps temporairement dépassé. Veuillez réessayer dans un moment.'
          : 'Impossible de contacter le service Google Maps Grounding pour le moment.',
      });
    }
  });

  app.post('/api/search-grounding', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error:
          'La clé GEMINI_API_KEY est manquante côté serveur. Configurez-la dans les secrets AI Studio.',
      });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const query = sanitizeText(body.query, 300);
    const city = sanitizeText(body.city, 100);
    const countryName = sanitizeText(body.countryName, 100);

    if (!query) {
      res.status(400).json({ error: 'Veuillez saisir une recherche ou une question.' });
      return;
    }

    const locationContext = [city, countryName].filter(Boolean).join(', ');
    const prompt = [
      `Tu es l'assistant d'information en temps réel de LOVEORA (réseau social et rencontres Afrique-Europe).`,
      locationContext ? `Zone / Pays concerné : ${locationContext}.` : '',
      `Requête de l'utilisateur : ${query}`,
      `Donne une réponse claire, à jour et vérifiée en français avec des informations concrètes issues de Google Search.`,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const candidate = response.candidates?.[0];
      const metadata = candidate?.groundingMetadata as
        | {
            webSearchQueries?: string[];
            groundingChunks?: Array<{
              web?: {
                uri?: string;
                title?: string;
              };
            }>;
          }
        | undefined;

      const sources: Array<{ title: string; uri: string }> = [];
      const seenUris = new Set<string>();

      for (const chunk of metadata?.groundingChunks ?? []) {
        const webData = chunk?.web;
        if (!webData || !isSafeHttpUrl(webData.uri)) continue;
        if (seenUris.has(webData.uri)) continue;
        seenUris.add(webData.uri);
        sources.push({
          title: sanitizeText(webData.title, 180) || webData.uri,
          uri: webData.uri,
        });
      }

      const webSearchQueries = (metadata?.webSearchQueries ?? [])
        .filter((q): q is string => typeof q === 'string' && q.trim().length > 0)
        .slice(0, 5);

      res.json({
        answer: response.text ?? '',
        sources,
        webSearchQueries,
      });
    } catch (err: unknown) {
      const status =
        typeof err === 'object' &&
        err !== null &&
        'status' in err &&
        typeof (err as { status?: unknown }).status === 'number'
          ? (err as { status: number }).status
          : 502;
      const rawMessage = err instanceof Error ? err.message : 'Erreur lors de la recherche Google.';
      const isQuota =
        status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.includes('quota');
      res.status(isQuota ? 429 : status >= 400 && status < 600 ? status : 502).json({
        error: isQuota
          ? 'Quota Gemini / Google Search temporairement dépassé. Veuillez réessayer dans un moment.'
          : 'Impossible de récupérer les résultats Google Search pour le moment.',
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LOVEORA server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start LOVEORA server:', err);
  process.exit(1);
});
