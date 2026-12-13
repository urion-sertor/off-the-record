import { z } from 'zod';

// Avoid Zod v4's `new Function()` JIT capability probe so strict `script-src 'self'` CSPs
// never emit a `securitypolicyviolation` event during schema initialization or validation.
z.config({ jitless: true });

const optionalMicroNote = z
  .union([z.string(), z.null()])
  .optional()
  .transform((value) => {
    if (typeof value !== 'string') return null;
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  })
  .refine((value) => value === null || value.length <= 150, {
    message: 'albumShelfTake must be at most 150 characters',
  });

export const AiVisualDirectionSchema = z.object({
  motionProfile: z.enum(['high_voltage', 'nocturnal_pulse', 'vinyl_drift', 'velvet_slow']),
  atmosphere: z.enum(['amber_tape', 'vermilion_heat', 'midnight_vinyl', 'silver_static']),
  coverKicker: z.string().trim().min(3).max(65),
  coverThesis: z.string().trim().min(12).max(165),
});

export const AiArchiveChapterSchema = z.object({
  headline: z.string().trim().min(3).max(95),
  take: z.string().trim().min(15).max(320),
  peakCallout: z.string().trim().min(6).max(140),
  topArtistTake: z.string().trim().min(6).max(140),
  albumShelfTake: optionalMicroNote,
});

export const AiStudioReadingSchema = z.object({
  label: z.string().trim().min(2).max(48),
  take: z.string().trim().min(8).max(140),
});

export const AiSonicDnaChapterSchema = z.object({
  headline: z.string().trim().min(3).max(95),
  take: z.string().trim().min(15).max(320),
  focusQuadrant: z.enum(['euphoria', 'tension', 'calm', 'melancholy']),
  quadrantTag: z.string().trim().min(6).max(130),
  studioReadings: z.array(AiStudioReadingSchema).min(2).max(3),
});

export const AiContrastChapterSchema = z.object({
  headline: z.string().trim().min(3).max(95),
  take: z.string().trim().min(15).max(320),
  duelVerdictTag: z.string().trim().min(3).max(75),
  undergroundCaption: z.string().trim().min(8).max(145),
  mainstreamCaption: z.string().trim().min(8).max(145),
});

export const AiEvolutionChapterSchema = z.object({
  headline: z.string().trim().min(3).max(95),
  take: z.string().trim().min(15).max(320),
  focusTrait: z.enum(['valence', 'energy', 'danceability', 'acousticness', 'explicit']),
  pivotCallout: z.string().trim().min(8).max(150),
  genreShiftTake: z.string().trim().min(8).max(150),
});

export const AiContradictionSpectrumSchema = z.object({
  title: z.string().trim().min(3).max(75),
  leftPole: z.string().trim().min(2).max(48),
  rightPole: z.string().trim().min(2).max(48),
  balanceRatio: z.number().min(0).max(100),
  take: z.string().trim().min(10).max(175),
  severity: z.enum(['contradiction', 'highlight', 'notice']),
});

export const AiVerdictNarrativeSchema = z.object({
  archetypeTag: z.string().trim().min(2).max(58),
  headline: z.string().trim().min(6).max(140),
  summary: z.string().trim().min(15).max(340),
  spectra: z.array(AiContradictionSpectrumSchema).min(2).max(4),
  shareQuote: z.string().trim().min(10).max(175),
});

export const AiExplorerCapsulesSchema = z.object({
  quadrant: z.string().trim().min(12).max(240),
  tonality: z.string().trim().min(12).max(240),
  tempoAndLoudness: z.string().trim().min(12).max(240),
  popularityAndRankings: z.string().trim().min(12).max(240),
});

export const AiStoryNarrativeInputSchema = z.object({
  schemaVersion: z.literal('1.0').optional(),
  locale: z.enum(['es', 'en']).optional(),
  visualDirection: AiVisualDirectionSchema,
  chapters: z.object({
    the_archive: AiArchiveChapterSchema,
    sonic_dna: AiSonicDnaChapterSchema,
    the_contrast: AiContrastChapterSchema,
    the_evolution: AiEvolutionChapterSchema,
  }),
  verdict: AiVerdictNarrativeSchema,
  explorer: AiExplorerCapsulesSchema,
});

export const GEMINI_NARRATIVE_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    schemaVersion: { type: 'STRING', enum: ['1.0'] },
    locale: { type: 'STRING', enum: ['es', 'en'] },
    visualDirection: {
      type: 'OBJECT',
      description: 'Visual choreography and pacing directives for the interactive UI.',
      properties: {
        motionProfile: {
          type: 'STRING',
          enum: ['high_voltage', 'nocturnal_pulse', 'vinyl_drift', 'velvet_slow'],
        },
        atmosphere: {
          type: 'STRING',
          enum: ['amber_tape', 'vermilion_heat', 'midnight_vinyl', 'silver_static'],
        },
        coverKicker: {
          type: 'STRING',
          description: 'Ultra-short uppercase eyebrow tag (max 36 chars).',
        },
        coverThesis: {
          type: 'STRING',
          description: 'One knockout sentence capturing the user sonic identity (max 105 chars).',
        },
      },
      required: ['motionProfile', 'atmosphere', 'coverKicker', 'coverThesis'],
    },
    chapters: {
      type: 'OBJECT',
      properties: {
        the_archive: {
          type: 'OBJECT',
          properties: {
            headline: { type: 'STRING', description: 'Sharp headline (max 65 chars).' },
            take: {
              type: 'STRING',
              description: '1-2 punchy sentences ONLY (max 210 chars). Never an essay.',
            },
            peakCallout: {
              type: 'STRING',
              description: 'Micro-annotation pinned onto the timeline peak bar (max 85 chars).',
            },
            topArtistTake: {
              type: 'STRING',
              description: 'Micro-comment pinned beside the #1 artist (max 85 chars).',
            },
            albumShelfTake: {
              type: 'STRING',
              description:
                'Short micro-note on saved albums (max 85 chars), or empty string if savedAlbumsCount is 0.',
            },
          },
          required: ['headline', 'take', 'peakCallout', 'topArtistTake', 'albumShelfTake'],
        },
        sonic_dna: {
          type: 'OBJECT',
          properties: {
            headline: { type: 'STRING', description: 'Sharp headline (max 65 chars).' },
            take: {
              type: 'STRING',
              description: '1-2 punchy sentences ONLY (max 210 chars). Never an essay.',
            },
            focusQuadrant: {
              type: 'STRING',
              enum: ['euphoria', 'tension', 'calm', 'melancholy'],
            },
            quadrantTag: {
              type: 'STRING',
              description: 'Short callout pinned on the highlighted quadrant (max 80 chars).',
            },
            studioReadings: {
              type: 'ARRAY',
              description: '2 or 3 crisp studio telemetry micro-reads (BPM, dB, Key/Mode).',
              items: {
                type: 'OBJECT',
                properties: {
                  label: { type: 'STRING', description: 'Short metric label (max 32 chars).' },
                  take: { type: 'STRING', description: 'One razor-sharp line (max 85 chars).' },
                },
                required: ['label', 'take'],
              },
            },
          },
          required: ['headline', 'take', 'focusQuadrant', 'quadrantTag', 'studioReadings'],
        },
        the_contrast: {
          type: 'OBJECT',
          properties: {
            headline: { type: 'STRING', description: 'Sharp headline (max 65 chars).' },
            take: {
              type: 'STRING',
              description: '1-2 punchy sentences ONLY (max 210 chars). Never an essay.',
            },
            duelVerdictTag: {
              type: 'STRING',
              description: 'Punchy badge centered on the VS clash bar (max 48 chars).',
            },
            undergroundCaption: {
              type: 'STRING',
              description: 'Sharp 1-liner pinned inside the #1 underground card (max 90 chars).',
            },
            mainstreamCaption: {
              type: 'STRING',
              description: 'Sharp 1-liner pinned inside the #1 mainstream card (max 90 chars).',
            },
          },
          required: [
            'headline',
            'take',
            'duelVerdictTag',
            'undergroundCaption',
            'mainstreamCaption',
          ],
        },
        the_evolution: {
          type: 'OBJECT',
          properties: {
            headline: { type: 'STRING', description: 'Sharp headline (max 65 chars).' },
            take: {
              type: 'STRING',
              description: '1-2 punchy sentences ONLY (max 210 chars). Never an essay.',
            },
            focusTrait: {
              type: 'STRING',
              enum: ['valence', 'energy', 'danceability', 'acousticness', 'explicit'],
            },
            pivotCallout: {
              type: 'STRING',
              description: 'Callout pinned on the highlighted trait or decade shift (max 95 chars).',
            },
            genreShiftTake: {
              type: 'STRING',
              description: '1-line take on rising vs fading genres or decade span (max 95 chars).',
            },
          },
          required: ['headline', 'take', 'focusTrait', 'pivotCallout', 'genreShiftTake'],
        },
      },
      required: ['the_archive', 'sonic_dna', 'the_contrast', 'the_evolution'],
    },
    verdict: {
      type: 'OBJECT',
      properties: {
        archetypeTag: { type: 'STRING', description: '2-4 word archetype label (max 36 chars).' },
        headline: { type: 'STRING', description: 'Memorable pull-quote headline (max 95 chars).' },
        summary: {
          type: 'STRING',
          description: 'Tight 2-sentence psychological synthesis (max 220 chars). Never an essay.',
        },
        spectra: {
          type: 'ARRAY',
          description: '3 visual opposing-pole tension meters grounded in real metrics.',
          items: {
            type: 'OBJECT',
            properties: {
              title: { type: 'STRING', description: 'Short tension title (max 48 chars).' },
              leftPole: { type: 'STRING', description: 'Left pole with real value (max 28 chars).' },
              rightPole: {
                type: 'STRING',
                description: 'Right pole with real value (max 28 chars).',
              },
              balanceRatio: {
                type: 'INTEGER',
                description: 'Needle position 0-100 between leftPole (0) and rightPole (100).',
              },
              take: {
                type: 'STRING',
                description: '1 razor-sharp line dissecting this tension (max 105 chars).',
              },
              severity: { type: 'STRING', enum: ['contradiction', 'highlight', 'notice'] },
            },
            required: ['title', 'leftPole', 'rightPole', 'balanceRatio', 'take', 'severity'],
          },
        },
        shareQuote: {
          type: 'STRING',
          description: 'Punchy vertical share-card quote (max 135 chars).',
        },
      },
      required: ['archetypeTag', 'headline', 'summary', 'spectra', 'shareQuote'],
    },
    explorer: {
      type: 'OBJECT',
      properties: {
        quadrant: { type: 'STRING', description: '1-2 short technical sentences (max 170 chars).' },
        tonality: { type: 'STRING', description: '1-2 short technical sentences (max 170 chars).' },
        tempoAndLoudness: {
          type: 'STRING',
          description: '1-2 short technical sentences (max 170 chars).',
        },
        popularityAndRankings: {
          type: 'STRING',
          description: '1-2 short technical sentences (max 170 chars).',
        },
      },
      required: ['quadrant', 'tonality', 'tempoAndLoudness', 'popularityAndRankings'],
    },
  },
  required: ['schemaVersion', 'locale', 'visualDirection', 'chapters', 'verdict', 'explorer'],
} as const;
