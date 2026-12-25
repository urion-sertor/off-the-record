import {
  assertOutboundAiPrivacy,
  GEMINI_NARRATIVE_RESPONSE_SCHEMA,
  isOpenAiReasoningModel,
  normalizeBaseUrl,
  type AiProviderConfig,
  type BuiltAiPrompt,
} from '../../core/ai';
import { mapHttpStatusToAiError, mapNetworkOrAbortError } from './errors';
import type { AiClientError } from '../../core/ai';

export type FetchLike = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

export type AdapterCallResult =
  | { ok: true; rawText: string }
  | { ok: false; error: AiClientError };

interface GeminiResponsePayload {
  candidates?: Array<{
    finishReason?: string;
    content?: {
      parts?: Array<{
        text?: string;
        thought?: boolean;
      }>;
    };
  }>;
}

interface OpenAiResponsePayload {
  choices?: Array<{
    message?: {
      content?:
        | string
        | Array<{
            type?: string;
            text?: string;
          }>;
    };
  }>;
}

interface AnthropicResponsePayload {
  content?: Array<{
    type?: string;
    text?: string;
  }>;
}

function buildChatCompletionsUrl(baseUrl: string): string {
  const cleaned = baseUrl.replace(/\/chat\/completions\/?$/i, '').replace(/\/+$/, '');
  return `${cleaned}/chat/completions`;
}

async function executeJsonPost(
  url: string,
  headers: Record<string, string>,
  bodyObj: unknown,
  config: AiProviderConfig,
  prompt: BuiltAiPrompt,
  fetchImpl: FetchLike,
  signal?: AbortSignal,
): Promise<{ ok: true; data: unknown } | { ok: false; error: AiClientError }> {
  const serializedBody = JSON.stringify(bodyObj);
  // Defense-in-depth: assert privacy on exact wire payload right before fetch
  assertOutboundAiPrivacy(prompt.payload, serializedBody);

  let response: Response;
  let rawBody: string;
  try {
    response = await fetchImpl(url, {
      method: 'POST',
      headers,
      body: serializedBody,
      signal,
    });
    rawBody = await response.text();
  } catch (error) {
    return {
      ok: false,
      error: mapNetworkOrAbortError(config, error),
    };
  }

  if (!response.ok) {
    return {
      ok: false,
      error: mapHttpStatusToAiError(config, response.status, rawBody),
    };
  }

  try {
    return { ok: true, data: JSON.parse(rawBody) };
  } catch {
    return {
      ok: false,
      error: {
        code: 'MALFORMED_JSON',
        provider: config.provider,
        status: response.status,
        message: {
          es: 'El proveedor devolvió una respuesta HTTP no interpretable como JSON.',
          en: 'The provider returned an HTTP body that could not be parsed as JSON.',
        },
      },
    };
  }
}

export async function callGeminiAdapter(
  config: AiProviderConfig,
  prompt: BuiltAiPrompt,
  fetchImpl: FetchLike,
  signal?: AbortSignal,
): Promise<AdapterCallResult> {
  const modelId = encodeURIComponent(config.model.trim());
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent`;

  const body = {
    systemInstruction: {
      parts: [{ text: prompt.systemPrompt }],
    },
    contents: [
      {
        role: 'user',
        parts: [{ text: prompt.userPrompt }],
      },
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: GEMINI_NARRATIVE_RESPONSE_SCHEMA,
      temperature: 0.7,
    },
  };

  const result = await executeJsonPost(
    url,
    {
      'Content-Type': 'application/json',
      'x-goog-api-key': config.apiKey.trim(),
    },
    body,
    config,
    prompt,
    fetchImpl,
    signal,
  );

  if (!result.ok) return result;

  const data = result.data as GeminiResponsePayload;
  const candidate = data.candidates?.[0];
  const parts = candidate?.content?.parts ?? [];
  // Filter out internal reasoning parts (`thought: true`) emitted by thinking models
  const text = parts
    .filter((part) => part.thought !== true && typeof part.text === 'string')
    .map((part) => part.text ?? '')
    .join('')
    .trim();

  if (!text) {
    return {
      ok: false,
      error: {
        code: 'MALFORMED_JSON',
        provider: 'gemini',
        detail: candidate?.finishReason ? `finishReason=${candidate.finishReason}` : undefined,
        message: {
          es: 'Google Gemini devolvió una respuesta vacía sin contenido textual.',
          en: 'Google Gemini returned an empty response with no text content.',
        },
      },
    };
  }

  return { ok: true, rawText: text };
}

export async function callOpenAiCompatibleAdapter(
  config: AiProviderConfig,
  prompt: BuiltAiPrompt,
  fetchImpl: FetchLike,
  signal?: AbortSignal,
): Promise<AdapterCallResult> {
  let endpointUrl = 'https://api.openai.com/v1/chat/completions';

  if (config.provider === 'openai_compatible') {
    const normalized = normalizeBaseUrl(config.baseUrl ?? '');
    if (!normalized.ok) {
      return {
        ok: false,
        error: {
          code: 'INVALID_BASE_URL',
          provider: config.provider,
          detail: normalized.reason,
          message: {
            es: 'La URL del endpoint compatible con OpenAI no es válida.',
            en: 'The OpenAI-compatible endpoint URL is invalid.',
          },
          hint: {
            es: 'Usa https://... o http://localhost:11434/v1 para Ollama local.',
            en: 'Use https://... or http://localhost:11434/v1 for local Ollama.',
          },
        },
      };
    }
    endpointUrl = buildChatCompletionsUrl(normalized.url);
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  const trimmedKey = config.apiKey.trim();
  if (trimmedKey.length > 0) {
    headers.Authorization = `Bearer ${trimmedKey}`;
  }

  const omitTemperature =
    config.provider === 'openai' && isOpenAiReasoningModel(config.model);

  const body: Record<string, unknown> = {
    model: config.model.trim(),
    messages: [
      { role: 'system', content: prompt.systemPrompt },
      { role: 'user', content: prompt.userPrompt },
    ],
    response_format: { type: 'json_object' },
  };
  if (!omitTemperature) {
    body.temperature = 0.7;
  }

  const result = await executeJsonPost(
    endpointUrl,
    headers,
    body,
    config,
    prompt,
    fetchImpl,
    signal,
  );

  if (!result.ok) return result;

  const data = result.data as OpenAiResponsePayload;
  const content = data.choices?.[0]?.message?.content;

  let text = '';
  if (typeof content === 'string') {
    text = content.trim();
  } else if (Array.isArray(content)) {
    text = content
      .filter((part) => typeof part?.text === 'string')
      .map((part) => part.text ?? '')
      .join('')
      .trim();
  }

  if (!text) {
    return {
      ok: false,
      error: {
        code: 'MALFORMED_JSON',
        provider: config.provider,
        message: {
          es: 'El modelo devolvió una respuesta vacía.',
          en: 'The model returned an empty response.',
        },
      },
    };
  }

  return { ok: true, rawText: text };
}

export async function callAnthropicAdapter(
  config: AiProviderConfig,
  prompt: BuiltAiPrompt,
  fetchImpl: FetchLike,
  signal?: AbortSignal,
): Promise<AdapterCallResult> {
  const url = 'https://api.anthropic.com/v1/messages';

  const body = {
    model: config.model.trim(),
    max_tokens: 2400,
    temperature: 0.7,
    system: prompt.systemPrompt,
    messages: [
      {
        role: 'user',
        content: prompt.userPrompt,
      },
    ],
  };

  const result = await executeJsonPost(
    url,
    {
      'Content-Type': 'application/json',
      'x-api-key': config.apiKey.trim(),
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body,
    config,
    prompt,
    fetchImpl,
    signal,
  );

  if (!result.ok) return result;

  const data = result.data as AnthropicResponsePayload;
  const text = (data.content ?? [])
    .filter((block) => block.type === 'text' && typeof block.text === 'string')
    .map((block) => block.text ?? '')
    .join('')
    .trim();

  if (!text) {
    return {
      ok: false,
      error: {
        code: 'MALFORMED_JSON',
        provider: 'anthropic',
        message: {
          es: 'Anthropic devolvió una respuesta sin bloques de texto.',
          en: 'Anthropic returned a response without text blocks.',
        },
      },
    };
  }

  return { ok: true, rawText: text };
}
