import { useMemo, useState } from 'react';
import { Activity, ArrowLeft, Disc3, KeyRound, ListMusic, Trophy, X } from 'lucide-react';
import type { AiStoryNarrative } from '../../core/ai';
import {
  buildAlbumDetailInScope,
  buildExplorerDatasetRows,
  createDefaultExplorerFilters,
  extractExplorerFacets,
  queryExplorer,
  type ExplorerAlbumFilterMode,
  type ExplorerFilterState,
  type ExplorerNavigationPreset,
  type ExplorerQuadrantViewMode,
  type ExplorerSortSpec,
  type ExplorerSubTab,
} from '../../core/explorer';
import type { LocalizedText } from '../../core/parser';
import type { BpmBin, LibraryAnalysis, ValenceEnergyQuadrant } from '../../core/stats';
import type { Locale } from '../../core/stories';
import { formatDurationReadable, formatInteger } from '../i18n/formatters';
import { UI_MESSAGES } from '../i18n/messages';
import { AlbumDetailDrawer } from './AlbumDetailDrawer';
import { ExplorerAcousticLab } from './ExplorerAcousticLab';
import { ExplorerAlbumsTab } from './ExplorerAlbumsTab';
import { ExplorerFilterBar } from './ExplorerFilterBar';
import { ExplorerRankings } from './ExplorerRankings';
import { ExplorerTracksTable } from './ExplorerTracksTable';

export interface ExplorerPresetRequest {
  id: number;
  preset: ExplorerNavigationPreset;
}

interface ExplorerViewProps {
  analysis: LibraryAnalysis;
  locale: Locale;
  aiNarrative: AiStoryNarrative | null;
  narrativeMode: 'ai' | 'base';
  isByokReady: boolean;
  isGeneratingAi: boolean;
  presetRequest?: ExplorerPresetRequest | null;
  onReturnToStory?: () => void;
  onNarrativeModeChange: (mode: 'ai' | 'base') => void;
  onOpenByokModal: () => void;
  onGenerateAi: () => void;
}

export function ExplorerView({
  analysis,
  locale,
  aiNarrative,
  narrativeMode,
  isByokReady,
  isGeneratingAi,
  presetRequest = null,
  onReturnToStory,
  onNarrativeModeChange,
  onOpenByokModal,
  onGenerateAi,
}: ExplorerViewProps) {
  const t = UI_MESSAGES[locale];
  const [appliedPresetId, setAppliedPresetId] = useState<number>(() => presetRequest?.id ?? 0);
  const [storyContextBanner, setStoryContextBanner] = useState<LocalizedText | null>(
    () => presetRequest?.preset.sourceLabel ?? null,
  );
  const [activeTab, setActiveTab] = useState<ExplorerSubTab>(
    () => presetRequest?.preset.tab ?? 'tracks',
  );
  const [albumFilterMode, setAlbumFilterMode] = useState<ExplorerAlbumFilterMode>(
    () => presetRequest?.preset.albumFilterMode ?? 'all',
  );
  const [quadrantViewMode, setQuadrantViewMode] = useState<ExplorerQuadrantViewMode>(
    () => presetRequest?.preset.quadrantMode ?? 'tracks',
  );
  const [openAlbumKey, setOpenAlbumKey] = useState<string | null>(
    () => presetRequest?.preset.openAlbumKey ?? null,
  );
  const [filters, setFilters] = useState<ExplorerFilterState>(() => ({
    ...createDefaultExplorerFilters('global'),
    ...(presetRequest?.preset.filters ?? {}),
  }));
  const [sort, setSort] = useState<ExplorerSortSpec>({
    field: 'popularity',
    direction: 'desc',
  });

  // Apply incoming deep-link preset whenever a new Story -> Explorer jump occurs
  if (presetRequest && presetRequest.id !== appliedPresetId) {
    setAppliedPresetId(presetRequest.id);
    setActiveTab(presetRequest.preset.tab ?? 'tracks');
    setAlbumFilterMode(presetRequest.preset.albumFilterMode ?? 'all');
    setQuadrantViewMode(presetRequest.preset.quadrantMode ?? 'tracks');
    setOpenAlbumKey(presetRequest.preset.openAlbumKey ?? null);
    setFilters({
      ...createDefaultExplorerFilters('global'),
      ...(presetRequest.preset.filters ?? {}),
    });
    setStoryContextBanner(presetRequest.preset.sourceLabel ?? null);
  }

  // Reset scope safely if user edited/removed the selected dataset
  const effectiveScope =
    filters.datasetScope === 'global' ||
    analysis.datasets.some((d) => d.id === filters.datasetScope)
      ? filters.datasetScope
      : 'global';

  const effectiveFilters = useMemo(
    () =>
      effectiveScope === filters.datasetScope
        ? filters
        : { ...filters, datasetScope: effectiveScope },
    [effectiveScope, filters],
  );

  const scopeRows = useMemo(
    () => buildExplorerDatasetRows(analysis, effectiveScope),
    [analysis, effectiveScope],
  );

  const facets = useMemo(() => extractExplorerFacets(scopeRows), [scopeRows]);

  const queryResult = useMemo(
    () => queryExplorer(analysis, effectiveFilters, sort, { maxScatterPoints: 100 }),
    [analysis, effectiveFilters, sort],
  );

  const savedAlbumKeys = useMemo(
    () => new Set(analysis.globalSavedAlbums.map((album) => album.key)),
    [analysis.globalSavedAlbums],
  );

  const savedAlbumsByKey = useMemo(
    () => new Map(analysis.globalSavedAlbums.map((album) => [album.key, album])),
    [analysis.globalSavedAlbums],
  );

  const filteredTrackUris = useMemo(
    () => new Set(queryResult.filteredRows.map((row) => row.track.trackUri)),
    [queryResult.filteredRows],
  );

  const activeAlbumDetail = useMemo(() => {
    if (!openAlbumKey) return null;
    return buildAlbumDetailInScope(
      openAlbumKey,
      scopeRows,
      filteredTrackUris,
      savedAlbumKeys,
      savedAlbumsByKey,
    );
  }, [filteredTrackUris, openAlbumKey, savedAlbumKeys, savedAlbumsByKey, scopeRows]);

  const activeAiCapsules =
    narrativeMode === 'ai' && aiNarrative !== null ? aiNarrative.explorer : null;
  const activeAiAlbumNote =
    narrativeMode === 'ai' && aiNarrative !== null
      ? aiNarrative.chapters.the_archive.albumShelfTake
      : null;

  const isNarrowed = queryResult.hasActiveFilters || effectiveFilters.datasetScope !== 'global';

  function updateFilters(patch: Partial<ExplorerFilterState>) {
    setFilters((prev) => ({ ...prev, ...patch }));
  }

  function resetFilters() {
    setFilters(createDefaultExplorerFilters(effectiveScope));
  }

  // Drill-down handlers (click once to apply, click again to clear)
  function handleToggleArtist(artist: string) {
    setFilters((prev) => ({
      ...prev,
      artist: prev.artist === artist ? null : artist,
    }));
  }

  function handleApplyArtistFilter(artist: string) {
    setFilters((prev) => ({
      ...prev,
      artist,
    }));
  }

  function handleToggleGenre(genre: string) {
    setFilters((prev) => ({
      ...prev,
      genre: prev.genre === genre ? null : genre,
    }));
  }

  function handleToggleDecade(decade: number) {
    setFilters((prev) => ({
      ...prev,
      decade: prev.decade === decade ? null : decade,
    }));
  }

  function handleTogglePitchClass(pitchClass: number) {
    setFilters((prev) => ({
      ...prev,
      pitchClass: prev.pitchClass === pitchClass ? null : pitchClass,
    }));
  }

  function handleToggleMode(mode: 0 | 1) {
    setFilters((prev) => ({
      ...prev,
      mode: prev.mode === mode ? null : mode,
    }));
  }

  function handleToggleQuadrant(quadrant: ValenceEnergyQuadrant) {
    setFilters((prev) => ({
      ...prev,
      quadrant: prev.quadrant === quadrant ? null : quadrant,
    }));
  }

  function handleToggleBpmBin(bin: BpmBin) {
    const targetMin = bin.min === 0 ? null : bin.min;
    const targetMax = bin.max === null ? null : bin.min === 0 ? 79 : bin.max;
    setFilters((prev) => {
      const same = prev.bpmMin === targetMin && prev.bpmMax === targetMax;
      return {
        ...prev,
        bpmMin: same ? null : targetMin,
        bpmMax: same ? null : targetMax,
      };
    });
  }

  function handleTogglePopularityTier(min: number, max: number) {
    setFilters((prev) => {
      const same = prev.popularityMin === min && prev.popularityMax === max;
      return {
        ...prev,
        popularityMin: same ? null : min,
        popularityMax: same ? null : max,
      };
    });
  }

  function handleViewAlbumInTracks(albumName: string) {
    setFilters({
      ...createDefaultExplorerFilters(effectiveScope),
      searchQuery: albumName,
    });
    setActiveTab('tracks');
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
  }

  function handleOpenAlbumsTab(mode: ExplorerAlbumFilterMode) {
    setAlbumFilterMode(mode);
    setActiveTab('albums');
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
  }

  const tabs: ReadonlyArray<{
    id: ExplorerSubTab;
    label: string;
    icon: typeof ListMusic;
    badge: string;
  }> = [
    {
      id: 'tracks',
      label: t.explorer.tabTracks,
      icon: ListMusic,
      badge: formatInteger(queryResult.filteredRows.length, locale),
    },
    {
      id: 'albums',
      label: t.explorer.tabAlbums,
      icon: Disc3,
      badge: formatInteger(queryResult.albumCounts.all, locale),
    },
    {
      id: 'lab',
      label: t.explorer.tabLab,
      icon: Activity,
      badge: formatInteger(queryResult.filteredProfile.analyzedTracks, locale),
    },
    {
      id: 'rankings',
      label: t.explorer.tabRankings,
      icon: Trophy,
      badge: formatInteger(queryResult.filteredProfile.uniqueArtistCount, locale),
    },
  ];

  return (
    <main id="main-content" className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-8 sm:pt-10">
      {/* Contextual Story -> Explorer Deep-Link Banner */}
      {storyContextBanner ? (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-l-2 border-[var(--accent-vermilion)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[var(--accent-vermilion)]">
              {t.explorer.fromStoryPrefix}
            </span>
            <span aria-hidden="true" className="text-[var(--ink-muted)]">
              ·
            </span>
            <span className="truncate text-[var(--ink-primary)]">
              {storyContextBanner[locale]}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {onReturnToStory ? (
              <button
                type="button"
                onClick={onReturnToStory}
                className="inline-flex cursor-pointer items-center gap-1 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[11px] text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-vermilion)]/70"
              >
                <ArrowLeft className="h-3 w-3 text-[var(--accent-vermilion)]" strokeWidth={1.5} />
                <span>{t.explorer.backToStoryCta}</span>
              </button>
            ) : null}
            <button
              type="button"
              aria-label={t.landing.dismissErrorAria}
              onClick={() => setStoryContextBanner(null)}
              className="cursor-pointer p-1 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      ) : null}

      {/* Masthead */}
      <div className="flex flex-col gap-4 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[var(--accent-brass)]">
            {t.explorer.eyebrow}
          </p>
          <h1 className="font-display mt-2 text-3xl font-normal leading-[1.08] tracking-tight text-[var(--ink-primary)] sm:text-4xl">
            {t.explorer.title}
          </h1>
          <p className="font-mono-tabular mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--ink-secondary)]">
            <span>
              {formatInteger(queryResult.filteredProfile.totalTracks, locale)}{' '}
              {t.explorer.tracksCountSuffix}
            </span>
            <span aria-hidden="true" className="text-[var(--ink-muted)]">
              ·
            </span>
            <span>
              {formatInteger(queryResult.albumCounts.all, locale)} {t.explorer.albumsCountSuffix}
            </span>
            <span aria-hidden="true" className="text-[var(--ink-muted)]">
              ·
            </span>
            <span>
              {formatDurationReadable(queryResult.filteredProfile.totalDurationMs, locale)}
            </span>
            <span aria-hidden="true" className="text-[var(--ink-muted)]">
              ·
            </span>
            <span>
              {formatInteger(queryResult.filteredProfile.uniqueArtistCount, locale)}{' '}
              {t.explorer.artistsCountSuffix}
            </span>
          </p>
        </div>

        {/* AI / Base Capsule Mode Switch */}
        <div className="flex shrink-0 items-center gap-2">
          {aiNarrative !== null ? (
            <div
              role="group"
              aria-label={t.byok.toggleAria}
              className="inline-flex border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
            >
              <button
                type="button"
                aria-pressed={narrativeMode === 'ai'}
                onClick={() => onNarrativeModeChange('ai')}
                className={`font-mono-tabular cursor-pointer px-2.5 py-1.5 text-[10px] uppercase tracking-wider transition-colors ${
                  narrativeMode === 'ai'
                    ? 'bg-[var(--accent-vermilion)] font-medium text-[var(--bg-canvas)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {t.byok.toggleAiLabel}
              </button>
              <button
                type="button"
                aria-pressed={narrativeMode === 'base'}
                onClick={() => onNarrativeModeChange('base')}
                className={`font-mono-tabular cursor-pointer px-2.5 py-1.5 text-[10px] uppercase tracking-wider transition-colors ${
                  narrativeMode === 'base'
                    ? 'bg-[var(--bg-elevated)] font-medium text-[var(--ink-primary)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {t.byok.toggleBaseLabel}
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={isGeneratingAi}
              onClick={isByokReady ? onGenerateAi : onOpenByokModal}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent-brass)]/70 hover:text-[var(--ink-primary)] disabled:opacity-50"
            >
              <KeyRound className="h-3.5 w-3.5 text-[var(--accent-brass)]" strokeWidth={1.5} />
              <span>{isByokReady ? t.byok.generateAiCta : t.byok.connectByokCta}</span>
            </button>
          )}
        </div>
      </div>

      {/* Shared Sticky Filter Bar */}
      <ExplorerFilterBar
        analysis={analysis}
        filters={effectiveFilters}
        facets={facets}
        totalInScope={queryResult.totalInScope}
        filteredCount={queryResult.filteredRows.length}
        activeFilterCount={queryResult.activeFilterCount}
        locale={locale}
        onUpdateFilters={updateFilters}
        onResetFilters={resetFilters}
      />

      {/* Explorer Sub-View Tabs (2×2 clean grid on <640px mobile, single horizontal bar on sm+) */}
      <div
        role="tablist"
        aria-label={t.explorer.tabsAria}
        className="mt-6 grid grid-cols-2 border border-[var(--border-hairline)] bg-[var(--bg-surface)]/45 sm:flex sm:items-center sm:gap-1 sm:border-0 sm:border-b sm:bg-transparent"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`relative inline-flex min-w-0 cursor-pointer items-center justify-between gap-1.5 border-b border-r border-[var(--border-hairline)] px-3 py-2.5 text-xs font-medium transition-colors last:border-r-0 [&:nth-child(2n)]:border-r-0 [&:nth-child(n+3)]:border-b-0 sm:shrink-0 sm:justify-start sm:gap-2 sm:border-0 sm:px-4 ${
                isActive
                  ? 'bg-[var(--bg-elevated)]/70 text-[var(--ink-primary)] sm:bg-transparent'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <span className="inline-flex min-w-0 items-center gap-1.5 sm:gap-2">
                <Icon
                  className={`h-3.5 w-3.5 shrink-0 ${
                    isActive ? 'text-[var(--accent-vermilion)]' : 'text-[var(--ink-muted)]'
                  }`}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span className="truncate">{tab.label}</span>
              </span>
              <span className="font-mono-tabular shrink-0 text-[11px] text-[var(--ink-secondary)]">
                {tab.badge}
              </span>
              {isActive ? (
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--accent-vermilion)]"
                />
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Active Sub-View Content */}
      <div className="mt-6">
        {activeTab === 'tracks' ? (
          <ExplorerTracksTable
            rows={queryResult.filteredRows}
            sort={sort}
            locale={locale}
            hasActiveFilters={queryResult.hasActiveFilters}
            onSortChange={setSort}
            onSelectArtist={handleToggleArtist}
            onSelectGenre={handleToggleGenre}
            onSelectDecade={handleToggleDecade}
            onOpenAlbum={setOpenAlbumKey}
            onResetFilters={resetFilters}
          />
        ) : activeTab === 'albums' ? (
          <ExplorerAlbumsTab
            albums={queryResult.albums}
            albumCounts={queryResult.albumCounts}
            filterMode={albumFilterMode}
            hasSavedAlbumsDataset={analysis.globalSavedAlbums.length > 0}
            hasActiveFilters={queryResult.hasActiveFilters}
            isNarrowed={isNarrowed}
            filteredTotalTracks={queryResult.filteredProfile.totalTracks}
            aiAlbumNote={activeAiAlbumNote}
            baseAlbumCapsule={queryResult.baseCapsules.albums[locale]}
            locale={locale}
            onFilterModeChange={setAlbumFilterMode}
            onOpenAlbum={setOpenAlbumKey}
            onSelectArtist={handleApplyArtistFilter}
            onResetFilters={resetFilters}
          />
        ) : activeTab === 'lab' ? (
          <ExplorerAcousticLab
            result={queryResult}
            filters={effectiveFilters}
            quadrantViewMode={quadrantViewMode}
            aiCapsules={activeAiCapsules}
            locale={locale}
            onQuadrantViewModeChange={setQuadrantViewMode}
            onToggleQuadrant={handleToggleQuadrant}
            onSelectArtist={handleApplyArtistFilter}
            onTogglePitchClass={handleTogglePitchClass}
            onToggleMode={handleToggleMode}
            onToggleBpmBin={handleToggleBpmBin}
            onTogglePopularityTier={handleTogglePopularityTier}
            onToggleDecade={handleToggleDecade}
          />
        ) : (
          <ExplorerRankings
            result={queryResult}
            filters={effectiveFilters}
            aiCapsules={activeAiCapsules}
            locale={locale}
            onSelectArtist={handleToggleArtist}
            onSelectGenre={handleToggleGenre}
            onOpenAlbum={setOpenAlbumKey}
            onOpenAlbumsTab={handleOpenAlbumsTab}
          />
        )}
      </div>

      {/* Slide-over Album Detail Drawer (accessible from Tracks, Albums & Rankings) */}
      <AlbumDetailDrawer
        detail={activeAlbumDetail}
        hasActiveFilters={queryResult.hasActiveFilters}
        locale={locale}
        onClose={() => setOpenAlbumKey(null)}
        onFilterByArtist={handleApplyArtistFilter}
        onFilterByGenre={handleToggleGenre}
        onViewAlbumInTracks={handleViewAlbumInTracks}
      />
    </main>
  );
}

export default ExplorerView;
