import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Compass,
  Disc3,
  Loader2,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { DatasetRole, ParseError, ParsedDataset } from '../../core/parser';
import type { Locale } from '../../core/stories';
import { formatInteger } from '../i18n/formatters';
import { UI_MESSAGES } from '../i18n/messages';
import { EditorialNote } from '../components/EditorialNote';
import { DatasetDropSlot } from './DatasetDropSlot';

interface LandingViewProps {
  locale: Locale;
  datasets: readonly ParsedDataset[];
  uniqueTracksCount: number;
  errors: readonly ParseError[];
  isLoading: boolean;
  loadingKind: 'demo' | 'files' | null;
  onLoadDemo: () => void;
  onFilesSelected: (files: File[], slotRole: DatasetRole) => void;
  onChangeRole: (datasetId: string, nextRole: DatasetRole) => void;
  onRemoveDataset: (datasetId: string) => void;
  onClearAll: () => void;
  onDismissErrors: () => void;
  onOpenStory: () => void;
  onOpenExplorer: () => void;
  onPromoteAndOpen: (datasetId: string) => void;
}

export function LandingView({
  locale,
  datasets,
  uniqueTracksCount,
  errors,
  isLoading,
  loadingKind,
  onLoadDemo,
  onFilesSelected,
  onChangeRole,
  onRemoveDataset,
  onClearAll,
  onDismissErrors,
  onOpenStory,
  onOpenExplorer,
  onPromoteAndOpen,
}: LandingViewProps) {
  const t = UI_MESSAGES[locale];

  const primaryDatasets = datasets.filter((d) => d.role === 'primary');
  const likedDatasets = datasets.filter((d) => d.role === 'liked_songs');
  const albumsDatasets = datasets.filter((d) => d.role === 'saved_albums');
  const extraDatasets = datasets.filter((d) => d.role === 'extra_playlist');

  const hasPrimary = primaryDatasets.length > 0;
  const promotionCandidate = !hasPrimary ? datasets[0] ?? null : null;

  return (
    <main id="main-content" className="mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-16">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
        {/* Left editorial column: Masthead + Exportify 3-step guide */}
        <section className="min-w-0 lg:col-span-5">
          <p className="font-mono-tabular text-[11px] font-medium tracking-[0.2em] text-[var(--accent-brass)]">
            {t.landing.eyebrow}
          </p>

          <h1 className="font-display mt-4 text-4xl font-normal leading-[1.12] tracking-tight text-[var(--ink-primary)] sm:text-[2.85rem]">
            {t.landing.headline}
          </h1>

          <p className="editorial-measure mt-5 text-sm text-[var(--ink-secondary)] sm:text-base">
            {t.landing.subtitle}
          </p>

          <div className="mt-6 flex items-start gap-2.5 border-y border-[var(--border-hairline)] py-3.5 text-xs text-[var(--ink-secondary)]">
            <ShieldCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--state-ok)]"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <p className="editorial-measure">{t.landing.privacyNote}</p>
          </div>

          {/* 3-step Exportify guide */}
          <div className="mt-9">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-mono-tabular text-xs font-medium uppercase tracking-[0.16em] text-[var(--ink-primary)]">
                {t.landing.guideTitle}
              </h2>
              <a
                href="https://exportify.net/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-tabular inline-flex items-center gap-1 text-xs text-[var(--accent-vermilion)] transition-opacity hover:opacity-80"
              >
                <span>{t.landing.guideOpenExportify}</span>
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
              </a>
            </div>

            <ol className="mt-5 divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)]">
              {t.landing.guideSteps.map((step) => (
                <li key={step.number} className="grid grid-cols-[2.25rem_1fr] gap-3 py-4">
                  <span className="font-mono-tabular pt-0.5 text-xs text-[var(--accent-brass)]">
                    {step.number}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-medium text-[var(--ink-primary)]">{step.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Right ingestion column: 1-click Demo + Multi-CSV dropzones */}
        <section className="min-w-0 lg:col-span-7">
          {/* 1-click Demo primary block */}
          <div className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1">
                <p className="font-mono-tabular text-[11px] uppercase tracking-[0.16em] text-[var(--accent-brass)]">
                  {t.landing.demoEyebrow}
                </p>
                <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">
                  {t.landing.demoSubtitle}
                </p>
              </div>

              <button
                type="button"
                disabled={isLoading}
                onClick={onLoadDemo}
                className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 bg-[var(--accent-vermilion)] px-5 py-3 text-sm font-semibold text-[var(--bg-canvas)] transition-opacity hover:opacity-92 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading && loadingKind === 'demo' ? (
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <Disc3 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                )}
                <span>
                  {isLoading && loadingKind === 'demo' ? t.landing.demoLoading : t.landing.demoCta}
                </span>
              </button>
            </div>
          </div>

          {/* Hairline divider */}
          <div className="my-6 flex items-center gap-3">
            <span className="h-[1px] flex-1 bg-[var(--border-hairline)]" aria-hidden="true" />
            <span className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
              {t.landing.orUploadDivider}
            </span>
            <span className="h-[1px] flex-1 bg-[var(--border-hairline)]" aria-hidden="true" />
          </div>

          {/* Inline Error Alert */}
          {errors.length > 0 ? (
            <div
              role="alert"
              className="mb-5 border border-[var(--state-error)]/60 bg-[var(--bg-surface)] p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-2.5">
                  <AlertTriangle
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--state-error)]"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 space-y-1 text-xs sm:text-sm">
                    {errors.map((error, index) => (
                      <p
                        key={`${error.code}-${index}`}
                        className="break-words text-[var(--ink-primary)]"
                      >
                        {error.message[locale]}
                      </p>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  aria-label={t.landing.dismissErrorAria}
                  onClick={onDismissErrors}
                  className="shrink-0 cursor-pointer p-1 text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
                >
                  <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : null}

          {/* Loading state while parsing local files */}
          {isLoading && loadingKind === 'files' ? (
            <div
              role="status"
              aria-live="polite"
              className="mb-5 flex items-center gap-2.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 text-xs text-[var(--ink-secondary)]"
            >
              <Loader2
                className="h-4 w-4 animate-spin text-[var(--accent-vermilion)]"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span>{t.landing.readingFiles}</span>
            </div>
          ) : null}

          {/* Required Primary Dropzone */}
          <DatasetDropSlot
            slotRole="primary"
            title={t.landing.primarySlotTitle}
            badge={t.landing.primarySlotBadge}
            hint={t.landing.primarySlotHint}
            required
            datasets={primaryDatasets}
            locale={locale}
            isLoading={isLoading}
            onFilesSelected={onFilesSelected}
            onChangeRole={onChangeRole}
            onRemoveDataset={onRemoveDataset}
          />

          {/* Smart 1-click promotion notice if only optional CSVs are loaded */}
          {promotionCandidate ? (
            <EditorialNote
              accent="warn"
              title={t.landing.primaryMissingTitle}
              className="mt-4"
            >
              <p>{t.landing.primaryMissingBody}</p>
              <button
                type="button"
                onClick={() => onPromoteAndOpen(promotionCandidate.id)}
                className="mt-3 inline-flex max-w-full cursor-pointer items-center gap-2 border border-[var(--state-warn)]/70 bg-[var(--bg-canvas)] px-3.5 py-2 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-vermilion)] hover:bg-[var(--bg-elevated)]"
              >
                <span className="truncate">
                  {t.landing.promoteToPrimaryCta(promotionCandidate.name)}
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </EditorialNote>
          ) : null}

          {/* Optional Dropzones */}
          <div className="mt-6">
            <p className="font-mono-tabular mb-3 text-[11px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
              {t.landing.optionalSectionTitle}
            </p>
            <div className="space-y-3">
              <DatasetDropSlot
                slotRole="liked_songs"
                title={t.landing.likedSlotTitle}
                hint={t.landing.likedSlotHint}
                datasets={likedDatasets}
                locale={locale}
                isLoading={isLoading}
                onFilesSelected={onFilesSelected}
                onChangeRole={onChangeRole}
                onRemoveDataset={onRemoveDataset}
              />

              <DatasetDropSlot
                slotRole="saved_albums"
                title={t.landing.albumsSlotTitle}
                hint={t.landing.albumsSlotHint}
                datasets={albumsDatasets}
                locale={locale}
                isLoading={isLoading}
                onFilesSelected={onFilesSelected}
                onChangeRole={onChangeRole}
                onRemoveDataset={onRemoveDataset}
              />

              <DatasetDropSlot
                slotRole="extra_playlist"
                title={t.landing.extraSlotTitle}
                hint={t.landing.extraSlotHint}
                multiple
                datasets={extraDatasets}
                locale={locale}
                isLoading={isLoading}
                onFilesSelected={onFilesSelected}
                onChangeRole={onChangeRole}
                onRemoveDataset={onRemoveDataset}
              />
            </div>
          </div>

          {/* Action Launch Footer */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-hairline)] pt-5">
            {datasets.length === 0 ? (
              <p className="text-xs text-[var(--ink-secondary)]">{t.landing.noFilesYetNote}</p>
            ) : (
              <>
                <div className="min-w-0">
                  <p className="font-mono-tabular text-xs text-[var(--ink-primary)]">
                    {t.landing.openStorySummary(
                      datasets.length,
                      formatInteger(uniqueTracksCount, locale),
                    )}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={onClearAll}
                    className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs text-[var(--ink-secondary)] transition-colors hover:border-[var(--state-error)]/60 hover:text-[var(--ink-primary)]"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                    <span>{t.landing.clearAll}</span>
                  </button>

                  {hasPrimary ? (
                    <>
                      <button
                        type="button"
                        onClick={onOpenExplorer}
                        className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-brass)]/70 hover:bg-[var(--bg-elevated)]"
                      >
                        <Compass
                          className="h-3.5 w-3.5 text-[var(--accent-brass)]"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                        <span>{t.landing.openExplorerCta}</span>
                      </button>

                      <button
                        type="button"
                        onClick={onOpenStory}
                        className="inline-flex cursor-pointer items-center gap-2 bg-[var(--accent-vermilion)] px-5 py-2.5 text-sm font-semibold text-[var(--bg-canvas)] transition-opacity hover:opacity-92"
                      >
                        <span>{t.landing.openStoryCta}</span>
                        <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      </button>
                    </>
                  ) : null}
                </div>
              </>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
