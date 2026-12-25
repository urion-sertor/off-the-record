import type {
  AiProviderCatalogEntry,
  AiProviderConfig,
  AiProviderId,
  OpenAiCompatibleEndpointPreset,
  OpenAiCompatiblePresetId,
} from './types';

export const AI_PROVIDER_ORDER: readonly AiProviderId[] = [
  'gemini',
  'openai',
  'anthropic',
  'openai_compatible',
];

export const OPENAI_COMPATIBLE_PRESETS: Record<
  OpenAiCompatiblePresetId,
  OpenAiCompatibleEndpointPreset
> = {
  ollama: {
    id: 'ollama',
    label: { es: 'Ollama local', en: 'Local Ollama' },
    baseUrl: 'http://localhost:11434/v1',
    defaultModel: 'llama3.2',
    apiKeyOptional: true,
    suggestedModels: [
      {
        id: 'llama3.2',
        label: 'llama3.2',
        note: { es: 'Rápido en local', en: 'Fast local default' },
      },
      {
        id: 'qwen2.5:7b',
        label: 'qwen2.5:7b',
        note: { es: 'Muy sólido en JSON y español', en: 'Strong JSON & multilingual' },
      },
      {
        id: 'mistral',
        label: 'mistral',
        note: { es: 'Equilibrado para prosa', en: 'Balanced prose' },
      },
    ],
  },
  openrouter: {
    id: 'openrouter',
    label: { es: 'OpenRouter', en: 'OpenRouter' },
    baseUrl: 'https://openrouter.ai/api/v1',
    defaultModel: 'google/gemini-3.5-flash',
    apiKeyOptional: false,
    suggestedModels: [
      {
        id: 'google/gemini-3.5-flash',
        label: 'google/gemini-3.5-flash',
        note: { es: 'Rápido y económico', en: 'Fast and cost-effective' },
      },
      {
        id: 'openai/gpt-4.1-mini',
        label: 'openai/gpt-4.1-mini',
        note: { es: 'JSON muy fiable', en: 'Highly reliable JSON' },
      },
      {
        id: 'anthropic/claude-sonnet-5-5',
        label: 'anthropic/claude-sonnet-5-5',
        note: { es: 'Tono editorial afilado', en: 'Sharp editorial prose' },
      },
    ],
  },
  custom: {
    id: 'custom',
    label: { es: 'Endpoint personalizado', en: 'Custom endpoint' },
    baseUrl: '',
    defaultModel: '',
    apiKeyOptional: true,
    suggestedModels: [],
  },
};

export const AI_PROVIDER_CATALOG: Record<AiProviderId, AiProviderCatalogEntry> = {
  gemini: {
    id: 'gemini',
    label: 'Google Gemini',
    shortLabel: 'Gemini',
    keyPlaceholder: { es: 'AIza...', en: 'AIza...' },
    keyDocsUrl: 'https://aistudio.google.com/apikey',
    defaultModel: 'gemini-3.5-flash',
    presets: [
      {
        id: 'gemini-3.5-flash',
        label: 'gemini-3.5-flash',
        note: { es: 'Recomendado · rápido y preciso', en: 'Recommended · fast & sharp' },
      },
      {
        id: 'gemini-3.5-flash-lite',
        label: 'gemini-3.5-flash-lite',
        note: { es: 'Ligero · mínimo consumo', en: 'Lightweight · lowest cost' },
      },
      {
        id: 'gemini-4-hydrogen',
        label: 'gemini-4-hydrogen',
        note: { es: 'Equilibrado · generación 4', en: 'Balanced · 4th generation' },
      },
      {
        id: 'gemini-2.5-flash',
        label: 'gemini-2.5-flash',
        note: { es: 'Alias heredado', en: 'Legacy alias' },
      },
    ],
  },
  openai: {
    id: 'openai',
    label: 'OpenAI',
    shortLabel: 'OpenAI',
    keyPlaceholder: { es: 'sk-...', en: 'sk-...' },
    keyDocsUrl: 'https://platform.openai.com/api-keys',
    defaultModel: 'gpt-4.1-mini',
    presets: [
      {
        id: 'gpt-4.1-mini',
        label: 'gpt-4.1-mini',
        note: { es: 'Recomendado · rápido y JSON limpio', en: 'Recommended · fast & clean JSON' },
      },
      {
        id: 'gpt-5-mini',
        label: 'gpt-5-mini',
        note: { es: 'Razonamiento ligero', en: 'Lightweight reasoning' },
      },
      {
        id: 'gpt-4.1',
        label: 'gpt-4.1',
        note: { es: 'Mayor matiz editorial', en: 'Richer editorial nuance' },
      },
      {
        id: 'gpt-4o-mini',
        label: 'gpt-4o-mini',
        note: { es: 'Compacto clásico', en: 'Compact classic' },
      },
    ],
  },
  anthropic: {
    id: 'anthropic',
    label: 'Anthropic Claude',
    shortLabel: 'Anthropic',
    keyPlaceholder: { es: 'sk-ant-...', en: 'sk-ant-...' },
    keyDocsUrl: 'https://console.anthropic.com/settings/keys',
    defaultModel: 'claude-sonnet-5-5',
    presets: [
      {
        id: 'claude-sonnet-5-5',
        label: 'claude-sonnet-5-5',
        note: { es: 'Recomendado · voz editorial precisa', en: 'Recommended · crisp editorial voice' },
      },
      {
        id: 'claude-haiku-5-5',
        label: 'claude-haiku-5-5',
        note: { es: 'Instantáneo y económico', en: 'Fast and economical' },
      },
      {
        id: 'claude-sonnet-4-5',
        label: 'claude-sonnet-4-5',
        note: { es: 'Alternativa estable', en: 'Stable alternative' },
      },
    ],
  },
  openai_compatible: {
    id: 'openai_compatible',
    label: 'Compatible OpenAI',
    shortLabel: 'Ollama / Custom',
    keyPlaceholder: {
      es: 'sk-or-... (opcional en Ollama)',
      en: 'sk-or-... (optional for Ollama)',
    },
    keyDocsUrl: 'https://ollama.com/',
    defaultModel: OPENAI_COMPATIBLE_PRESETS.ollama.defaultModel,
    presets: OPENAI_COMPATIBLE_PRESETS.ollama.suggestedModels,
  },
};

const HTTPS_URL_PATTERN = /^https:\/\/[a-z0-9.-]+(?::\d{1,5})?(?:\/[^\s?#]*)?$/i;
const LOCAL_HTTP_URL_PATTERN =
  /^http:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d{1,5})?(?:\/[^\s?#]*)?$/i;

export function normalizeBaseUrl(
  rawUrl: string,
): { ok: true; url: string } | { ok: false; reason: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { ok: false, reason: 'Base URL is empty.' };
  }

  const normalized = trimmed.replace(/\/+$/, '');
  if (!HTTPS_URL_PATTERN.test(normalized) && !LOCAL_HTTP_URL_PATTERN.test(normalized)) {
    return {
      ok: false,
      reason: 'Base URL must use https:// (or http://localhost / http://127.0.0.1 for local models).',
    };
  }

  return { ok: true, url: normalized };
}

export function isLocalOllamaEndpoint(baseUrl?: string): boolean {
  if (!baseUrl) return false;
  const trimmed = baseUrl.trim().toLowerCase();
  return (
    LOCAL_HTTP_URL_PATTERN.test(trimmed.replace(/\/+$/, '')) || trimmed.includes(':11434')
  );
}

export function requiresApiKey(config: AiProviderConfig): boolean {
  if (config.provider !== 'openai_compatible') {
    return true;
  }
  if (config.compatiblePreset === 'ollama') {
    return false;
  }
  if (config.compatiblePreset === 'openrouter') {
    return true;
  }
  return !isLocalOllamaEndpoint(config.baseUrl);
}

export function isOpenAiReasoningModel(model: string): boolean {
  return /^(o1|o3|o4|gpt-5)(-|$)/i.test(model.trim());
}

export function createDefaultProviderConfig(
  provider: AiProviderId = 'gemini',
  compatiblePreset: OpenAiCompatiblePresetId = 'ollama',
): AiProviderConfig {
  if (provider === 'openai_compatible') {
    const preset = OPENAI_COMPATIBLE_PRESETS[compatiblePreset];
    return {
      provider,
      apiKey: '',
      model: preset.defaultModel,
      baseUrl: preset.baseUrl,
      compatiblePreset,
    };
  }

  const catalog = AI_PROVIDER_CATALOG[provider];
  return {
    provider,
    apiKey: '',
    model: catalog.defaultModel,
  };
}
