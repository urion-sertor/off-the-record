import { useState } from 'react';
import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import type { ExplorerFacetOptions, ExplorerFilterState } from '../../core/explorer';
import {
  formatPitchClassName,
  QUADRANT_LABELS,
  type LibraryAnalysis,
} from '../../core/stats';
import type { Locale } from '../../core/stories';
import { formatInteger } from '../i18n/formatters';
import { UI_MESSAGES } from '../i18n/messages';

interface ExplorerFilterBarProps {
  analysis: LibraryAnalysis;
  filters: ExplorerFilterState;
  facets: ExplorerFacetOptions;
  totalInScope: number;
  filteredCount: number;
  activeFilterCount: number;
  locale: Locale;
  onUpdateFilters: (patch: Partial<ExplorerFilterState>) => void;
  onResetFilters: () => void;
}

function parseNullableNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed.length === 0) return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

export function ExplorerFilterBar({
  analysis,
  filters,
  facets,
  totalInScope,
  filteredCount,
  activeFilterCount,
  locale,
  onUpdateFilters,
  onResetFilters,
}: ExplorerFilterBarProps) {
  const t = UI_MESSAGES[locale];
  const [showAdvancedMobile, setShowAdvancedMobile] = useState(false);

  const activeChips: Array<{ id: string; label: string; onClear: () => void }> = [];

  if (filters.searchQuery.trim().length > 0) {
    activeChips.push({
      id: 'search',
      label: `“${filters.searchQuery.trim()}”`,
      onClear: () => onUpdateFilters({ searchQuery: '' }),
    });
  }
  if (filters.artist !== null) {
    activeChips.push({
      id: 'artist',
      label: `${t.explorer.filterArtist}: ${filters.artist}`,
      onClear: () => onUpdateFilters({ artist: null }),
    });
  }
  if (filters.genre !== null) {
    activeChips.push({
      id: 'genre',
      label: `${t.explorer.filterGenre}: ${filters.genre}`,
      onClear: () => onUpdateFilters({ genre: null }),
    });
  }
  if (filters.decade !== null) {
    activeChips.push({
      id: 'decade',
      label: `${t.explorer.filterDecade}: ${filters.decade}s`,
      onClear: () => onUpdateFilters({ decade: null }),
    });
  }
  if (filters.pitchClass !== null) {
    activeChips.push({
      id: 'key',
      label: `${t.explorer.filterKey}: ${formatPitchClassName(filters.pitchClass)}`,
      onClear: () => onUpdateFilters({ pitchClass: null }),
    });
  }
  if (filters.mode !== null) {
    activeChips.push({
      id: 'mode',
      label: `${t.explorer.filterMode}: ${
        filters.mode === 1 ? t.explorer.modeMajor : t.explorer.modeMinor
      }`,
      onClear: () => onUpdateFilters({ mode: null }),
    });
  }
  if (filters.quadrant !== null) {
    activeChips.push({
      id: 'quadrant',
      label: `${t.explorer.filterQuadrant}: ${QUADRANT_LABELS[filters.quadrant][locale]}`,
      onClear: () => onUpdateFilters({ quadrant: null }),
    });
  }
  if (filters.bpmMin !== null || filters.bpmMax !== null) {
    const minStr = filters.bpmMin !== null ? String(filters.bpmMin) : '0';
    const maxStr = filters.bpmMax !== null ? String(filters.bpmMax) : '∞';
    activeChips.push({
      id: 'bpm',
      label: `BPM: ${minStr}–${maxStr}`,
      onClear: () => onUpdateFilters({ bpmMin: null, bpmMax: null }),
    });
  }
  if (filters.popularityMin !== null || filters.popularityMax !== null) {
    const minStr = filters.popularityMin !== null ? String(filters.popularityMin) : '0';
    const maxStr = filters.popularityMax !== null ? String(filters.popularityMax) : '100';
    activeChips.push({
      id: 'popularity',
      label: `${t.explorer.filterPopularity}: ${minStr}–${maxStr}`,
      onClear: () => onUpdateFilters({ popularityMin: null, popularityMax: null }),
    });
  }
  if (filters.explicitOnly) {
    activeChips.push({
      id: 'explicit',
      label: t.explorer.filterExplicitOnly,
      onClear: () => onUpdateFilters({ explicitOnly: false }),
    });
  }

  return (
    <section
      aria-label={t.explorer.filtersSectionAria}
      className="border-y border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 py-3 backdrop-blur-sm md:sticky md:top-[53px] md:z-30"
    >
      {/* Row 1: Dataset scope + Instant search + Mobile toggle + Result counter */}
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
        <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center">
          {/* Dataset Scope Select */}
          <label className="sr-only" htmlFor="explorer-dataset-scope">
            {t.explorer.filterDataset}
          </label>
          <select
            id="explorer-dataset-scope"
            value={filters.datasetScope}
            onChange={(event) =>
              onUpdateFilters({
                datasetScope: event.target.value,
                artist: null,
                genre: null,
                decade: null,
              })
            }
            className="h-9 w-full shrink-0 cursor-pointer border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--ink-primary)] sm:w-56"
          >
            <option value="global">
              {t.explorer.scopeGlobalOption(formatInteger(analysis.global.totalTracks, locale))}
            </option>
            {analysis.datasets.map((dataset) => (
              <option key={dataset.id} value={dataset.id}>
                {t.roles[dataset.role]} · {dataset.name} ({formatInteger(dataset.tracks.length, locale)})
              </option>
            ))}
          </select>

          {/* Instant Search Input */}
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <input
              type="search"
              value={filters.searchQuery}
              onChange={(event) => onUpdateFilters({ searchQuery: event.target.value })}
              placeholder={t.explorer.searchPlaceholder}
              aria-label={t.explorer.searchPlaceholder}
              className="h-9 w-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] pl-9 pr-8 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)] focus:border-[var(--accent-vermilion)]/70"
            />
            {filters.searchQuery.length > 0 ? (
              <button
                type="button"
                aria-label={t.explorer.clearSearchAria}
                onClick={() => onUpdateFilters({ searchQuery: '' })}
                className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer p-1 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            ) : null}
          </div>
        </div>

        {/* Right telemetry + Mobile Advanced Toggle + Clear All */}
        <div className="flex flex-wrap items-center justify-between gap-2 lg:shrink-0 lg:justify-end">
          <p className="font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
            <strong className="font-medium text-[var(--ink-primary)]">
              {formatInteger(filteredCount, locale)}
            </strong>{' '}
            / {formatInteger(totalInScope, locale)} {t.explorer.tracksCountSuffix}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-expanded={showAdvancedMobile}
              onClick={() => setShowAdvancedMobile((prev) => !prev)}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-secondary)]/60 lg:hidden"
            >
              <SlidersHorizontal
                className="h-3.5 w-3.5 text-[var(--accent-brass)]"
                strokeWidth={1.5}
              />
              <span>{t.explorer.filtersToggleLabel}</span>
              {activeFilterCount > 0 ? (
                <span className="font-mono-tabular bg-[var(--accent-vermilion)] px-1.5 text-[10px] font-semibold text-[var(--bg-canvas)]">
                  {activeFilterCount}
                </span>
              ) : null}
            </button>

            {activeFilterCount > 0 ? (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 text-xs text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent-vermilion)]/70 hover:text-[var(--ink-primary)]"
              >
                <RotateCcw className="h-3 w-3" strokeWidth={1.5} aria-hidden="true" />
                <span>{t.explorer.clearFiltersCta}</span>
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {/* Row 2: Combined Facet Filters (always visible on lg+, collapsible on mobile) */}
      <div
        className={`mt-3 border-t border-[var(--border-hairline)] pt-3 ${
          showAdvancedMobile ? 'block' : 'hidden lg:block'
        }`}
      >
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
          {/* Artist */}
          <div className="min-w-0">
            <label
              htmlFor="explorer-filter-artist"
              className="font-mono-tabular mb-1 block text-[10px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]"
            >
              {t.explorer.filterArtist}
            </label>
            <select
              id="explorer-filter-artist"
              value={filters.artist ?? ''}
              onChange={(event) =>
                onUpdateFilters({ artist: event.target.value || null })
              }
              className="h-8 w-full cursor-pointer border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 text-xs text-[var(--ink-primary)]"
            >
              <option value="">{t.explorer.filterAll}</option>
              {facets.artists.map((artist) => (
                <option key={artist.name} value={artist.name}>
                  {artist.name} ({artist.count})
                </option>
              ))}
            </select>
          </div>

          {/* Genre */}
          <div className="min-w-0">
            <label
              htmlFor="explorer-filter-genre"
              className="font-mono-tabular mb-1 block text-[10px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]"
            >
              {t.explorer.filterGenre}
            </label>
            <select
              id="explorer-filter-genre"
              value={filters.genre ?? ''}
              onChange={(event) =>
                onUpdateFilters({ genre: event.target.value || null })
              }
              disabled={facets.genres.length === 0}
              className="h-8 w-full cursor-pointer border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 text-xs text-[var(--ink-primary)] disabled:opacity-45"
            >
              <option value="">{t.explorer.filterAll}</option>
              {facets.genres.map((genre) => (
                <option key={genre.name} value={genre.name}>
                  {genre.name} ({genre.count})
                </option>
              ))}
            </select>
          </div>

          {/* Decade */}
          <div className="min-w-0">
            <label
              htmlFor="explorer-filter-decade"
              className="font-mono-tabular mb-1 block text-[10px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]"
            >
              {t.explorer.filterDecade}
            </label>
            <select
              id="explorer-filter-decade"
              value={filters.decade !== null ? String(filters.decade) : ''}
              onChange={(event) =>
                onUpdateFilters({
                  decade: event.target.value ? Number(event.target.value) : null,
                })
              }
              className="h-8 w-full cursor-pointer border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 text-xs text-[var(--ink-primary)]"
            >
              <option value="">{t.explorer.filterAll}</option>
              {facets.decades.map((decade) => (
                <option key={decade.decade} value={String(decade.decade)}>
                  {decade.label} ({decade.count})
                </option>
              ))}
            </select>
          </div>

          {/* Key & Mode */}
          <div className="min-w-0">
            <span className="font-mono-tabular mb-1 block text-[10px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
              {t.explorer.filterKeyMode}
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              <select
                aria-label={t.explorer.filterKey}
                value={filters.pitchClass !== null ? String(filters.pitchClass) : ''}
                onChange={(event) =>
                  onUpdateFilters({
                    pitchClass: event.target.value !== '' ? Number(event.target.value) : null,
                  })
                }
                className="h-8 w-full cursor-pointer border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-1.5 font-mono-tabular text-xs text-[var(--ink-primary)]"
              >
                <option value="">{t.explorer.filterKeyShort}</option>
                {Array.from({ length: 12 }, (_, pc) => (
                  <option key={pc} value={String(pc)}>
                    {formatPitchClassName(pc)}
                  </option>
                ))}
              </select>

              <select
                aria-label={t.explorer.filterMode}
                value={filters.mode !== null ? String(filters.mode) : ''}
                onChange={(event) =>
                  onUpdateFilters({
                    mode:
                      event.target.value === '1'
                        ? 1
                        : event.target.value === '0'
                          ? 0
                          : null,
                  })
                }
                className="h-8 w-full cursor-pointer border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-1.5 text-xs text-[var(--ink-primary)]"
              >
                <option value="">{t.explorer.filterModeShort}</option>
                <option value="1">{t.explorer.modeMajor}</option>
                <option value="0">{t.explorer.modeMinor}</option>
              </select>
            </div>
          </div>

          {/* BPM Range */}
          <div className="min-w-0">
            <span className="font-mono-tabular mb-1 block text-[10px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
              BPM
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              <input
                type="number"
                min={0}
                max={300}
                inputMode="numeric"
                aria-label={t.explorer.bpmMinAria}
                placeholder={facets.bpmBounds ? String(facets.bpmBounds.min) : 'Min'}
                value={filters.bpmMin ?? ''}
                onChange={(event) =>
                  onUpdateFilters({ bpmMin: parseNullableNumber(event.target.value) })
                }
                className="font-mono-tabular h-8 w-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)]"
              />
              <input
                type="number"
                min={0}
                max={300}
                inputMode="numeric"
                aria-label={t.explorer.bpmMaxAria}
                placeholder={facets.bpmBounds ? String(facets.bpmBounds.max) : 'Max'}
                value={filters.bpmMax ?? ''}
                onChange={(event) =>
                  onUpdateFilters({ bpmMax: parseNullableNumber(event.target.value) })
                }
                className="font-mono-tabular h-8 w-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)]"
              />
            </div>
          </div>

          {/* Popularity Range + Explicit toggle */}
          <div className="min-w-0">
            <div className="mb-1 flex items-center justify-between gap-2">
              <span className="font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                {t.explorer.filterPopularity}
              </span>
              <button
                type="button"
                aria-pressed={filters.explicitOnly}
                title={locale === 'es' ? 'Solo pistas explícitas' : 'Explicit tracks only'}
                onClick={() => onUpdateFilters({ explicitOnly: !filters.explicitOnly })}
                className={`font-mono-tabular cursor-pointer border px-1.5 text-[10px] uppercase tracking-wider transition-colors ${
                  filters.explicitOnly
                    ? 'border-[var(--accent-vermilion)] bg-[var(--accent-vermilion)] text-[var(--bg-canvas)]'
                    : 'border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:border-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                E
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <input
                type="number"
                min={0}
                max={100}
                inputMode="numeric"
                aria-label={t.explorer.popMinAria}
                placeholder="0"
                value={filters.popularityMin ?? ''}
                onChange={(event) =>
                  onUpdateFilters({ popularityMin: parseNullableNumber(event.target.value) })
                }
                className="font-mono-tabular h-8 w-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)]"
              />
              <input
                type="number"
                min={0}
                max={100}
                inputMode="numeric"
                aria-label={t.explorer.popMaxAria}
                placeholder="100"
                value={filters.popularityMax ?? ''}
                onChange={(event) =>
                  onUpdateFilters({ popularityMax: parseNullableNumber(event.target.value) })
                }
                className="font-mono-tabular h-8 w-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Active Removable Filter Chips */}
      {activeChips.length > 0 ? (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 pt-1">
          {activeChips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={chip.onClear}
              className="font-mono-tabular inline-flex max-w-full cursor-pointer items-center gap-1.5 border border-[var(--accent-vermilion)]/55 bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-vermilion)] hover:bg-[var(--bg-elevated)]"
            >
              <span className="truncate">{chip.label}</span>
              <X className="h-3 w-3 shrink-0 text-[var(--accent-vermilion)]" strokeWidth={1.75} />
            </button>
          ))}
        </div>
      ) : null}
    </section>
  );
}
