import {
  AI_PROVIDER_ORDER,
  isLocalOllamaEndpoint,
  normalizeBaseUrl,
  requiresApiKey,
} from '../../core/ai/providers';
import type {
  AiProviderConfig,
  AiProviderId,
  OpenAiCompatiblePresetId,
} from '../../core/ai/types';

export const BYOK_STORAGE_KEY = 'off-the-record:byok:v1';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface StorageEnvironment {
  session?: StorageLike | null;
  local?: StorageLike | null;
}

export interface StoredByokSettings extends AiProviderConfig {
  rememberInBrowser: boolean;
}

function tryReadStorage(getter: () => StorageLike): StorageLike | null {
  try {
    return getter();
  } catch {
    return null;
  }
}

function getDefaultStorageEnvironment(): StorageEnvironment {
  if (typeof window === 'undefined') {
    return { session: null, local: null };
  }
  return {
    session: tryReadStorage(() => window.sessionStorage),
    local: tryReadStorage(() => window.localStorage),
  };
}

function isProviderId(value: unknown): value is AiProviderId {
  return typeof value === 'string' && (AI_PROVIDER_ORDER as readonly string[]).includes(value);
}

function isCompatiblePreset(value: unknown): value is OpenAiCompatiblePresetId {
  return value === 'ollama' || value === 'openrouter' || value === 'custom';
}

function parseStoredSettings(
  raw: string | null,
  fallbackRemember: boolean,
): StoredByokSettings | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object' || !isProviderId(parsed.provider)) {
      return null;
    }

    const model = typeof parsed.model === 'string' ? parsed.model : '';
    const apiKey = typeof parsed.apiKey === 'string' ? parsed.apiKey : '';
    const baseUrl = typeof parsed.baseUrl === 'string' ? parsed.baseUrl : undefined;
    const compatiblePreset = isCompatiblePreset(parsed.compatiblePreset)
      ? parsed.compatiblePreset
      : undefined;

    return {
      provider: parsed.provider,
      apiKey,
      model,
      baseUrl,
      compatiblePreset,
      rememberInBrowser:
        typeof parsed.rememberInBrowser === 'boolean'
          ? parsed.rememberInBrowser
          : fallbackRemember,
    };
  } catch {
    return null;
  }
}

export function loadStoredByokSettings(
  env: StorageEnvironment = getDefaultStorageEnvironment(),
): StoredByokSettings | null {
  try {
    const fromSession = parseStoredSettings(env.session?.getItem(BYOK_STORAGE_KEY) ?? null, false);
    if (fromSession) {
      return { ...fromSession, rememberInBrowser: false };
    }
  } catch {
    // Ignore storage read restrictions
  }

  try {
    const fromLocal = parseStoredSettings(env.local?.getItem(BYOK_STORAGE_KEY) ?? null, true);
    if (fromLocal) {
      return { ...fromLocal, rememberInBrowser: true };
    }
  } catch {
    // Ignore storage read restrictions
  }

  return null;
}

export function saveStoredByokSettings(
  settings: StoredByokSettings,
  env: StorageEnvironment = getDefaultStorageEnvironment(),
): void {
  const payload = JSON.stringify({
    provider: settings.provider,
    apiKey: settings.apiKey,
    model: settings.model,
    baseUrl: settings.baseUrl,
    compatiblePreset: settings.compatiblePreset,
    rememberInBrowser: settings.rememberInBrowser,
  });

  if (settings.rememberInBrowser) {
    try {
      env.local?.setItem(BYOK_STORAGE_KEY, payload);
    } catch {
      // Ignore quota / private browsing errors
    }
    try {
      env.session?.removeItem(BYOK_STORAGE_KEY);
    } catch {
      // Ignore storage restrictions
    }
    return;
  }

  try {
    env.session?.setItem(BYOK_STORAGE_KEY, payload);
  } catch {
    // Ignore quota / private browsing errors
  }
  try {
    env.local?.removeItem(BYOK_STORAGE_KEY);
  } catch {
    // Ignore storage restrictions
  }
}

export function clearStoredByokSettings(
  env: StorageEnvironment = getDefaultStorageEnvironment(),
): void {
  try {
    env.session?.removeItem(BYOK_STORAGE_KEY);
  } catch {
    // Ignore
  }
  try {
    env.local?.removeItem(BYOK_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function isByokConfigReady(config: AiProviderConfig | null): boolean {
  if (!config) return false;
  if (!config.model.trim()) return false;

  if (config.provider === 'openai_compatible') {
    const urlCheck = normalizeBaseUrl(config.baseUrl ?? '');
    if (!urlCheck.ok) return false;
    if (!requiresApiKey(config) && isLocalOllamaEndpoint(urlCheck.url)) {
      return true;
    }
  }

  if (requiresApiKey(config) && config.apiKey.trim().length === 0) {
    return false;
  }

  return true;
}
