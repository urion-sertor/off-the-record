export {
  assertOutboundAiPrivacy,
  inspectSummaryPayloadPrivacy,
  utf8ByteLength,
} from './privacyGuard';
export { buildStoryAiPrompt, computeLibraryFingerprint } from './promptBuilder';
export {
  AI_PROVIDER_CATALOG,
  AI_PROVIDER_ORDER,
  createDefaultProviderConfig,
  isLocalOllamaEndpoint,
  isOpenAiReasoningModel,
  normalizeBaseUrl,
  OPENAI_COMPATIBLE_PRESETS,
  requiresApiKey,
} from './providers';
export { extractJsonObjectText, parseAiNarrativeResponse } from './responseParser';
export {
  AiArchiveChapterSchema,
  AiContradictionSpectrumSchema,
  AiContrastChapterSchema,
  AiEvolutionChapterSchema,
  AiExplorerCapsulesSchema,
  AiSonicDnaChapterSchema,
  AiStoryNarrativeInputSchema,
  AiStudioReadingSchema,
  AiVerdictNarrativeSchema,
  AiVisualDirectionSchema,
  GEMINI_NARRATIVE_RESPONSE_SCHEMA,
} from './schema';

export type {
  AiArchiveChapter,
  AiAtmospherePreset,
  AiClientError,
  AiContradictionSpectrum,
  AiContrastChapter,
  AiErrorCode,
  AiEvolutionChapter,
  AiEvolutionFocusTrait,
  AiExplorerCapsules,
  AiGenerationResult,
  AiMotionProfile,
  AiObservationSeverity,
  AiProviderCatalogEntry,
  AiProviderConfig,
  AiProviderId,
  AiProviderModelPreset,
  AiSonicDnaChapter,
  AiStoryNarrative,
  AiStudioReading,
  AiVerdictNarrative,
  AiVisualDirection,
  BuiltAiPrompt,
  OpenAiCompatibleEndpointPreset,
  OpenAiCompatiblePresetId,
  ParseNarrativeResult,
  PayloadPrivacyInspection,
} from './types';
