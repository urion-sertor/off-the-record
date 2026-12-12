import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import {
  reassignDatasetRole,
  type DatasetRole,
  type ParseError,
  type ParsedDataset,
} from '../core/parser';
import { analyzeLibrary } from '../core/stats';
import { OFF_THE_RECORD_STORY, resolveStoryAnalysis, type Locale } from '../core/stories';
import { loadDemoDatasets, loadLocalCsvFiles } from '../services/csvLoader';
import { HeaderBar, type ActiveChapterId } from './components/HeaderBar';
import { UI_MESSAGES } from './i18n/messages';
import { LandingView } from './landing/LandingView';

const StoryView = lazy(() => import('./story/StoryView'));

const SINGLETON_ROLES = new Set<DatasetRole>(['primary', 'liked_songs', 'saved_albums']);

const CHAPTER_IDS: readonly ActiveChapterId[] = [
  'the_archive',
  'sonic_dna',
  'the_contrast',
  'the_evolution',
  'the_verdict',
];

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
  const [view, setView] = useState<'landing' | 'story'>('landing');
  const [datasets, setDatasets] = useState<ParsedDataset[]>([]);
  const [errors, setErrors] = useState<ParseError[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingKind, setLoadingKind] = useState<'demo' | 'files' | null>(null);
  const [activeChapter, setActiveChapter] = useState<ActiveChapterId>('the_archive');
  const [scrollProgress, setScrollProgress] = useState(0);

  const t = UI_MESSAGES[locale];

  // Keep <html lang> and document title aligned with active locale
  useEffect(() => {
    document.documentElement.lang = locale;
    document.title =
      locale === 'es'
        ? 'Off The Record — Tu historia musical sin filtros'
        : 'Off The Record — Your unfiltered music story';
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

  // Track active chapter & scroll reading progress when Story view is mounted
  useEffect(() => {
    if (view !== 'story') return;

    function handleScroll() {
      const scrollable =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const ratio = scrollable > 0 ? window.scrollY / scrollable : 0;
      setScrollProgress(Math.max(0, Math.min(1, ratio)));

      const offset = 150;
      let current: ActiveChapterId = 'the_archive';
      for (const id of CHAPTER_IDS) {
        const element = document.getElementById(id);
        if (!element) continue;
        if (element.getBoundingClientRect().top <= offset) {
          current = id;
        }
      }
      setActiveChapter(current);
    }

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [view]);

  function openStoryView() {
    setView('story');
    setActiveChapter('the_archive');
    setScrollProgress(0);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function openLandingView() {
    setView('landing');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  async function handleLoadDemo() {
    setIsLoading(true);
    setLoadingKind('demo');
    setErrors([]);
    try {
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
      }
      setErrors(failed);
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
    setDatasets([]);
    setErrors([]);
    setView('landing');
  }

  const showStory = view === 'story' && analysis !== null && story !== null;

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
        view={showStory ? 'story' : 'landing'}
        datasetCount={datasets.length}
        activeChapter={activeChapter}
        scrollProgress={scrollProgress}
        onOpenLanding={openLandingView}
      />

      {showStory ? (
        <Suspense
          fallback={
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
          }
        >
          <StoryView
            analysis={analysis}
            story={story}
            locale={locale}
            onEditFiles={openLandingView}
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
          onPromoteAndOpen={handlePromoteAndOpen}
        />
      )}
    </div>
  );
}
