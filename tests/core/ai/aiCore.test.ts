import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseExportifyCsv, type ParsedDataset } from '../../../src/core/parser';
import { analyzeLibrary } from '../../../src/core/stats';
import { buildSummaryPayload, OFF_THE_RECORD_STORY } from '../../../src/core/stories';
import {
  assertOutboundAiPrivacy,
  buildStoryAiPrompt,
  computeLibraryFingerprint,
  createDefaultProviderConfig,
  extractJsonObjectText,
  GEMINI_NARRATIVE_RESPONSE_SCHEMA,
  inspectSummaryPayloadPrivacy,
  isOpenAiReasoningModel,
  normalizeBaseUrl,
  parseAiNarrativeResponse,
  requiresApiKey,
} from '../../../src/core/ai';

const DEMO_DIR = path.resolve(process.cwd(), 'public', 'demo');

const HEADER = [
  'Track URI',
  'ISRC',
  'Track Name',
  'Album Name',
  'Artist Name(s)',
  'Release Date',
  'Duration (ms)',
  'Popularity',
  'Explicit',
  'Added By',
  'Added At',
  'Genres',
  'Record Label',
  'Danceability',
  'Energy',
  'Key',
  'Loudness',
  'Mode',
  'Speechiness',
  'Acousticness',
  'Instrumentalness',
  'Liveness',
  'Valence',
  'Tempo',
  'Time Signature',
].join(',');

function parseRequired(
  csvText: string,
  name: string,
  role: ParsedDataset['role'],
): ParsedDataset {
  const result = parseExportifyCsv({ csvText, name, role });
  if (!result.ok) {
    throw new Error(`Unexpected parse failure for ${name}: ${result.error.message.en}`);
  }
  return result.dataset;
}

function readDemo(fileName: string): string {
  return fs.readFileSync(path.join(DEMO_DIR, fileName), 'utf8');
}

function buildValidChoreographyObject(locale: 'es' | 'en' = 'es') {
  return {
    schemaVersion: '1.0',
    locale,
    visualDirection: {
      motionProfile: 'nocturnal_pulse',
      atmosphere: 'vermilion_heat',
      coverKicker: 'MASTER NOCTURNO · 122 BPM',
      coverThesis: 'Pulso de pista, corazón en sombra y cero fidelidad a las listas.',
    },
    chapters: {
      the_archive: {
        headline: 'Un archivo que acumula impulsos antes que nostalgia',
        take: 'Con 772 canciones y 25 discos enteros, tu biblioteca funciona como una obsesión por rachas.',
        peakCallout: 'Fiebre de descubrimiento concentrada en un solo pico anual.',
        topArtistTake: 'Eje indiscutible de tu archivo con una repetición que no engaña.',
        albumShelfTake: '25 discos completos en plena era del single: escuchas por obras.',
      },
      sonic_dna: {
        headline: 'Pulso alto con sombra controlada',
        take: 'Buscas la descarga física de la energía alta, pero esquivas la euforia fácil.',
        focusQuadrant: 'tension',
        quadrantTag: 'Tensión: intensidad alta sin sonrisa de anuncio.',
        studioReadings: [
          { label: 'Pulso 122 BPM', take: 'Ritmo constante que empuja hacia delante sin frenar.' },
          { label: 'Presión -5.8 dB', take: 'Masters frontales pensados para llenar el cuarto.' },
          { label: 'Modo Menor', take: 'Melodías tensas que niegan el optimismo plano.' },
        ],
      },
      the_contrast: {
        headline: 'Del sótano independiente al estadio sin pestañear',
        take: 'No escuchas por estatus cultural: si el estribillo atrapa, convive con tus rarezas.',
        duelVerdictTag: 'Brecha real · cero postureo',
        undergroundCaption: 'Un corte casi secreto que solo guardan quienes excavan.',
        mainstreamCaption: 'Hit planetario sin culpa en la misma rotación diaria.',
      },
      the_evolution: {
        headline: 'Renovación constante sobre una base reconocible',
        take: 'Tu rotación actual refresca géneros y década sin traicionar tu temperatura sonora.',
        focusTrait: 'energy',
        pivotCallout: 'La energía marca el giro más claro frente a tu archivo histórico.',
        genreShiftTake: 'Los géneros nuevos empujan arriba sin borrar tus raíces.',
      },
    },
    verdict: {
      archetypeTag: 'Nocturno de alto contraste',
      headline: 'Bailas hacia delante sin soltar el filo melancólico.',
      summary:
        'Tu biblioteca cruza energía frontal con discos completos y un desprecio sano por las etiquetas comerciales.',
      spectra: [
        {
          title: 'Sótano vs Estadio',
          leftPole: 'Underground 8/100',
          rightPole: 'Hit 94/100',
          balanceRatio: 64,
          take: 'Te importa el impacto, nunca el algoritmo ni el prestigio indie.',
          severity: 'contradiction',
        },
        {
          title: 'Energía vs Luminosidad',
          leftPole: 'Valencia 38%',
          rightPole: 'Energía 76%',
          balanceRatio: 74,
          take: 'Cuerpo en movimiento, cabeza en penumbra.',
          severity: 'highlight',
        },
        {
          title: 'Single vs Álbum entero',
          leftPole: 'Rotación suelta',
          rightPole: '25 discos enteros',
          balanceRatio: 70,
          take: 'Todavía conservas la paciencia del formato LP completo.',
          severity: 'notice',
        },
      ],
      shareQuote: 'Alta energía, cero postureo: del sótano indie al estadio en la misma sesión.',
    },
    explorer: {
      quadrant: 'Nube concentrada en energía alta con dispersión amplia en valencia.',
      tonality: 'Equilibrio modal tenso alrededor de tu tonalidad dominante.',
      tempoAndLoudness: 'Pulso ágil sostenido sobre masters presentes y compactos.',
      popularityAndRankings: 'Artistas de cabecera muy marcados conviviendo con una cola larga.',
    },
  };
}

describe('Core AI choreography prompt builder and strict privacy contract', () => {
  it('builds bilingual surgical prompts from StoryDefinition tone and guarantees zero PII leaks', () => {
    const secretCsv = [
      HEADER,
      'spotify:track:SECRET_TRACK_991,USRC99999991,Midnight Echo,Secret Album,Artist Alpha,2018-01-01,195000,11,false,PRIVATE_USER_42,2022-04-10T10:00:00Z,indie rock,Label A,0.52,0.48,2,-8.2,0,0.04,0.45,0.08,0.12,0.29,98,4',
      'spotify:track:SECRET_TRACK_992,GBAYE8888882,Neon Arena,Big Album,Artist Beta,2025-02-14,205000,92,true,PRIVATE_USER_42,2025-06-01T12:00:00Z,electropop,Label B,0.81,0.89,7,-4.3,1,0.07,0.06,0.01,0.18,0.74,128,4',
    ].join('\n');

    const primary = parseRequired(secretCsv, 'secret-export.csv', 'primary');
    const analysisResult = analyzeLibrary([primary]);
    expect(analysisResult.ok).toBe(true);
    if (!analysisResult.ok) return;

    const builtEs = buildStoryAiPrompt(analysisResult.analysis, 'es', OFF_THE_RECORD_STORY);
    const builtEn = buildStoryAiPrompt(analysisResult.analysis, 'en', OFF_THE_RECORD_STORY);

    expect(builtEs.payload.locale).toBe('es');
    expect(builtEn.payload.locale).toBe('en');
    expect(builtEs.systemPrompt).toContain(OFF_THE_RECORD_STORY.tone.systemGuidelines.es);
    expect(builtEn.systemPrompt).toContain(OFF_THE_RECORD_STORY.tone.systemGuidelines.en);
    expect(builtEs.userPrompt).toContain('visualDirection');
    expect(builtEs.userPrompt).toContain('spectra');
    expect(builtEs.userPrompt).toContain('studioReadings');
    expect(builtEs.payloadBytes).toBeGreaterThan(200);

    for (const combined of [
      `${builtEs.systemPrompt}\n${builtEs.userPrompt}`,
      `${builtEn.systemPrompt}\n${builtEn.userPrompt}`,
    ]) {
      expect(combined).not.toContain('SECRET_TRACK_991');
      expect(combined).not.toContain('SECRET_TRACK_992');
      expect(combined).not.toContain('spotify:track:');
      expect(combined).not.toContain('USRC99999991');
      expect(combined).not.toContain('GBAYE8888882');
      expect(combined).not.toContain('PRIVATE_USER_42');
      expect(combined).not.toContain('"trackUri"');
      expect(combined).not.toContain('"isrc"');
      expect(combined).not.toContain('"addedBy"');
    }

    const inspection = inspectSummaryPayloadPrivacy(builtEs.payload);
    expect(inspection.zeroTrackUris).toBe(true);
    expect(inspection.zeroIsrcs).toBe(true);
    expect(inspection.zeroAddedBy).toBe(true);
    expect(inspection.zeroRawRows).toBe(true);
    expect(inspection.datasetsCount).toBe(1);
    expect(inspection.payloadBytes).toBe(builtEs.payloadBytes);
  });

  it('rejects outbound text or payloads containing forbidden keys, URIs, or raw CSV headers', () => {
    const top = parseRequired(readDemo('demo-top-tracks.csv'), 'demo-top-tracks.csv', 'primary');
    const analysisResult = analyzeLibrary([top]);
    expect(analysisResult.ok).toBe(true);
    if (!analysisResult.ok) return;

    const payload = buildSummaryPayload(analysisResult.analysis, 'es');

    expect(() => assertOutboundAiPrivacy(payload, JSON.stringify(payload))).not.toThrow();
    expect(() =>
      assertOutboundAiPrivacy(payload, '{"leak":"spotify:track:123456"}'),
    ).toThrow(/URI/i);
    expect(() =>
      assertOutboundAiPrivacy(payload, '{"addedBy":"user123"}'),
    ).toThrow(/forbidden/i);
    expect(() =>
      assertOutboundAiPrivacy(payload, '{"isrc":"USUM71703861"}'),
    ).toThrow(/forbidden/i);
    expect(() =>
      assertOutboundAiPrivacy(payload, 'Track URI,ISRC,Track Name,Album Name\n1,2,3,4'),
    ).toThrow(/CSV/i);
  });

  it('computes a deterministic library fingerprint that changes when datasets change', () => {
    const top = parseRequired(readDemo('demo-top-tracks.csv'), 'demo-top-tracks.csv', 'primary');
    const liked = parseRequired(
      readDemo('demo-liked-songs.csv'),
      'demo-liked-songs.csv',
      'liked_songs',
    );

    const a1 = analyzeLibrary([top]);
    const a2 = analyzeLibrary([top]);
    const a3 = analyzeLibrary([top, liked]);
    expect(a1.ok && a2.ok && a3.ok).toBe(true);
    if (!a1.ok || !a2.ok || !a3.ok) return;

    expect(computeLibraryFingerprint(a1.analysis)).toBe(computeLibraryFingerprint(a2.analysis));
    expect(computeLibraryFingerprint(a1.analysis)).not.toBe(
      computeLibraryFingerprint(a3.analysis),
    );
  });
});

describe('Zod choreography contract, wall-of-text guard, and JSON parser', () => {
  it('parses a valid choreography + micro-annotations narrative and normalizes empty albumShelfTake to null', () => {
    const obj = buildValidChoreographyObject('es');
    obj.chapters.the_archive.albumShelfTake = '';

    const parsed = parseAiNarrativeResponse(JSON.stringify(obj), 'es');

    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    expect(parsed.narrative.schemaVersion).toBe('1.0');
    expect(parsed.narrative.locale).toBe('es');
    expect(parsed.narrative.visualDirection.motionProfile).toBe('nocturnal_pulse');
    expect(parsed.narrative.chapters.the_archive.albumShelfTake).toBeNull();
    expect(parsed.narrative.chapters.sonic_dna.focusQuadrant).toBe('tension');
    expect(parsed.narrative.chapters.sonic_dna.studioReadings).toHaveLength(3);
    expect(parsed.narrative.chapters.the_evolution.focusTrait).toBe('energy');
    expect(parsed.narrative.verdict.spectra).toHaveLength(3);
    expect(GEMINI_NARRATIVE_RESPONSE_SCHEMA.required).toContain('visualDirection');
  });

  it('extracts JSON wrapped in markdown code fences or stray conversational text', () => {
    const wrapped = [
      'Here is your structured choreography JSON:',
      '```json',
      JSON.stringify(buildValidChoreographyObject('en'), null, 2),
      '```',
      'Enjoy!',
    ].join('\n');

    expect(extractJsonObjectText(wrapped)).not.toBeNull();
    const parsed = parseAiNarrativeResponse(wrapped, 'en');
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.narrative.locale).toBe('en');
  });

  it('rejects verbose walls of text exceeding surgical character budgets and out-of-range spectrum ratios', () => {
    const essay = buildValidChoreographyObject('es');
    essay.chapters.the_archive.take = 'A'.repeat(450);
    const essayResult = parseAiNarrativeResponse(JSON.stringify(essay), 'es');
    expect(essayResult.ok).toBe(false);
    if (!essayResult.ok) {
      expect(essayResult.code).toBe('SCHEMA_VALIDATION_FAILED');
      expect(essayResult.detail).toContain('the_archive.take');
    }

    const badRatio = buildValidChoreographyObject('es');
    badRatio.verdict.spectra[0]!.balanceRatio = 150;
    const ratioResult = parseAiNarrativeResponse(JSON.stringify(badRatio), 'es');
    expect(ratioResult.ok).toBe(false);
    if (!ratioResult.ok) {
      expect(ratioResult.code).toBe('SCHEMA_VALIDATION_FAILED');
    }
  });

  it('fails cleanly on malformed JSON, wrong locale, or missing visualDirection/explorer', () => {
    const malformed = parseAiNarrativeResponse('not valid json at all', 'es');
    expect(malformed.ok).toBe(false);
    if (!malformed.ok) {
      expect(malformed.code).toBe('MALFORMED_JSON');
    }

    const wrongLocale = parseAiNarrativeResponse(
      JSON.stringify(buildValidChoreographyObject('en')),
      'es',
    );
    expect(wrongLocale.ok).toBe(false);
    if (!wrongLocale.ok) {
      expect(wrongLocale.code).toBe('SCHEMA_VALIDATION_FAILED');
    }

    const broken = buildValidChoreographyObject('es') as Record<string, unknown>;
    delete broken.visualDirection;
    const missingDirection = parseAiNarrativeResponse(JSON.stringify(broken), 'es');
    expect(missingDirection.ok).toBe(false);
    if (!missingDirection.ok) {
      expect(missingDirection.code).toBe('SCHEMA_VALIDATION_FAILED');
      expect(missingDirection.detail).toContain('visualDirection');
    }
  });
});

describe('Provider catalog and URL validation helpers', () => {
  it('validates safe HTTP(S) base URLs and rejects unsafe schemes', () => {
    expect(normalizeBaseUrl('http://localhost:11434/v1/')).toEqual({
      ok: true,
      url: 'http://localhost:11434/v1',
    });
    expect(normalizeBaseUrl('https://openrouter.ai/api/v1///')).toEqual({
      ok: true,
      url: 'https://openrouter.ai/api/v1',
    });
    expect(normalizeBaseUrl('javascript:alert(1)').ok).toBe(false);
    expect(normalizeBaseUrl('http://remote-insecure.example.com/v1').ok).toBe(false);
    expect(normalizeBaseUrl('').ok).toBe(false);
  });

  it('recognizes optional API keys for Ollama local and OpenAI reasoning model prefixes', () => {
    const geminiDefault = createDefaultProviderConfig('gemini');
    expect(requiresApiKey(geminiDefault)).toBe(true);

    const ollamaConfig = createDefaultProviderConfig('openai_compatible');
    expect(ollamaConfig.compatiblePreset).toBe('ollama');
    expect(requiresApiKey(ollamaConfig)).toBe(false);

    expect(
      requiresApiKey({
        provider: 'openai_compatible',
        compatiblePreset: 'openrouter',
        baseUrl: 'https://openrouter.ai/api/v1',
        model: 'google/gemini-3.5-flash',
        apiKey: '',
      }),
    ).toBe(true);

    expect(isOpenAiReasoningModel('gpt-5-mini')).toBe(true);
    expect(isOpenAiReasoningModel('o3-mini')).toBe(true);
    expect(isOpenAiReasoningModel('gpt-4.1-mini')).toBe(false);
  });
});
