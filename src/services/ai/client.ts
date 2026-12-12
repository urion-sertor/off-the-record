import {
  buildStoryAiPrompt,
  normalizeBaseUrl,
  parseAiNarrativeResponse,
  requiresApiKey,
  type AiGenerationResult,
  type AiProviderConfig,
  type BuiltAiPrompt,
} from '../../core/ai';
import type { LibraryAnalysis } from '../../core/stats';
import { OFF_THE_RECORD_STORY, type Locale, type StoryDefinition } from '../../core/stories';
import {
  callAnthropicAdapter,
  callGeminiAdapter,
  callOpenAiCompatibleAdapter,
  type AdapterCallResult,
  type FetchLike,
} from './adapters';

export interface GenerateStoryNarrativeOptions {
  config: AiProviderConfig;
  analysis: LibraryAnalysis;
  locale: Locale;
  story?: StoryDefinition;
  fetchImpl?: FetchLike;
  signal?: AbortSignal;
}

export async function generateStoryNarrative({
  config,
  analysis,
  locale,
  story = OFF_THE_RECORD_STORY,
  fetchImpl = globalThis.fetch.bind(globalThis),
  signal,
}: GenerateStoryNarrativeOptions): Promise<AiGenerationResult> {
  if (!config.model.trim()) {
    return {
      ok: false,
      error: {
        code: 'INVALID_MODEL',
        provider: config.provider,
        message: {
          es: 'Indica un modelo antes de consultar a la IA.',
          en: 'Specify a model ID before calling the AI provider.',
        },
      },
    };
  }

  if (config.provider === 'openai_compatible') {
    const urlResult = normalizeBaseUrl(config.baseUrl ?? '');
    if (!urlResult.ok) {
      return {
        ok: false,
        error: {
          code: 'INVALID_BASE_URL',
          provider: config.provider,
          detail: urlResult.reason,
          message: {
            es: 'La URL del endpoint compatible con OpenAI no es válida.',
            en: 'The OpenAI-compatible endpoint URL is invalid.',
          },
          hint: {
            es: 'Introduce una URL https:// o http://localhost:11434/v1.',
            en: 'Enter an https:// URL or http://localhost:11434/v1.',
          },
        },
      };
    }
  }

  if (requiresApiKey(config) && config.apiKey.trim().length === 0) {
    return {
      ok: false,
      error: {
        code: 'MISSING_API_KEY',
        provider: config.provider,
        message: {
          es: 'Introduce tu API Key para activar el Modo Off The Record.',
          en: 'Enter your API key to unlock Off The Record Mode.',
        },
      },
    };
  }

  let prompt: BuiltAiPrompt;
  try {
    prompt = buildStoryAiPrompt(analysis, locale, story);
  } catch (error) {
    return {
      ok: false,
      error: {
        code: 'PRIVACY_VIOLATION',
        provider: config.provider,
        detail: error instanceof Error ? error.message : 'Privacy validation failed.',
        message: {
          es: 'Envío bloqueado por el contrato de privacidad local.',
          en: 'Request blocked by the local privacy contract.',
        },
      },
    };
  }

  let adapterResult: AdapterCallResult;
  try {
    if (config.provider === 'gemini') {
      adapterResult = await callGeminiAdapter(config, prompt, fetchImpl, signal);
    } else if (config.provider === 'anthropic') {
      adapterResult = await callAnthropicAdapter(config, prompt, fetchImpl, signal);
    } else {
      adapterResult = await callOpenAiCompatibleAdapter(config, prompt, fetchImpl, signal);
    }
  } catch (error) {
    return {
      ok: false,
      error: {
        code: 'PRIVACY_VIOLATION',
        provider: config.provider,
        detail: error instanceof Error ? error.message : 'Unexpected outbound guard error.',
        message: {
          es: 'Envío detenido antes de salir del navegador por seguridad.',
          en: 'Outbound call halted before leaving the browser for safety.',
        },
      },
    };
  }

  if (!adapterResult.ok) {
    return adapterResult;
  }

  const parsed = parseAiNarrativeResponse(adapterResult.rawText, locale);
  if (!parsed.ok) {
    return {
      ok: false,
      error: {
        code: parsed.code,
        provider: config.provider,
        detail: parsed.detail,
        message:
          parsed.code === 'MALFORMED_JSON'
            ? {
                es: 'La IA no devolvió un JSON válido. Puedes reintentar o continuar en Modo Base.',
                en: 'The AI did not return valid JSON. You can retry or continue in Base Mode.',
              }
            : {
                es: 'La respuesta de la IA no cumplió la estructura esperada (Zod). Se mantiene el Modo Base.',
                en: 'The AI response did not match the expected schema (Zod). Base Mode stays active.',
              },
        hint: {
          es: 'Algunos modelos locales muy pequeños truncan el JSON. Prueba a regenerar o usar otro modelo.',
          en: 'Very small local models occasionally truncate JSON. Try regenerating or switching models.',
        },
      },
    };
  }

  return {
    ok: true,
    narrative: parsed.narrative,
    provider: config.provider,
    model: config.model.trim(),
    generatedAtIso: new Date().toISOString(),
  };
}
