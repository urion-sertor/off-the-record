import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { AI_PROVIDER_CATALOG } from '../core/ai/providers';
import { computeLibraryFingerprint } from '../core/ai/promptBuilder';
import type { AiClientError, AiProviderId, AiStoryNarrative } from '../core/ai/types';
import type { ExplorerNavigationPreset } from '../core/explorer/types';
import { reassignDatasetRole } from '../core/parser/datasetRole';
import type { DatasetRole, ParseError, ParsedDataset } from '../core/parser/types';
import { analyzeLibrary } from '../core/stats';
import { OFF_THE_RECORD_STORY, resolveStoryAnalysis, type Locale } from '../core/stories';
import {
  clearStoredByokSettings,
  isByokConfigReady,
  loadStoredByokSettings,
  saveStoredByokSettings,
  type StoredByokSettings,
} from '../services/ai/keyStorage';
import {
  HeaderBar,
  type AppView,
  type ByokHeaderStatus,
  type DossierSectionId,
} from './components/HeaderBar';
import { UI_MESSAGES } from './i18n/messages';
import { LandingView } from './landing/LandingView';
import type { AiStaleContext, StoryPresentationMode } from './story/StoryView';
import type { ExplorerPresetRequest } from './explorer/ExplorerView';

const ByokModal = lazy(() => import('./byok/ByokModal'));
const StoryView = lazy(() => import('./story/StoryView'));
const ExplorerView = lazy(() => import('./explorer/ExplorerView'));
const ShareCardsView = lazy(() => import('./cards/ShareCardsView'));

const SINGLETON_ROLES = new Set<DatasetRole>(['primary', 'liked_songs', 'saved_albums']);

const DOSSIER_SECTION_IDS: readonly DossierSectionId[] = [
  'verdict',
  'contradictions',
  'contrast',
  'pulse_evolution',
];

interface CachedAiNarrativeEntry {
  narrative: AiStoryNarrative;
  provider: AiProviderId;
  model: string;
  generatedAtIso: string;
}

function upsertDatasets(existing: ParsedDataset[], incoming: ParsedDataset[]): ParsedDataset[] {
  let next = [...existing];
  for (const item of incoming) {
    next = next.filter((current) => current.id !== item.id);
    if (SINGLETON_ROLES.has(item.role)) {
      next = next.filter((current) => current.role !== item.role);
    }
    next.push(item);
  }
  return next;
}

export function App() {
  const [locale, setLocale] = useState<Locale>('es');
  const [view, setView] = useState<AppView>('landing');
  const [datasets, setDatasets] = useState<ParsedDataset[]>([]);
  const [errors, setErrors] = useState<ParseError[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingKind, setLoadingKind] = useState<'demo' | 'files' | null>(null);
  const [activeSection, setActiveSection] = useState<DossierSectionId>('verdict');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [storyPresentation, setStoryPresentation] = useState<StoryPresentationMode>('dossier');
  const [explorerPresetRequest, setExplorerPresetRequest] = useState<ExplorerPresetRequest | null>(
    null,
  );
  const presetSeqRef = useRef(0);

  // BYOK & AI narrative state (in-memory cache keyed by `${libraryFingerprint}::${locale}`)
  const [byokSettings, setByokSettings] = useState<StoredByokSettings | null>(() =>
    loadStoredByokSettings(),
  );
  const [isByokModalOpen, setIsByokModalOpen] = useState(false);
  const [narrativeCache, setNarrativeCache] = useState<Record<string, CachedAiNarrativeEntry>>({});
  const [narrativeMode, setNarrativeMode] = useState<'ai' | 'base'>('ai');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiError, setAiError] = useState<AiClientError | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const t = UI_MESSAGES[locale];

  // Abort any in-flight AI request on unmount
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  // Keep <html lang>, document title, and meta description aligned with active locale
  useEffect(() => {
    document.documentElement.lang = locale;
    document.title =
      locale === 'es'
        ? 'Off The Record — Tu historia musical sin filtros'
        : 'Off The Record — Your unfiltered music story';
    const metaDesc = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (metaDesc) {
      metaDesc.content =
        locale === 'es'
          ? 'Storytelling musical, ADN acústico y narrativa editorial BYOK 100 % en tu navegador a partir de tus CSV de Exportify. Tus datos nunca salen de tu dispositivo.'
          : '100% client-side musical storytelling, acoustic DNA analysis, and optional BYOK editorial narratives from Exportify CSVs. Your files never leave your device.';
    }
  }, [locale]);

  const analysisResult = useMemo(
    () => (datasets.length > 0 ? analyzeLibrary(datasets) : null),
    [datasets],
  );

  const analysis = analysisResult?.ok ? analysisResult.analysis : null;

  const story = useMemo(
    () => (analysis ? resolveStoryAnalysis(OFF_THE_RECORD_STORY, analysis) : null),
    [analysis],
  );

  const libraryFingerprint = useMemo(
    () => (analysis ? computeLibraryFingerprint(analysis) : null),
    [analysis],
  );

  const activeCacheKey = libraryFingerprint ? `${libraryFingerprint}::${locale}` : null;
  const activeCachedEntry = activeCacheKey ? narrativeCache[activeCacheKey] ?? null : null;

  const staleContext: AiStaleContext = useMemo(() => {
    if (!libraryFingerprint || activeCachedEntry !== null) return null;
    const otherLocale: Locale = locale === 'es' ? 'en' : 'es';
    if (narrativeCache[`${libraryFingerprint}::${otherLocale}`]) {
      return { kind: 'locale', cachedLocale: otherLocale };
    }
    if (Object.keys(narrativeCache).length > 0) {
      return { kind: 'datasets' };
    }
    return null;
  }, [activeCachedEntry, libraryFingerprint, locale, narrativeCache]);

  const byokReady = isByokConfigReady(byokSettings);

  const byokHeaderStatus: ByokHeaderStatus = isGeneratingAi
    ? 'loading'
    : activeCachedEntry !== null && narrativeMode === 'ai'
      ? 'active'
      : byokReady
        ? 'ready'
        : 'base';

  // Track active Dossier section & scroll reading progress when Story Dossier is mounted
  useEffect(() => {
    if (view !== 'story' || storyPresentation !== 'dossier') return;

    function handleScroll() {
      const scrollable =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const ratio = scrollable > 0 ? window.scrollY / scrollable : 0;
      setScrollProgress(Math.max(0, Math.min(1, ratio)));

      const offset = 150;
      let current: DossierSectionId = 'verdict';
      for (const id of DOSSIER_SECTION_IDS) {
        const element = document.getElementById(`dossier-${id}`);
        if (!element) continue;
        if (element.getBoundingClientRect().top <= offset) {
          current = id;
        }
      }
      setActiveSection(current);
    }

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [storyPresentation, view]);

  function openStoryView() {
    setView('story');
    setActiveSection('verdict');
    setScrollProgress(0);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function openExplorerView() {
    setView('explorer');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function openExplorerWithPreset(preset?: ExplorerNavigationPreset) {
    if (preset) {
      presetSeqRef.current += 1;
      setExplorerPresetRequest({ id: presetSeqRef.current, preset });
    }
    setView('explorer');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function openCardsView() {
    setView('cards');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function handleSelectHeaderView(nextView: Exclude<AppView, 'landing'>) {
    if (nextView === 'story') openStoryView();
    else if (nextView === 'explorer') openExplorerView();
    else openCardsView();
  }

  function openLandingView() {
    setView('landing');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  async function triggerAiGeneration(configOverride?: StoredByokSettings) {
    const activeConfig = configOverride ?? byokSettings;
    if (!analysis || !libraryFingerprint) return;

    if (!activeConfig || !isByokConfigReady(activeConfig)) {
      setIsByokModalOpen(true);
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const targetLocale = locale;
    const targetKey = `${libraryFingerprint}::${targetLocale}`;

    setIsGeneratingAi(true);
    setAiError(null);

    try {
      const { generateStoryNarrative } = await import('../services/ai/client');
      const result = await generateStoryNarrative({
        config: activeConfig,
        analysis,
        locale: targetLocale,
        story: OFF_THE_RECORD_STORY,
        signal: controller.signal,
      });

      if (controller.signal.aborted) {
        return;
      }

      if (result.ok) {
        setNarrativeCache((prev) => ({
          ...prev,
          [targetKey]: {
            narrative: result.narrative,
            provider: result.provider,
            model: result.model,
            generatedAtIso: result.generatedAtIso,
          },
        }));
        setNarrativeMode('ai');
        setAiError(null);
      } else {
        setAiError(result.error);
      }
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
        setIsGeneratingAi(false);
      }
    }
  }

  function handleCancelAiGeneration() {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsGeneratingAi(false);
  }

  function handleSaveByokSettings(settings: StoredByokSettings, shouldGenerate: boolean) {
    saveStoredByokSettings(settings);
    setByokSettings(settings);
    setAiError(null);
    setIsByokModalOpen(false);

    if (shouldGenerate && analysis && story) {
      if (view !== 'story' && datasets.some((d) => d.role === 'primary')) {
        openStoryView();
      }
      void triggerAiGeneration(settings);
    }
  }

  function handleClearByokSettings() {
    handleCancelAiGeneration();
    clearStoredByokSettings();
    setByokSettings(null);
    setNarrativeCache({});
    setAiError(null);
    setNarrativeMode('base');
  }

  async function handleLoadDemo() {
    setIsLoading(true);
    setLoadingKind('demo');
    setErrors([]);
    try {
      const { loadDemoDatasets } = await import('../services/csvLoader');
      const results = await loadDemoDatasets();
      const loaded: ParsedDataset[] = [];
      const failed: ParseError[] = [];

      for (const result of results) {
        if (result.ok) {
          loaded.push(result.dataset);
        } else {
          failed.push(result.error);
        }
      }

      setDatasets(loaded);
      setErrors(failed);
      setAiError(null);

      if (loaded.some((d) => d.role === 'primary')) {
        openStoryView();
      }
    } catch {
      setErrors([
        {
          code: 'EMPTY_FILE',
          message: {
            es: UI_MESSAGES.es.landing.demoNetworkError,
            en: UI_MESSAGES.en.landing.demoNetworkError,
          },
        },
      ]);
    } finally {
      setIsLoading(false);
      setLoadingKind(null);
    }
  }

  async function handleFilesSelected(files: File[], slotRole: DatasetRole) {
    if (files.length === 0) return;

    setIsLoading(true);
    setLoadingKind('files');
    setErrors([]);

    // If user drops multiple CSVs onto the Primary slot, auto-detect roles by filename
    // so Top + Liked Songs + Saved Albums route automatically into their respective slots.
    const roleMode: 'auto' | DatasetRole =
      slotRole === 'primary' && files.length > 1 ? 'auto' : slotRole;

    try {
      const { loadLocalCsvFiles } = await import('../services/csvLoader');
      const occupiedRoles =
        slotRole === 'primary'
          ? datasets.filter((item) => item.role !== 'primary').map((item) => item.role)
          : datasets.map((item) => item.role);
      const results = await loadLocalCsvFiles(files, roleMode, occupiedRoles);

      const loaded: ParsedDataset[] = [];
      const failed: ParseError[] = [];
      for (const result of results) {
        if (result.ok) {
          loaded.push(result.dataset);
        } else {
          failed.push(result.error);
        }
      }

      if (loaded.length > 0) {
        setDatasets((prev) => upsertDatasets(prev, loaded));
        setAiError(null);
      }
      setErrors(failed);
    } catch {
      setErrors([
        {
          code: 'EMPTY_FILE',
          message: {
            es: 'No se pudo leer uno o más archivos locales en el navegador.',
            en: 'Could not read one or more local files in the browser.',
          },
        },
      ]);
    } finally {
      setIsLoading(false);
      setLoadingKind(null);
    }
  }

  function handleChangeDatasetRole(datasetId: string, nextRole: DatasetRole) {
    setDatasets((prev) => {
      const target = prev.find((item) => item.id === datasetId);
      if (!target || target.role === nextRole) return prev;

      return prev.map((item) => {
        if (item.id === datasetId) {
          return reassignDatasetRole(item, nextRole);
        }
        if (SINGLETON_ROLES.has(nextRole) && item.role === nextRole) {
          return reassignDatasetRole(item, 'extra_playlist');
        }
        return item;
      });
    });
  }

  function handlePromoteAndOpen(datasetId: string) {
    handleChangeDatasetRole(datasetId, 'primary');
    openStoryView();
  }

  function handleRemoveDataset(datasetId: string) {
    setDatasets((prev) => {
      const next = prev.filter((item) => item.id !== datasetId);
      if (next.length === 0) {
        setView('landing');
      }
      return next;
    });
  }

  function handleClearAll() {
    handleCancelAiGeneration();
    setDatasets([]);
    setErrors([]);
    setNarrativeCache({});
    setAiError(null);
    setExplorerPresetRequest(null);
    setView('landing');
  }

  const hasReadyAnalysis = analysis !== null && story !== null;
  const activeView: AppView = hasReadyAnalysis ? view : 'landing';
  const hasPrimaryLoaded = datasets.some((d) => d.role === 'primary');

  const aiAttribution = activeCachedEntry
    ? {
        providerLabel: AI_PROVIDER_CATALOG[activeCachedEntry.provider].shortLabel,
        model: activeCachedEntry.model,
      }
    : null;

  const suspenseFallback = (
    <main
      id="main-content"
      role="status"
      aria-live="polite"
      className="mx-auto flex min-h-[50vh] max-w-4xl items-center justify-center gap-3 px-4 text-sm text-[var(--ink-secondary)]"
    >
      <Loader2
        className="h-4 w-4 animate-spin text-[var(--accent-vermilion)]"
        strokeWidth={1.5}
        aria-hidden="true"
      />
      <span>{t.landing.readingFiles}</span>
    </main>
  );

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-[var(--accent-vermilion)] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-[var(--bg-canvas)]"
      >
        {t.meta.skipToContent}
      </a>

      <HeaderBar
        locale={locale}
        onLocaleChange={setLocale}
        view={activeView}
        hasAnalysis={hasReadyAnalysis}
        showDossierSectionNav={activeView === 'story' && storyPresentation === 'dossier'}
        datasetCount={datasets.length}
        activeSection={activeSection}
        scrollProgress={scrollProgress}
        byokStatus={byokHeaderStatus}
        onSelectView={handleSelectHeaderView}
        onOpenByokModal={() => setIsByokModalOpen(true)}
        onOpenLanding={openLandingView}
      />

      {activeView === 'story' && hasReadyAnalysis ? (
        <Suspense fallback={suspenseFallback}>
          <StoryView
            analysis={analysis}
            story={story}
            locale={locale}
            presentation={storyPresentation}
            onPresentationChange={setStoryPresentation}
            aiNarrative={activeCachedEntry?.narrative ?? null}
            aiAttribution={aiAttribution}
            narrativeMode={narrativeMode}
            isByokReady={byokReady}
            configuredModelLabel={byokSettings?.model ?? null}
            isGeneratingAi={isGeneratingAi}
            aiError={aiError}
            staleContext={staleContext}
            onEditFiles={openLandingView}
            onOpenExplorer={openExplorerWithPreset}
            onOpenCards={openCardsView}
            onOpenByokModal={() => setIsByokModalOpen(true)}
            onGenerateAi={() => void triggerAiGeneration()}
            onCancelAi={handleCancelAiGeneration}
            onNarrativeModeChange={setNarrativeMode}
            onDismissAiError={() => setAiError(null)}
          />
        </Suspense>
      ) : activeView === 'explorer' && hasReadyAnalysis ? (
        <Suspense fallback={suspenseFallback}>
          <ExplorerView
            analysis={analysis}
            locale={locale}
            aiNarrative={activeCachedEntry?.narrative ?? null}
            narrativeMode={narrativeMode}
            isByokReady={byokReady}
            isGeneratingAi={isGeneratingAi}
            presetRequest={explorerPresetRequest}
            onReturnToStory={openStoryView}
            onNarrativeModeChange={setNarrativeMode}
            onOpenByokModal={() => setIsByokModalOpen(true)}
            onGenerateAi={() => void triggerAiGeneration()}
          />
        </Suspense>
      ) : activeView === 'cards' && hasReadyAnalysis ? (
        <Suspense fallback={suspenseFallback}>
          <ShareCardsView
            analysis={analysis}
            story={story}
            locale={locale}
            aiNarrative={activeCachedEntry?.narrative ?? null}
            narrativeMode={narrativeMode}
            isByokReady={byokReady}
            isGeneratingAi={isGeneratingAi}
            onNarrativeModeChange={setNarrativeMode}
            onOpenByokModal={() => setIsByokModalOpen(true)}
            onGenerateAi={() => void triggerAiGeneration()}
            onOpenStory={openStoryView}
            onOpenExplorer={openExplorerView}
          />
        </Suspense>
      ) : (
        <LandingView
          locale={locale}
          datasets={datasets}
          uniqueTracksCount={analysis?.global.totalTracks ?? 0}
          errors={errors}
          isLoading={isLoading}
          loadingKind={loadingKind}
          onLoadDemo={handleLoadDemo}
          onFilesSelected={handleFilesSelected}
          onChangeRole={handleChangeDatasetRole}
          onRemoveDataset={handleRemoveDataset}
          onClearAll={handleClearAll}
          onDismissErrors={() => setErrors([])}
          onOpenStory={openStoryView}
          onOpenExplorer={openExplorerView}
          onPromoteAndOpen={handlePromoteAndOpen}
        />
      )}

      {isByokModalOpen ? (
        <Suspense fallback={null}>
          <ByokModal
            isOpen={isByokModalOpen}
            locale={locale}
            initialSettings={byokSettings}
            analysis={analysis}
            canGenerateNow={analysis !== null && hasPrimaryLoaded}
            onClose={() => setIsByokModalOpen(false)}
            onSaveSettings={handleSaveByokSettings}
            onClearSettings={handleClearByokSettings}
          />
        </Suspense>
      ) : null}
    </div>
  );
}
