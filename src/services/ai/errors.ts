import {
  AI_PROVIDER_CATALOG,
  isLocalOllamaEndpoint,
  type AiClientError,
  type AiProviderConfig,
  type AiProviderId,
} from '../../core/ai';

export function redactSecretFromText(text: string, apiKey: string): string {
  const trimmedKey = apiKey.trim();
  if (!trimmedKey || trimmedKey.length < 4) {
    return text;
  }
  return text.split(trimmedKey).join('[REDACTED]');
}

function extractProviderErrorDetail(rawBody: string, apiKey: string): string | undefined {
  const trimmed = rawBody.trim();
  if (!trimmed) return undefined;

  let extracted = trimmed;
  try {
    const parsed = JSON.parse(trimmed) as {
      error?: { message?: string } | string;
      message?: string;
    };
    if (typeof parsed?.error === 'string') {
      extracted = parsed.error;
    } else if (typeof parsed?.error?.message === 'string') {
      extracted = parsed.error.message;
    } else if (typeof parsed?.message === 'string') {
      extracted = parsed.message;
    }
  } catch {
    // Keep plain body snippet
  }

  const sanitized = redactSecretFromText(extracted, apiKey).replace(/\s+/g, ' ').trim();
  return sanitized.length > 220 ? `${sanitized.slice(0, 217)}...` : sanitized;
}

export function mapHttpStatusToAiError(
  config: AiProviderConfig,
  status: number,
  rawBody: string,
): AiClientError {
  const provider = config.provider;
  const providerLabel = AI_PROVIDER_CATALOG[provider].label;
  const detail = extractProviderErrorDetail(rawBody, config.apiKey);

  if (status === 401 || status === 403) {
    return {
      code: 'UNAUTHORIZED',
      provider,
      status,
      detail,
      message: {
        es: `${providerLabel} rechazó la API Key (HTTP ${status}).`,
        en: `${providerLabel} rejected the API key (HTTP ${status}).`,
      },
      hint: {
        es: 'Comprueba que la clave no tenga espacios extra, siga activa y tenga permisos para este modelo.',
        en: 'Verify that the key has no extra spaces, is still active, and has access to this model.',
      },
    };
  }

  if (status === 404) {
    return {
      code: 'MODEL_NOT_FOUND',
      provider,
      status,
      detail,
      message: {
        es: `El modelo "${config.model}" no está disponible en ${providerLabel} (HTTP 404).`,
        en: `Model "${config.model}" was not found on ${providerLabel} (HTTP 404).`,
      },
      hint: {
        es: 'Prueba otro preset recomendado o revisa el identificador exacto del modelo.',
        en: 'Try another recommended preset or verify the exact model identifier.',
      },
    };
  }

  if (status === 429) {
    return {
      code: 'RATE_LIMITED',
      provider,
      status,
      detail,
      message: {
        es: `${providerLabel} ha limitado la petición por cuota o tasa (HTTP 429).`,
        en: `${providerLabel} rate-limited or quota-capped the request (HTTP 429).`,
      },
      hint: {
        es: 'Espera unos segundos, revisa tu cuota o cambia a un modelo más ligero.',
        en: 'Wait a few seconds, check your quota, or switch to a lighter model.',
      },
    };
  }

  return {
    code: 'PROVIDER_ERROR',
    provider,
    status,
    detail,
    message: {
      es: `${providerLabel} devolvió un error inesperado (HTTP ${status}).`,
      en: `${providerLabel} returned an unexpected error (HTTP ${status}).`,
    },
    hint: {
      es: 'Tus archivos siguen cargados en memoria y puedes continuar en Modo Base o reintentar.',
      en: 'Your CSV files remain loaded in memory—you can keep using Base Mode or retry.',
    },
  };
}

export function mapNetworkOrAbortError(
  config: AiProviderConfig,
  error: unknown,
): AiClientError {
  const provider: AiProviderId = config.provider;

  if (error instanceof Error && error.name === 'AbortError') {
    return {
      code: 'ABORTED',
      provider,
      message: {
        es: 'Consulta IA cancelada.',
        en: 'AI request canceled.',
      },
    };
  }

  const rawDetail = error instanceof Error ? error.message : String(error ?? '');
  const detail = redactSecretFromText(rawDetail, config.apiKey) || undefined;

  if (provider === 'openai_compatible' && isLocalOllamaEndpoint(config.baseUrl)) {
    return {
      code: 'NETWORK_OR_CORS',
      provider,
      detail,
      message: {
        es: 'No se pudo conectar con Ollama local (error de red o CORS).',
        en: 'Could not reach local Ollama (network or CORS error).',
      },
      hint: {
        es: 'Verifica que Ollama esté en ejecución y habilita CORS en tu terminal con OLLAMA_ORIGINS="*" ollama serve.',
        en: 'Ensure Ollama is running and allow browser CORS with OLLAMA_ORIGINS="*" ollama serve.',
      },
    };
  }

  const providerLabel = AI_PROVIDER_CATALOG[provider].label;
  return {
    code: 'NETWORK_OR_CORS',
    provider,
    detail,
    message: {
      es: `Error de red o bloqueo CORS al contactar con ${providerLabel}.`,
      en: `Network or CORS error while contacting ${providerLabel}.`,
    },
    hint: {
      es: 'Revisa tu conexión, extensiones bloqueadoras o la URL del endpoint. Tus CSVs siguen intactos en Modo Base.',
      en: 'Check your connection, browser blockers, or endpoint URL. Your CSVs remain intact in Base Mode.',
    },
  };
}
