import { useMemo, useRef, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Info,
  KeyRound,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { inspectSummaryPayloadPrivacy } from '../../core/ai/privacyGuard';
import {
  AI_PROVIDER_CATALOG,
  AI_PROVIDER_ORDER,
  createDefaultProviderConfig,
  normalizeBaseUrl,
  OPENAI_COMPATIBLE_PRESETS,
  requiresApiKey,
} from '../../core/ai/providers';
import type { AiProviderId, OpenAiCompatiblePresetId } from '../../core/ai/types';
import type { LibraryAnalysis } from '../../core/stats';
import { buildSummaryPayload, type Locale } from '../../core/stories';
import type { StoredByokSettings } from '../../services/ai';
import { useDialogA11y } from '../components/useDialogA11y';
import { UI_MESSAGES } from '../i18n/messages';

interface ByokModalProps {
  isOpen: boolean;
  locale: Locale;
  initialSettings: StoredByokSettings | null;
  analysis: LibraryAnalysis | null;
  canGenerateNow: boolean;
  onClose: () => void;
  onSaveSettings: (settings: StoredByokSettings, triggerGenerate: boolean) => void;
  onClearSettings: () => void;
}

const COMPATIBLE_PRESET_ORDER: readonly OpenAiCompatiblePresetId[] = [
  'ollama',
  'openrouter',
  'custom',
];

function buildInitialDraft(initial: StoredByokSettings | null): StoredByokSettings {
  if (initial) {
    return { ...initial };
  }
  return {
    ...createDefaultProviderConfig('gemini'),
    rememberInBrowser: false,
  };
}

export function ByokModal({
  isOpen,
  locale,
  initialSettings,
  analysis,
  canGenerateNow,
  onClose,
  onSaveSettings,
  onClearSettings,
}: ByokModalProps) {
  const t = UI_MESSAGES[locale];
  const [draft, setDraft] = useState<StoredByokSettings>(() => buildInitialDraft(initialSettings));
  const [showKey, setShowKey] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [clearedNotice, setClearedNotice] = useState(false);
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useDialogA11y(isOpen, dialogRef, onClose);

  const privacyInspectionResult = useMemo(() => {
    if (!isOpen || !isInspectorOpen || !analysis) return null;
    try {
      const payload = buildSummaryPayload(analysis, locale);
      return { ok: true as const, data: inspectSummaryPayloadPrivacy(payload) };
    } catch (error) {
      return {
        ok: false as const,
        reason: error instanceof Error ? error.message : 'Privacy inspection blocked.',
      };
    }
  }, [analysis, isInspectorOpen, isOpen, locale]);

  if (!isOpen) return null;

  const activeCatalog = AI_PROVIDER_CATALOG[draft.provider];
  const activeCompatiblePreset =
    draft.provider === 'openai_compatible'
      ? OPENAI_COMPATIBLE_PRESETS[draft.compatiblePreset ?? 'ollama']
      : null;

  const suggestedModels =
    draft.provider === 'openai_compatible'
      ? (activeCompatiblePreset?.suggestedModels ?? [])
      : activeCatalog.presets;

  const keyIsRequired = requiresApiKey(draft);

  function handleSelectProvider(provider: AiProviderId) {
    setValidationError(null);
    setClearedNotice(false);
    const defaults = createDefaultProviderConfig(provider, draft.compatiblePreset ?? 'ollama');
    setDraft((prev) => ({
      ...defaults,
      // Keep API key if returning to the same persisted provider
      apiKey:
        initialSettings && initialSettings.provider === provider ? initialSettings.apiKey : '',
      model:
        initialSettings && initialSettings.provider === provider && initialSettings.model
          ? initialSettings.model
          : defaults.model,
      baseUrl:
        provider === 'openai_compatible'
          ? initialSettings?.provider === 'openai_compatible' && initialSettings.baseUrl
            ? initialSettings.baseUrl
            : defaults.baseUrl
          : undefined,
      rememberInBrowser: prev.rememberInBrowser,
    }));
  }

  function handleSelectCompatiblePreset(presetId: OpenAiCompatiblePresetId) {
    const preset = OPENAI_COMPATIBLE_PRESETS[presetId];
    setValidationError(null);
    setDraft((prev) => ({
      ...prev,
      compatiblePreset: presetId,
      baseUrl: preset.baseUrl,
      model: preset.defaultModel || prev.model,
    }));
  }

  function validateAndSubmit(triggerGenerate: boolean) {
    setValidationError(null);
    setClearedNotice(false);

    const trimmedModel = draft.model.trim();
    if (!trimmedModel) {
      setValidationError(t.byok.validationMissingModel);
      return;
    }

    let normalizedUrl: string | undefined = draft.baseUrl;
    if (draft.provider === 'openai_compatible') {
      const urlCheck = normalizeBaseUrl(draft.baseUrl ?? '');
      if (!urlCheck.ok) {
        setValidationError(t.byok.validationInvalidUrl);
        return;
      }
      normalizedUrl = urlCheck.url;
    }

    const trimmedKey = draft.apiKey.trim();
    const cleaned: StoredByokSettings = {
      ...draft,
      apiKey: trimmedKey,
      model: trimmedModel,
      baseUrl: normalizedUrl,
    };

    if (requiresApiKey(cleaned) && trimmedKey.length === 0) {
      setValidationError(t.byok.validationMissingKey);
      return;
    }

    onSaveSettings(cleaned, triggerGenerate);
  }

  function handleFormSubmit(event: FormEvent) {
    event.preventDefault();
    validateAndSubmit(canGenerateNow);
  }

  function handleClear() {
    onClearSettings();
    setDraft({
      ...createDefaultProviderConfig(draft.provider),
      rememberInBrowser: false,
    });
    setValidationError(null);
    setClearedNotice(true);
    setShowKey(false);
  }

  const hasClearableData =
    initialSettings !== null || draft.apiKey.trim().length > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-[2px] sm:p-6"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="byok-modal-title"
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] focus:outline-none"
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] px-5 py-4 sm:px-7 sm:py-5">
          <div className="min-w-0">
            <p className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[var(--accent-brass)]">
              {t.byok.modalEyebrow}
            </p>
            <h2
              id="byok-modal-title"
              className="font-display mt-1.5 text-2xl font-normal tracking-tight text-[var(--ink-primary)]"
            >
              {t.byok.modalTitle}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-sm">
              {t.byok.modalSubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.byok.closeModalAria}
            className="shrink-0 cursor-pointer p-1.5 text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
          >
            <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleFormSubmit} className="space-y-6 px-5 py-5 sm:px-7 sm:py-6">
          {/* Provider selector */}
          <div>
            <p className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
              {t.byok.providerLabel}
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {AI_PROVIDER_ORDER.map((providerId) => {
                const entry = AI_PROVIDER_CATALOG[providerId];
                const active = draft.provider === providerId;
                return (
                  <button
                    key={providerId}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectProvider(providerId)}
                    className={`cursor-pointer border px-3 py-2 text-left text-xs font-medium transition-colors ${
                      active
                        ? 'border-[var(--accent-vermilion)] bg-[var(--bg-elevated)] text-[var(--ink-primary)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:border-[var(--ink-secondary)]/60 hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {entry.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* OpenAI-compatible Endpoint Presets & Base URL */}
          {draft.provider === 'openai_compatible' ? (
            <div className="space-y-4 border-t border-[var(--border-hairline)] pt-5">
              <div>
                <p className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                  {t.byok.compatiblePresetLabel}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {COMPATIBLE_PRESET_ORDER.map((presetId) => {
                    const preset = OPENAI_COMPATIBLE_PRESETS[presetId];
                    const active = (draft.compatiblePreset ?? 'ollama') === presetId;
                    return (
                      <button
                        key={presetId}
                        type="button"
                        aria-pressed={active}
                        onClick={() => handleSelectCompatiblePreset(presetId)}
                        className={`font-mono-tabular cursor-pointer border px-2.5 py-1.5 text-[11px] transition-colors ${
                          active
                            ? 'border-[var(--accent-brass)] bg-[var(--bg-elevated)] text-[var(--ink-primary)]'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {preset.label[locale]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="byok-base-url"
                  className="font-mono-tabular block text-[11px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]"
                >
                  {t.byok.baseUrlLabel}
                </label>
                <input
                  id="byok-base-url"
                  type="url"
                  value={draft.baseUrl ?? ''}
                  onChange={(event) => {
                    setValidationError(null);
                    setDraft((prev) => ({ ...prev, baseUrl: event.target.value }));
                  }}
                  placeholder={t.byok.baseUrlPlaceholder}
                  spellCheck={false}
                  autoComplete="off"
                  className="font-mono-tabular mt-2 w-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)] focus:border-[var(--accent-vermilion)]"
                />
                {draft.compatiblePreset === 'custom' ? (
                  <p className="mt-2.5 flex items-start gap-2 border-l-2 border-[var(--state-warn)] bg-[var(--bg-canvas)] px-3 py-2 text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                    <Info
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--state-warn)]"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <span>{t.byok.customCspNotice}</span>
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}

          {/* Model Presets + Editable Custom Model Input */}
          <div className="space-y-3 border-t border-[var(--border-hairline)] pt-5">
            {suggestedModels.length > 0 ? (
              <div>
                <p className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                  {t.byok.modelPresetsLabel}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {suggestedModels.map((preset) => {
                    const selected = draft.model.trim() === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setValidationError(null);
                          setDraft((prev) => ({ ...prev, model: preset.id }));
                        }}
                        title={preset.note[locale]}
                        className={`font-mono-tabular cursor-pointer border px-2.5 py-1.5 text-[11px] transition-colors ${
                          selected
                            ? 'border-[var(--accent-brass)] bg-[var(--bg-elevated)] text-[var(--ink-primary)]'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            <div>
              <label
                htmlFor="byok-model-id"
                className="font-mono-tabular block text-[11px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]"
              >
                {t.byok.modelInputLabel}
              </label>
              <input
                id="byok-model-id"
                type="text"
                value={draft.model}
                onChange={(event) => {
                  setValidationError(null);
                  setDraft((prev) => ({ ...prev, model: event.target.value }));
                }}
                placeholder={t.byok.modelInputPlaceholder}
                spellCheck={false}
                autoComplete="off"
                className="font-mono-tabular mt-2 w-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)] focus:border-[var(--accent-vermilion)]"
              />
            </div>
          </div>

          {/* API Key input + storage scope */}
          <div className="space-y-3 border-t border-[var(--border-hairline)] pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="byok-api-key"
                  className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]"
                >
                  {t.byok.apiKeyLabel}
                </label>
                {!keyIsRequired ? (
                  <span className="font-mono-tabular border border-[var(--border-hairline)] px-1.5 py-0.5 text-[10px] text-[var(--ink-secondary)]">
                    {t.byok.apiKeyOptionalBadge}
                  </span>
                ) : null}
              </div>

              <a
                href={activeCatalog.keyDocsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-tabular inline-flex items-center gap-1 text-[11px] text-[var(--accent-brass)] transition-opacity hover:opacity-80"
              >
                <span>{t.byok.getKeyLink}</span>
                <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} aria-hidden="true" />
              </a>
            </div>

            <div className="relative flex items-center">
              <KeyRound
                className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[var(--ink-muted)]"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <input
                id="byok-api-key"
                type={showKey ? 'text' : 'password'}
                value={draft.apiKey}
                onChange={(event) => {
                  setValidationError(null);
                  setClearedNotice(false);
                  setDraft((prev) => ({ ...prev, apiKey: event.target.value }));
                }}
                placeholder={activeCatalog.keyPlaceholder[locale]}
                spellCheck={false}
                autoComplete="off"
                className="font-mono-tabular w-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-2 pl-9 pr-10 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)] focus:border-[var(--accent-vermilion)]"
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                aria-label={showKey ? t.byok.hideKeyAria : t.byok.showKeyAria}
                className="absolute right-2 cursor-pointer p-1 text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
              >
                {showKey ? (
                  <EyeOff className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                ) : (
                  <Eye className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                )}
              </button>
            </div>

            <label className="flex cursor-pointer items-start gap-2.5 pt-1 text-xs text-[var(--ink-primary)]">
              <input
                type="checkbox"
                checked={draft.rememberInBrowser}
                onChange={(event) =>
                  setDraft((prev) => ({ ...prev, rememberInBrowser: event.target.checked }))
                }
                className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[var(--accent-vermilion)]"
              />
              <span className="space-y-1">
                <span className="block font-medium">{t.byok.rememberCheckboxLabel}</span>
                <span className="block text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                  {draft.rememberInBrowser ? t.byok.storageHintLocal : t.byok.storageHintSession}
                </span>
              </span>
            </label>
          </div>

          {/* Collapsible SummaryPayload Privacy Inspector */}
          <div className="border-t border-[var(--border-hairline)] pt-4">
            <button
              type="button"
              aria-expanded={isInspectorOpen}
              onClick={() => setIsInspectorOpen((prev) => !prev)}
              className="flex w-full cursor-pointer items-center justify-between gap-3 py-1 text-left text-xs text-[var(--ink-primary)] transition-colors hover:text-[var(--accent-brass)]"
            >
              <span className="inline-flex items-center gap-2">
                <ShieldCheck
                  className="h-4 w-4 shrink-0 text-[var(--state-ok)]"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span className="font-medium">{t.byok.privacyInspectorToggle}</span>
              </span>
              {isInspectorOpen ? (
                <ChevronUp className="h-4 w-4 shrink-0 text-[var(--ink-secondary)]" strokeWidth={1.5} />
              ) : (
                <ChevronDown className="h-4 w-4 shrink-0 text-[var(--ink-secondary)]" strokeWidth={1.5} />
              )}
            </button>

            {isInspectorOpen ? (
              <div className="mt-3 border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                {privacyInspectionResult?.ok ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-3 py-2">
                      <span className="font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
                        {t.byok.privacyBadgeLine(
                          (privacyInspectionResult.data.payloadBytes / 1024).toFixed(1),
                          privacyInspectionResult.data.datasetsCount,
                        )}
                      </span>
                      <span className="font-mono-tabular text-[11px] text-[var(--state-ok)]">
                        {t.byok.privacyChecksLine}
                      </span>
                    </div>
                    <pre className="font-mono-tabular max-h-56 overflow-auto p-3 text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                      {privacyInspectionResult.data.payloadJson}
                    </pre>
                  </>
                ) : privacyInspectionResult && !privacyInspectionResult.ok ? (
                  <p role="alert" className="px-3 py-3 text-xs text-[var(--state-error)]">
                    {privacyInspectionResult.reason}
                  </p>
                ) : (
                  <p className="px-3 py-3 text-xs text-[var(--ink-secondary)]">
                    {t.byok.privacyInspectorNoData}
                  </p>
                )}
              </div>
            ) : null}
          </div>

          {/* Inline validation / feedback banners */}
          {validationError ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 border-l-2 border-[var(--state-error)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-xs text-[var(--ink-primary)]"
            >
              <AlertTriangle
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--state-error)]"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span>{validationError}</span>
            </div>
          ) : null}

          {clearedNotice ? (
            <div
              role="status"
              className="border-l-2 border-[var(--state-ok)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-xs text-[var(--ink-secondary)]"
            >
              {t.byok.clearedFeedback}
            </div>
          ) : null}

          {/* Modal Footer Actions */}
          <div className="flex flex-col-reverse gap-3 border-t border-[var(--border-hairline)] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              {hasClearableData ? (
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--ink-secondary)] transition-colors hover:border-[var(--state-error)]/70 hover:text-[var(--state-error)]"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  <span>{t.byok.clearKeyCta}</span>
                </button>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5">
              {canGenerateNow ? (
                <button
                  type="button"
                  onClick={() => validateAndSubmit(false)}
                  className="cursor-pointer border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-secondary)]/60 hover:bg-[var(--bg-elevated)]"
                >
                  {t.byok.saveOnlyCta}
                </button>
              ) : null}

              <button
                type="submit"
                className="cursor-pointer bg-[var(--accent-vermilion)] px-4 py-2 text-xs font-semibold text-[var(--bg-canvas)] transition-opacity hover:opacity-92"
              >
                {canGenerateNow ? t.byok.saveAndGenerateCta : t.byok.saveOnlyCta}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ByokModal;
