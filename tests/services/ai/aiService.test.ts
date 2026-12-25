import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { parseExportifyCsv, type ParsedDataset } from '../../../src/core/parser';
import { analyzeLibrary, type LibraryAnalysis } from '../../../src/core/stats';
import {
  BYOK_STORAGE_KEY,
  clearStoredByokSettings,
  generateStoryNarrative,
  isByokConfigReady,
  loadStoredByokSettings,
  saveStoredByokSettings,
  type FetchLike,
  type StorageLike,
} from '../../../src/services/ai';

const DEMO_DIR = path.resolve(process.cwd(), 'public', 'demo');

function loadDemoAnalysis(): LibraryAnalysis {
  const topCsv = fs.readFileSync(path.join(DEMO_DIR, 'demo-top-tracks.csv'), 'utf8');
  const likedCsv = fs.readFileSync(path.join(DEMO_DIR, 'demo-liked-songs.csv'), 'utf8');
  const albumsCsv = fs.readFileSync(path.join(DEMO_DIR, 'demo-saved-albums.csv'), 'utf8');

  const parseOrThrow = (csvText: string, name: string, role: ParsedDataset['role']) => {
    const res = parseExportifyCsv({ csvText, name, role });
    if (!res.ok) throw new Error(res.error.message.en);
    return res.dataset;
  };

  const result = analyzeLibrary([
    parseOrThrow(topCsv, 'demo-top-tracks.csv', 'primary'),
    parseOrThrow(likedCsv, 'demo-liked-songs.csv', 'liked_songs'),
    parseOrThrow(albumsCsv, 'demo-saved-albums.csv', 'saved_albums'),
  ]);
  if (!result.ok) throw new Error(result.error.message.en);
  return result.analysis;
}

const VALID_NARRATIVE_ES = {
  schemaVersion: '1.0',
  locale: 'es',
  visualDirection: {
    motionProfile: 'nocturnal_pulse',
    atmosphere: 'vermilion_heat',
    coverKicker: 'MASTER NOCTURNO · 122 BPM',
    coverThesis: 'Energía frontal, discos enteros y cero postureo en tu rotación.',
  },
  chapters: {
    the_archive: {
      headline: 'Archivo eléctrico con memoria de vinilo',
      take: 'Tus 772 canciones y 25 discos enteros construyen una colección guiada por rachas.',
      peakCallout: 'Tu pico de guardado refleja un año de obsesión musical.',
      topArtistTake: 'La voz que domina tu colección sin discusión.',
      albumShelfTake: '25 discos completos en plena era del single.',
    },
    sonic_dna: {
      headline: 'Tensión controlada con pulso nocturno',
      take: 'Tu media empuja arriba en energía manteniendo la valencia contenida.',
      focusQuadrant: 'tension',
      quadrantTag: 'Tensión: impulso físico con sombra emocional.',
      studioReadings: [
        { label: 'Pulso 122 BPM', take: 'Ritmo ágil que no concede pausas largas.' },
        { label: 'Master -5.8 dB', take: 'Producciones frontales pensadas para impactar.' },
      ],
    },
    the_contrast: {
      headline: 'Entre joyas escondidas y estribillos globales',
      take: 'Saltas de cortes casi secretos a gigantes comerciales sin pedir permiso.',
      duelVerdictTag: 'Contraste extremo · oído libre',
      undergroundCaption: 'Rareza de culto guardada muy lejos del algoritmo.',
      mainstreamCaption: 'Estribillo masivo conviviendo sin culpa en tu rotación.',
    },
    the_evolution: {
      headline: 'Giro gradual sin romper con tus raíces',
      take: 'Frente a tus Me gusta históricos, tu rotación refresca géneros manteniendo tu pulso.',
      focusTrait: 'energy',
      pivotCallout: 'La energía concentra el mayor desplazamiento frente a tu histórico.',
      genreShiftTake: 'Nuevos géneros suben sin desplazar tu ADN de base.',
    },
  },
  verdict: {
    archetypeTag: 'Archivista eléctrico',
    headline: 'Buscas intensidad frontal sin renunciar a la penumbra.',
    summary:
      'Combinas disciplina de álbum completo con una rotación que mezcla extremos de popularidad y energía sostenida.',
    spectra: [
      {
        title: 'Underground vs Estadio',
        leftPole: 'Corte oculto',
        rightPole: 'Hit global',
        balanceRatio: 62,
        take: 'Sigues el impacto del tema, nunca el estatus del circuito.',
        severity: 'contradiction',
      },
      {
        title: 'Pulso vs Calma',
        leftPole: 'Calma',
        rightPole: 'Alta energía',
        balanceRatio: 76,
        take: 'La energía alta domina incluso cuando bajas la luminosidad.',
        severity: 'highlight',
      },
      {
        title: 'Singles vs Discos',
        leftPole: 'Playlist suelta',
        rightPole: '25 álbumes',
        balanceRatio: 68,
        take: 'Guardar obras enteras delata una escucha con memoria.',
        severity: 'notice',
      },
    ],
    shareQuote: 'Archivista eléctrico: discos enteros, contraste extremo y cero postureo.',
  },
  explorer: {
    quadrant: 'Predomina la energía media-alta con dispersión amplia entre sombra y luz.',
    tonality: 'La mezcla modal sostiene un equilibrio expresivo en tu tonalidad dominante.',
    tempoAndLoudness: 'El tempo se mantiene ágil sobre masters frontales y presentes.',
    popularityAndRankings: 'Tus artistas de cabecera fijan el eje junto a una cola larga.',
  },
};

function makeJsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function createMemoryStorage(): StorageLike & { store: Map<string, string> } {
  const store = new Map<string, string>();
  return {
    store,
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

describe('BYOK AI adapters with mocked fetch', () => {
  const analysis = loadDemoAnalysis();

  it('calls Google Gemini with x-goog-api-key header, strips thought parts, and never leaks raw URIs', async () => {
    const fetchMock = vi.fn<FetchLike>(async (input, init) => {
      const url = String(input);
      expect(url).toBe(
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent',
      );
      expect(url).not.toContain('SECRET_GEMINI_KEY');

      const headers = init?.headers as Record<string, string>;
      expect(headers['x-goog-api-key']).toBe('SECRET_GEMINI_KEY');
      expect(headers['Content-Type']).toBe('application/json');

      const wireBody = String(init?.body ?? '');
      expect(wireBody).not.toContain('spotify:track:');
      expect(wireBody).not.toContain('"isrc"');
      expect(wireBody).not.toContain('"addedBy"');

      const parsedReq = JSON.parse(wireBody) as {
        generationConfig?: { responseMimeType?: string; responseSchema?: unknown };
      };
      expect(parsedReq.generationConfig?.responseMimeType).toBe('application/json');
      expect(parsedReq.generationConfig?.responseSchema).toBeDefined();

      return makeJsonResponse({
        candidates: [
          {
            content: {
              parts: [
                { thought: true, text: 'Internal reasoning should be ignored { broken' },
                { text: JSON.stringify(VALID_NARRATIVE_ES) },
              ],
            },
          },
        ],
      });
    });

    const result = await generateStoryNarrative({
      config: {
        provider: 'gemini',
        apiKey: 'SECRET_GEMINI_KEY',
        model: 'gemini-3.5-flash',
      },
      analysis,
      locale: 'es',
      fetchImpl: fetchMock,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.narrative.verdict.archetypeTag).toBe('Archivista eléctrico');
    expect(result.narrative.explorer.tonality.length).toBeGreaterThan(10);
  });

  it('calls OpenAI chat completions and omits temperature for gpt-5 reasoning models', async () => {
    const fetchMock = vi.fn<FetchLike>(async (input, init) => {
      expect(String(input)).toBe('https://api.openai.com/v1/chat/completions');
      const headers = init?.headers as Record<string, string>;
      expect(headers.Authorization).toBe('Bearer sk-test-openai');

      const reqBody = JSON.parse(String(init?.body)) as Record<string, unknown>;
      expect(reqBody.model).toBe('gpt-5-mini');
      expect(reqBody.temperature).toBeUndefined();
      expect(reqBody.response_format).toEqual({ type: 'json_object' });

      return makeJsonResponse({
        choices: [
          {
            message: {
              content: JSON.stringify(VALID_NARRATIVE_ES),
            },
          },
        ],
      });
    });

    const result = await generateStoryNarrative({
      config: {
        provider: 'openai',
        apiKey: 'sk-test-openai',
        model: 'gpt-5-mini',
      },
      analysis,
      locale: 'es',
      fetchImpl: fetchMock,
    });

    expect(result.ok).toBe(true);
  });

  it('calls Anthropic with anthropic-dangerous-direct-browser-access header and unwraps fenced JSON', async () => {
    const fetchMock = vi.fn<FetchLike>(async (input, init) => {
      expect(String(input)).toBe('https://api.anthropic.com/v1/messages');
      const headers = init?.headers as Record<string, string>;
      expect(headers['x-api-key']).toBe('sk-ant-test');
      expect(headers['anthropic-version']).toBe('2023-06-01');
      expect(headers['anthropic-dangerous-direct-browser-access']).toBe('true');

      return makeJsonResponse({
        content: [
          {
            type: 'text',
            text: `\`\`\`json\n${JSON.stringify(VALID_NARRATIVE_ES)}\n\`\`\``,
          },
        ],
      });
    });

    const result = await generateStoryNarrative({
      config: {
        provider: 'anthropic',
        apiKey: 'sk-ant-test',
        model: 'claude-sonnet-5-5',
      },
      analysis,
      locale: 'es',
      fetchImpl: fetchMock,
    });

    expect(result.ok).toBe(true);
  });

  it('calls local Ollama without API key and returns actionable CORS guidance on network errors', async () => {
    const fetchOk = vi.fn<FetchLike>(async (input, init) => {
      expect(String(input)).toBe('http://localhost:11434/v1/chat/completions');
      const headers = init?.headers as Record<string, string>;
      expect(headers.Authorization).toBeUndefined();
      return makeJsonResponse({
        choices: [{ message: { content: JSON.stringify(VALID_NARRATIVE_ES) } }],
      });
    });

    const okResult = await generateStoryNarrative({
      config: {
        provider: 'openai_compatible',
        compatiblePreset: 'ollama',
        baseUrl: 'http://localhost:11434/v1',
        model: 'llama3.2',
        apiKey: '',
      },
      analysis,
      locale: 'es',
      fetchImpl: fetchOk,
    });
    expect(okResult.ok).toBe(true);

    const fetchCorsFail = vi.fn<FetchLike>(async () => {
      throw new TypeError('Failed to fetch');
    });
    const corsResult = await generateStoryNarrative({
      config: {
        provider: 'openai_compatible',
        compatiblePreset: 'ollama',
        baseUrl: 'http://localhost:11434/v1',
        model: 'llama3.2',
        apiKey: '',
      },
      analysis,
      locale: 'es',
      fetchImpl: fetchCorsFail,
    });

    expect(corsResult.ok).toBe(false);
    if (!corsResult.ok) {
      expect(corsResult.error.code).toBe('NETWORK_OR_CORS');
      expect(corsResult.error.hint?.es).toContain('OLLAMA_ORIGINS');
      expect(corsResult.error.hint?.en).toContain('OLLAMA_ORIGINS');
    }
  });

  it('handles HTTP 401/404/429 cleanly, redacts leaked keys, and rejects invalid JSON/Zod payloads', async () => {
    const secretKey = 'AIzaSuperSecretKey12345';
    const fetch401 = vi.fn<FetchLike>(async () =>
      makeJsonResponse(
        { error: { message: `API key not valid: ${secretKey}` } },
        401,
      ),
    );

    const unauthorized = await generateStoryNarrative({
      config: { provider: 'gemini', apiKey: secretKey, model: 'gemini-3.5-flash' },
      analysis,
      locale: 'es',
      fetchImpl: fetch401,
    });
    expect(unauthorized.ok).toBe(false);
    if (!unauthorized.ok) {
      expect(unauthorized.error.code).toBe('UNAUTHORIZED');
      expect(unauthorized.error.detail).not.toContain(secretKey);
      expect(unauthorized.error.detail).toContain('[REDACTED]');
    }

    const fetch429 = vi.fn<FetchLike>(async () =>
      makeJsonResponse({ error: { message: 'Quota exceeded' } }, 429),
    );
    const rateLimited = await generateStoryNarrative({
      config: { provider: 'openai', apiKey: 'sk-123', model: 'gpt-4.1-mini' },
      analysis,
      locale: 'en',
      fetchImpl: fetch429,
    });
    expect(rateLimited.ok).toBe(false);
    if (!rateLimited.ok) {
      expect(rateLimited.error.code).toBe('RATE_LIMITED');
    }

    const fetchBadZod = vi.fn<FetchLike>(async () =>
      makeJsonResponse({
        candidates: [{ content: { parts: [{ text: JSON.stringify({ chapters: {} }) }] } }],
      }),
    );
    const schemaFail = await generateStoryNarrative({
      config: { provider: 'gemini', apiKey: 'AIzaValid', model: 'gemini-3.5-flash' },
      analysis,
      locale: 'es',
      fetchImpl: fetchBadZod,
    });
    expect(schemaFail.ok).toBe(false);
    if (!schemaFail.ok) {
      expect(schemaFail.error.code).toBe('SCHEMA_VALIDATION_FAILED');
    }

    const fetchNotCalled = vi.fn<FetchLike>();
    const missingKey = await generateStoryNarrative({
      config: { provider: 'gemini', apiKey: '   ', model: 'gemini-3.5-flash' },
      analysis,
      locale: 'es',
      fetchImpl: fetchNotCalled,
    });
    expect(missingKey.ok).toBe(false);
    expect(fetchNotCalled).not.toHaveBeenCalled();
  });

  it('maps mid-stream AbortError and body read failures to ABORTED / NETWORK_OR_CORS instead of PRIVACY_VIOLATION', async () => {
    const fetchAbortBody = vi.fn<FetchLike>(async () => ({
      ok: true,
      status: 200,
      text: async () => {
        const abortErr = new Error('The operation was aborted.');
        abortErr.name = 'AbortError';
        throw abortErr;
      },
    }) as unknown as Response);

    const aborted = await generateStoryNarrative({
      config: { provider: 'gemini', apiKey: 'AIzaValid', model: 'gemini-3.5-flash' },
      analysis,
      locale: 'es',
      fetchImpl: fetchAbortBody,
    });
    expect(aborted.ok).toBe(false);
    if (!aborted.ok) {
      expect(aborted.error.code).toBe('ABORTED');
      expect(aborted.error.code).not.toBe('PRIVACY_VIOLATION');
    }

    const fetchStreamError = vi.fn<FetchLike>(async () => ({
      ok: true,
      status: 200,
      text: async () => {
        throw new TypeError('network stream interrupted');
      },
    }) as unknown as Response);

    const streamFail = await generateStoryNarrative({
      config: { provider: 'openai', apiKey: 'sk-valid', model: 'gpt-4.1-mini' },
      analysis,
      locale: 'en',
      fetchImpl: fetchStreamError,
    });
    expect(streamFail.ok).toBe(false);
    if (!streamFail.ok) {
      expect(streamFail.error.code).toBe('NETWORK_OR_CORS');
    }
  });
});

describe('BYOK key storage hygiene (sessionStorage default / localStorage opt-in)', () => {
  it('stores in sessionStorage by default, migrates to localStorage on opt-in, and wipes both immediately', () => {
    const session = createMemoryStorage();
    const local = createMemoryStorage();
    const env = { session, local };

    saveStoredByokSettings(
      {
        provider: 'gemini',
        apiKey: 'AIza-session-key',
        model: 'gemini-3.5-flash',
        rememberInBrowser: false,
      },
      env,
    );

    expect(session.store.has(BYOK_STORAGE_KEY)).toBe(true);
    expect(local.store.has(BYOK_STORAGE_KEY)).toBe(false);

    const loadedSession = loadStoredByokSettings(env);
    expect(loadedSession?.apiKey).toBe('AIza-session-key');
    expect(loadedSession?.rememberInBrowser).toBe(false);
    expect(isByokConfigReady(loadedSession)).toBe(true);

    // Switch to opt-in localStorage -> removes sessionStorage copy
    saveStoredByokSettings(
      {
        provider: 'gemini',
        apiKey: 'AIza-local-key',
        model: 'gemini-3.5-flash',
        rememberInBrowser: true,
      },
      env,
    );

    expect(session.store.has(BYOK_STORAGE_KEY)).toBe(false);
    expect(local.store.has(BYOK_STORAGE_KEY)).toBe(true);

    const loadedLocal = loadStoredByokSettings(env);
    expect(loadedLocal?.apiKey).toBe('AIza-local-key');
    expect(loadedLocal?.rememberInBrowser).toBe(true);

    // Clear removes from both scopes
    clearStoredByokSettings(env);
    expect(session.store.has(BYOK_STORAGE_KEY)).toBe(false);
    expect(local.store.has(BYOK_STORAGE_KEY)).toBe(false);
    expect(loadStoredByokSettings(env)).toBeNull();
  });

  it('handles corrupted storage entries gracefully without throwing', () => {
    const session = createMemoryStorage();
    const local = createMemoryStorage();
    session.setItem(BYOK_STORAGE_KEY, '{corrupted json');

    expect(loadStoredByokSettings({ session, local })).toBeNull();
  });
});
