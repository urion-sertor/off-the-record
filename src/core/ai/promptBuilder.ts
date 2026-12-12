import type { LibraryAnalysis } from '../stats';
import {
  OFF_THE_RECORD_STORY,
  type Locale,
  type StoryDefinition,
} from '../stories';
import { assertOutboundAiPrivacy, utf8ByteLength } from './privacyGuard';
import type { BuiltAiPrompt } from './types';

export function computeLibraryFingerprint(analysis: LibraryAnalysis): string {
  const datasetSignature = analysis.datasets
    .map(
      (ds) =>
        `${ds.id}|${ds.role}|${ds.coverage.totalTracks}|${ds.coverage.analyzedTracks}`,
    )
    .sort()
    .join(';');

  return `${datasetSignature}#g:${analysis.global.totalTracks}:${analysis.global.totalDurationMs}`;
}

function buildSystemPrompt(story: StoryDefinition, locale: Locale): string {
  const toneName = story.tone.name[locale];
  const voiceSummary = story.tone.voiceSummary[locale];
  const guidelines = story.tone.systemGuidelines[locale];

  if (locale === 'es') {
    return [
      `Eres el director creativo y crítico musical de "Off The Record" (${story.title.es}).`,
      `Voz ("${toneName}"): ${voiceSummary}`,
      `Directrices: ${guidelines}`,
      'REGLAS INQUEBRANTABLES DE BREVEDAD, IMPACTO Y FORMATO:',
      '1. PROHIBIDO escribir ensayos largos o muros de texto. Cada texto se incrusta directamente sobre visualizaciones interactivas y animaciones de frontend.',
      '2. Respeta estrictamente los topes de caracteres indicados en cada campo: titulares <= 65 chars, lecturas de capítulo <= 210 chars (1–2 frases afiladas, NUNCA párrafos largos) y micro-anotaciones <= 90 chars.',
      '3. Responde EXCLUSIVAMENTE en español natural (es) y devuelve SOLO un objeto JSON válido sin Markdown ni texto fuera del JSON.',
      '4. Cita únicamente cifras, artistas, canciones, álbumes y géneros reales del SummaryPayload. Nunca inventes números ni fechas ausentes.',
      '5. Texto plano limpio dentro de cada campo JSON: cero etiquetas HTML y cero Markdown (**negritas**, listas, #).',
      '6. Elige visualDirection (motionProfile y atmosphere), focusQuadrant, focusTrait y balanceRatio (0-100) de forma coherente con el pulso real (BPM, energía, valencia, contraste) de los datos.',
    ].join('\n');
  }

  return [
    `You are the creative director and music critic behind "Off The Record" (${story.title.en}).`,
    `Voice ("${toneName}"): ${voiceSummary}`,
    `Guidelines: ${guidelines}`,
    'NON-NEGOTIABLE BREVITY, VISUAL DIRECTION & FORMAT RULES:',
    '1. NEVER write long essays or walls of text. Every string renders directly inside interactive data visuals, duels, and kinetic frontend components.',
    '2. Strictly obey every character budget: headlines <= 65 chars, chapter takes <= 210 chars (1–2 razor-sharp sentences MAX), and pinned micro-annotations <= 90 chars.',
    '3. Write EXCLUSIVELY in natural English (en) and return ONLY a single valid JSON object with no Markdown fences and no extra prose.',
    '4. Cite ONLY real metrics, artists, tracks, albums, and genres present in SummaryPayload. Never fabricate numbers or missing dates.',
    '5. Clean plain text inside every JSON string: zero HTML tags and zero Markdown (**bold**, bullets, #).',
    '6. Pick visualDirection (motionProfile and atmosphere), focusQuadrant, focusTrait, and balanceRatio (0-100) directly from the real acoustic energy, BPM, and contradictions in the data.',
  ].join('\n');
}

function buildUserPrompt(
  locale: Locale,
  payloadJson: string,
  hasValidTimeline: boolean,
  savedAlbumsCount: number,
  evolutionMode: 'cross_dataset' | 'single_dataset_decades',
): string {
  if (locale === 'es') {
    const contextNotes = [
      hasValidTimeline
        ? '- hasValidTimeline es true: en peakCallout anota el mes/año pico real que destaca en la gráfica temporal.'
        : '- hasValidTimeline es false: NO inventes fechas de guardado; usa peakCallout para comentar la concentración de tu archivo.',
      savedAlbumsCount > 0
        ? `- savedAlbumsCount es ${savedAlbumsCount}: rellena albumShelfTake (<= 85 chars) sobre tu hábito de discos completos.`
        : '- savedAlbumsCount es 0: devuelve albumShelfTake como "".',
      evolutionMode === 'cross_dataset'
        ? '- evolution.mode es "cross_dataset": elige en focusTrait el rasgo con mayor giro real entre Liked Songs y rotación actual y explícalo en pivotCallout (<= 95 chars).'
        : '- evolution.mode es "single_dataset_decades": usa focusTrait ("valence" o "energy") para la línea de décadas y explica el arco de épocas en pivotCallout sin mencionar Liked Songs.',
    ].join('\n');

    return [
      'Devuelve UNA sola respuesta JSON de dirección visual + micro-anotaciones siguiendo EXACTAMENTE este esquema y límites de longitud:',
      '{',
      '  "schemaVersion": "1.0",',
      '  "locale": "es",',
      '  "visualDirection": {',
      '    "motionProfile": "high_voltage | nocturnal_pulse | vinyl_drift | velvet_slow",',
      '    "atmosphere": "amber_tape | vermilion_heat | midnight_vinyl | silver_static",',
      '    "coverKicker": "<= 36 chars, ej. MASTER NOCTURNO · 124 BPM",',
      '    "coverThesis": "<= 105 chars, 1 frase demoledora para la portada reactiva"',
      '  },',
      '  "chapters": {',
      '    "the_archive": {',
      '      "headline": "<= 65 chars",',
      '      "take": "<= 210 chars (1-2 frases cortas, cero relleno)",',
      '      "peakCallout": "<= 85 chars, micro-nota clavada sobre el pico de la gráfica",',
      '      "topArtistTake": "<= 85 chars, micro-comentario pegado al artista #1",',
      '      "albumShelfTake": "<= 85 chars sobre los discos guardados, o \\"\\" si hay 0"',
      '    },',
      '    "sonic_dna": {',
      '      "headline": "<= 65 chars",',
      '      "take": "<= 210 chars (1-2 frases cortas)",',
      '      "focusQuadrant": "euphoria | tension | calm | melancholy",',
      '      "quadrantTag": "<= 80 chars, etiqueta clavada dentro del cuadrante destacado",',
      '      "studioReadings": [',
      '        { "label": "<= 32 chars (ej. Pulso 124 BPM)", "take": "<= 85 chars" },',
      '        { "label": "<= 32 chars (ej. Presión -5.4 dB)", "take": "<= 85 chars" },',
      '        { "label": "<= 32 chars (ej. Tonalidad / Modo)", "take": "<= 85 chars" }',
      '      ]',
      '    },',
      '    "the_contrast": {',
      '      "headline": "<= 65 chars",',
      '      "take": "<= 210 chars (1-2 frases cortas)",',
      '      "duelVerdictTag": "<= 48 chars, veredicto breve para la barra VS",',
      '      "undergroundCaption": "<= 90 chars, comentario afilado dentro de la ficha #1 Underground",',
      '      "mainstreamCaption": "<= 90 chars, comentario afilado dentro de la ficha #1 Mainstream"',
      '    },',
      '    "the_evolution": {',
      '      "headline": "<= 65 chars",',
      '      "take": "<= 210 chars (1-2 frases cortas)",',
      '      "focusTrait": "valence | energy | danceability | acousticness | explicit",',
      '      "pivotCallout": "<= 95 chars, callout clavado sobre la barra o década pivote",',
      '      "genreShiftTake": "<= 95 chars, lectura en 1 línea del relevo de géneros o décadas"',
      '    }',
      '  },',
      '  "verdict": {',
      '    "archetypeTag": "<= 36 chars (2-4 palabras)",',
      '    "headline": "<= 95 chars, cita editorial de portada",',
      '    "summary": "<= 220 chars (2 frases precisas, prohibido párrafo largo)",',
      '    "spectra": [',
      '      {',
      '        "title": "<= 48 chars, nombre de la tensión real",',
      '        "leftPole": "<= 28 chars con cifra real (ej. Underground 8/100)",',
      '        "rightPole": "<= 28 chars con cifra real (ej. Estadio 94/100)",',
      '        "balanceRatio": 68,',
      '        "take": "<= 105 chars, 1 línea cortante sobre esta contradicción",',
      '        "severity": "contradiction | highlight | notice"',
      '      }',
      '    ],',
      '    "shareQuote": "<= 135 chars, frase lista para tarjeta vertical PNG"',
      '  },',
      '  "explorer": {',
      '    "quadrant": "<= 170 chars (1-2 frases técnicas)",',
      '    "tonality": "<= 170 chars (1-2 frases técnicas)",',
      '    "tempoAndLoudness": "<= 170 chars (1-2 frases técnicas)",',
      '    "popularityAndRankings": "<= 170 chars (1-2 frases técnicas)"',
      '  }',
      '}',
      '',
      'Requisitos adicionales:',
      '- Incluye exactamente 3 elementos distintos en verdict.spectra (con balanceRatio entero 0-100 reflejando hacia qué polo se inclinan tus datos).',
      '- Incluye 2 o 3 elementos en sonic_dna.studioReadings citando cifras reales (BPM, dB, modo/tonalidad).',
      contextNotes,
      '',
      'SummaryPayload (única fuente de verdad):',
      payloadJson,
    ].join('\n');
  }

  const contextNotes = [
    hasValidTimeline
      ? '- hasValidTimeline is true: anchor peakCallout onto the actual peak month/year shown in the timeline chart.'
      : '- hasValidTimeline is false: do NOT invent saving dates; use peakCallout to comment on archive density.',
    savedAlbumsCount > 0
      ? `- savedAlbumsCount is ${savedAlbumsCount}: fill albumShelfTake (<= 85 chars) on the full-album habit.`
      : '- savedAlbumsCount is 0: return albumShelfTake as "".',
    evolutionMode === 'cross_dataset'
      ? '- evolution.mode is "cross_dataset": set focusTrait to the trait with the sharpest real shift between Liked Songs and current rotation, and annotate it in pivotCallout (<= 95 chars).'
      : '- evolution.mode is "single_dataset_decades": set focusTrait to "valence" or "energy" for the decade line and summarize the era arc in pivotCallout without mentioning Liked Songs.',
  ].join('\n');

  return [
    'Return ONE JSON object of visual choreography + data-anchored micro-annotations following this EXACT schema and strict length caps:',
    '{',
    '  "schemaVersion": "1.0",',
    '  "locale": "en",',
    '  "visualDirection": {',
    '    "motionProfile": "high_voltage | nocturnal_pulse | vinyl_drift | velvet_slow",',
    '    "atmosphere": "amber_tape | vermilion_heat | midnight_vinyl | silver_static",',
    '    "coverKicker": "<= 36 chars, e.g. LATE-NIGHT MASTER · 124 BPM",',
    '    "coverThesis": "<= 105 chars, 1 knockout sentence for the reactive cover"',
    '  },',
    '  "chapters": {',
    '    "the_archive": {',
    '      "headline": "<= 65 chars",',
    '      "take": "<= 210 chars (1-2 sharp sentences MAX, zero fluff)",',
    '      "peakCallout": "<= 85 chars, micro-note pinned on the timeline peak bar",',
    '      "topArtistTake": "<= 85 chars, micro-comment pinned on Artist #1",',
    '      "albumShelfTake": "<= 85 chars on saved full albums, or \\"\\" when 0"',
    '    },',
    '    "sonic_dna": {',
    '      "headline": "<= 65 chars",',
    '      "take": "<= 210 chars (1-2 sharp sentences MAX)",',
    '      "focusQuadrant": "euphoria | tension | calm | melancholy",',
    '      "quadrantTag": "<= 80 chars, pinned callout inside the highlighted quadrant",',
    '      "studioReadings": [',
    '        { "label": "<= 32 chars (e.g. Pulse 124 BPM)", "take": "<= 85 chars" },',
    '        { "label": "<= 32 chars (e.g. Master -5.4 dB)", "take": "<= 85 chars" },',
    '        { "label": "<= 32 chars (e.g. Key / Mode)", "take": "<= 85 chars" }',
    '      ]',
    '    },',
    '    "the_contrast": {',
    '      "headline": "<= 65 chars",',
    '      "take": "<= 210 chars (1-2 sharp sentences MAX)",',
    '      "duelVerdictTag": "<= 48 chars, sharp badge centered on the VS clash bar",',
    '      "undergroundCaption": "<= 90 chars, razor-sharp 1-liner inside the #1 Underground card",',
    '      "mainstreamCaption": "<= 90 chars, razor-sharp 1-liner inside the #1 Mainstream card"',
    '    },',
    '    "the_evolution": {',
    '      "headline": "<= 65 chars",',
    '      "take": "<= 210 chars (1-2 sharp sentences MAX)",',
    '      "focusTrait": "valence | energy | danceability | acousticness | explicit",',
    '      "pivotCallout": "<= 95 chars, callout pinned on the highlighted trait or decade pivot",',
    '      "genreShiftTake": "<= 95 chars, 1-line take on rising vs fading genres or decades"',
    '    }',
    '  },',
    '  "verdict": {',
    '    "archetypeTag": "<= 36 chars (2-4 words)",',
    '    "headline": "<= 95 chars, cover pull-quote verdict",',
    '    "summary": "<= 220 chars (2 tight sentences MAX, never an essay)",',
    '    "spectra": [',
    '      {',
    '        "title": "<= 48 chars, name of the real listening tension",',
    '        "leftPole": "<= 28 chars with real stat (e.g. Underground 8/100)",',
    '        "rightPole": "<= 28 chars with real stat (e.g. Arena 94/100)",',
    '        "balanceRatio": 68,',
    '        "take": "<= 105 chars, 1 sharp line dissecting this tension",',
    '        "severity": "contradiction | highlight | notice"',
    '      }',
    '    ],',
    '    "shareQuote": "<= 135 chars, punchy quote for vertical PNG card"',
    '  },',
    '  "explorer": {',
    '    "quadrant": "<= 170 chars (1-2 technical sentences)",',
    '    "tonality": "<= 170 chars (1-2 technical sentences)",',
    '    "tempoAndLoudness": "<= 170 chars (1-2 technical sentences)",',
    '    "popularityAndRankings": "<= 170 chars (1-2 technical sentences)"',
    '  }',
    '}',
    '',
    'Additional requirements:',
    '- Include exactly 3 distinct items in verdict.spectra (with integer balanceRatio 0-100 reflecting where the user leans between leftPole and rightPole).',
    '- Include 2 or 3 items in sonic_dna.studioReadings grounded in real numbers (BPM, dB, key/mode).',
    contextNotes,
    '',
    'SummaryPayload (sole source of truth):',
    payloadJson,
  ].join('\n');
}

export function buildStoryAiPrompt(
  analysis: LibraryAnalysis,
  locale: Locale,
  story: StoryDefinition = OFF_THE_RECORD_STORY,
): BuiltAiPrompt {
  const payload = story.buildSummaryPayload(analysis, locale, {
    topN: 10,
    extremesLimit: 5,
  });
  const payloadJson = JSON.stringify(payload, null, 2);
  const systemPrompt = buildSystemPrompt(story, locale);
  const userPrompt = buildUserPrompt(
    locale,
    payloadJson,
    payload.archive.hasValidTimeline,
    payload.archive.savedAlbumsCount,
    payload.evolution.mode,
  );

  assertOutboundAiPrivacy(payload, `${systemPrompt}\n${userPrompt}`);

  return {
    systemPrompt,
    userPrompt,
    payload,
    payloadJson,
    payloadBytes: utf8ByteLength(payloadJson),
  };
}
