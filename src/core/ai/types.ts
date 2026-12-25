import type { LocalizedText } from '../parser';
import type { ValenceEnergyQuadrant } from '../stats';
import type { Locale, SummaryPayload } from '../stories';

export type AiProviderId = 'gemini' | 'openai' | 'anthropic' | 'openai_compatible';

export type OpenAiCompatiblePresetId = 'ollama' | 'openrouter' | 'custom';

export type AiMotionProfile =
  | 'high_voltage'
  | 'nocturnal_pulse'
  | 'vinyl_drift'
  | 'velvet_slow';

export type AiAtmospherePreset =
  | 'amber_tape'
  | 'vermilion_heat'
  | 'midnight_vinyl'
  | 'silver_static';

export type AiEvolutionFocusTrait =
  | 'valence'
  | 'energy'
  | 'danceability'
  | 'acousticness'
  | 'explicit';

export type AiObservationSeverity = 'contradiction' | 'highlight' | 'notice';

export interface AiVisualDirection {
  motionProfile: AiMotionProfile;
  atmosphere: AiAtmospherePreset;
  coverKicker: string;
  coverThesis: string;
}

export interface AiArchiveChapter {
  headline: string;
  take: string;
  peakCallout: string;
  topArtistTake: string;
  albumShelfTake: string | null;
}

export interface AiStudioReading {
  label: string;
  take: string;
}

export interface AiSonicDnaChapter {
  headline: string;
  take: string;
  focusQuadrant: ValenceEnergyQuadrant;
  quadrantTag: string;
  studioReadings: AiStudioReading[];
}

export interface AiContrastChapter {
  headline: string;
  take: string;
  duelVerdictTag: string;
  undergroundCaption: string;
  mainstreamCaption: string;
}

export interface AiEvolutionChapter {
  headline: string;
  take: string;
  focusTrait: AiEvolutionFocusTrait;
  pivotCallout: string;
  genreShiftTake: string;
}

export interface AiContradictionSpectrum {
  title: string;
  leftPole: string;
  rightPole: string;
  balanceRatio: number;
  take: string;
  severity: AiObservationSeverity;
}

export interface AiVerdictNarrative {
  archetypeTag: string;
  headline: string;
  summary: string;
  spectra: AiContradictionSpectrum[];
  shareQuote: string;
}

export interface AiExplorerCapsules {
  quadrant: string;
  tonality: string;
  tempoAndLoudness: string;
  popularityAndRankings: string;
}

export interface AiStoryNarrative {
  schemaVersion: '1.0';
  locale: Locale;
  visualDirection: AiVisualDirection;
  chapters: {
    the_archive: AiArchiveChapter;
    sonic_dna: AiSonicDnaChapter;
    the_contrast: AiContrastChapter;
    the_evolution: AiEvolutionChapter;
  };
  verdict: AiVerdictNarrative;
  explorer: AiExplorerCapsules;
}

export interface AiProviderModelPreset {
  id: string;
  label: string;
  note: LocalizedText;
}

export interface AiProviderCatalogEntry {
  id: AiProviderId;
  label: string;
  shortLabel: string;
  keyPlaceholder: LocalizedText;
  keyDocsUrl: string;
  defaultModel: string;
  presets: readonly AiProviderModelPreset[];
}

export interface OpenAiCompatibleEndpointPreset {
  id: OpenAiCompatiblePresetId;
  label: LocalizedText;
  baseUrl: string;
  defaultModel: string;
  apiKeyOptional: boolean;
  suggestedModels: readonly AiProviderModelPreset[];
}

export interface AiProviderConfig {
  provider: AiProviderId;
  apiKey: string;
  model: string;
  baseUrl?: string;
  compatiblePreset?: OpenAiCompatiblePresetId;
}

export type AiErrorCode =
  | 'MISSING_API_KEY'
  | 'INVALID_BASE_URL'
  | 'INVALID_MODEL'
  | 'PRIVACY_VIOLATION'
  | 'UNAUTHORIZED'
  | 'RATE_LIMITED'
  | 'MODEL_NOT_FOUND'
  | 'PROVIDER_ERROR'
  | 'NETWORK_OR_CORS'
  | 'ABORTED'
  | 'MALFORMED_JSON'
  | 'SCHEMA_VALIDATION_FAILED';

export interface AiClientError {
  code: AiErrorCode;
  provider: AiProviderId;
  status?: number;
  message: LocalizedText;
  hint?: LocalizedText;
  detail?: string;
}

export type AiGenerationResult =
  | {
      ok: true;
      narrative: AiStoryNarrative;
      provider: AiProviderId;
      model: string;
      generatedAtIso: string;
    }
  | {
      ok: false;
      error: AiClientError;
    };

export interface BuiltAiPrompt {
  systemPrompt: string;
  userPrompt: string;
  payload: SummaryPayload;
  payloadJson: string;
  payloadBytes: number;
}

export interface PayloadPrivacyInspection {
  payloadJson: string;
  payloadBytes: number;
  datasetsCount: number;
  extremeTracksCount: number;
  zeroTrackUris: boolean;
  zeroIsrcs: boolean;
  zeroAddedBy: boolean;
  zeroRawRows: boolean;
}

export type ParseNarrativeResult =
  | {
      ok: true;
      narrative: AiStoryNarrative;
    }
  | {
      ok: false;
      code: 'MALFORMED_JSON' | 'SCHEMA_VALIDATION_FAILED';
      detail: string;
    };
