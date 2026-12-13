import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  Check,
  Download,
  Expand,
  KeyRound,
  Layers,
  Loader2,
  X,
} from 'lucide-react';
import type { AiStoryNarrative } from '../../core/ai';
import { extractQuadrantPoints, resolveTracksForRole, type LibraryAnalysis } from '../../core/stats';
import type { Locale, StoryExecution } from '../../core/stories';
import { exportCardElementAsPng, SHARE_CARD_HEIGHT, SHARE_CARD_WIDTH } from '../../services/pngExport';
import { UI_MESSAGES } from '../i18n/messages';
import { ArchiveCardTemplate } from './ArchiveCardTemplate';
import { ContrastCardTemplate } from './ContrastCardTemplate';
import { ScaledCardPreview } from './ScaledCardPreview';
import { SonicDnaCardTemplate } from './SonicDnaCardTemplate';
import { VerdictCardTemplate } from './VerdictCardTemplate';

export type ShareCardId = 'sonic_dna' | 'the_contrast' | 'the_verdict' | 'the_archive';

interface ShareCardMeta {
  id: ShareCardId;
  code: string;
  slug: string;
  title: { es: string; en: string };
  caption: { es: string; en: string };
}

const SHARE_CARDS_META: readonly ShareCardMeta[] = [
  {
    id: 'sonic_dna',
    code: '01',
    slug: 'adn-sonoro',
    title: { es: 'ADN Sonoro', en: 'Sonic DNA' },
    caption: {
      es: 'Minicuadrante Valence × Energy, BPM medio, dB y tonalidad dominante.',
      en: 'Valence × Energy mini-quadrant, mean BPM, dB loudness, and dominant key.',
    },
  },
  {
    id: 'the_contrast',
    code: '02',
    slug: 'el-contraste',
    title: { es: 'El Contraste', en: 'The Contrast' },
    caption: {
      es: 'Duelo directo entre tu tema más underground y tu hit más mainstream.',
      en: 'Face-off between your most underground cut and your biggest mainstream hit.',
    },
  },
  {
    id: 'the_verdict',
    code: '03',
    slug: 'el-veredicto',
    title: { es: 'El Veredicto', en: 'The Verdict' },
    caption: {
      es: 'Tu arquetipo editorial, cita destacada y las 3 cifras verificadas.',
      en: 'Your editorial archetype, signature pull-quote, and 3 verified figures.',
    },
  },
  {
    id: 'the_archive',
    code: '04',
    slug: 'el-archivo',
    title: { es: 'El Archivo', en: 'The Archive' },
    caption: {
      es: 'Volumen total deduplicado, Top 5 artistas, géneros y pico histórico.',
      en: 'Total deduplicated volume, Top 5 artists, genres, and archive peak.',
    },
  },
];

interface ShareCardsStudioProps {
  analysis: LibraryAnalysis;
  story: StoryExecution;
  locale: Locale;
  aiNarrative: AiStoryNarrative | null;
  narrativeMode: 'ai' | 'base';
  isByokReady: boolean;
  isGeneratingAi: boolean;
  layout?: 'wide' | 'compact';
  onNarrativeModeChange: (mode: 'ai' | 'base') => void;
  onOpenByokModal: () => void;
  onGenerateAi: () => void;
}

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export function ShareCardsStudio({
  analysis,
  story,
  locale,
  aiNarrative,
  narrativeMode,
  isByokReady,
  isGeneratingAi,
  layout = 'wide',
  onNarrativeModeChange,
  onOpenByokModal,
  onGenerateAi,
}: ShareCardsStudioProps) {
  const t = UI_MESSAGES[locale];
  const activeAi = narrativeMode === 'ai' ? aiNarrative : null;

  const [exportTargetId, setExportTargetId] = useState<ShareCardId | null>(null);
  const [packProgress, setPackProgress] = useState<{ current: number; total: number } | null>(null);
  const [downloadedIds, setDownloadedIds] = useState<Partial<Record<ShareCardId, boolean>>>({});
  const [exportError, setExportError] = useState<string | null>(null);
  const [inspectedCardId, setInspectedCardId] = useState<ShareCardId | null>(null);

  const exportStageRef = useRef<HTMLDivElement | null>(null);
  const exportResolverRef = useRef<((node: HTMLElement) => void) | null>(null);

  const spotlightTracks = useMemo(
    () => resolveTracksForRole(analysis, story.byId.sonic_dna.sourceRole, story.byId.sonic_dna.profile.datasetId),
    [analysis, story.byId.sonic_dna.profile.datasetId, story.byId.sonic_dna.sourceRole],
  );

  const quadrantPoints = useMemo(
    () => extractQuadrantPoints(spotlightTracks, 320).points,
    [spotlightTracks],
  );

  // Close lightbox with Escape and lock background scroll while open
  useEffect(() => {
    if (!inspectedCardId) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setInspectedCardId(null);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [inspectedCardId]);

  // Notify pending export promise once the off-screen 1080x1920 node has mounted for exportTargetId
  useEffect(() => {
    if (!exportTargetId || !exportStageRef.current || !exportResolverRef.current) return;
    const resolve = exportResolverRef.current;
    exportResolverRef.current = null;
    resolve(exportStageRef.current);
  }, [exportTargetId]);

  const renderCardTemplate = useCallback(
    (cardId: ShareCardId): ReactNode => {
      switch (cardId) {
        case 'sonic_dna':
          return (
            <SonicDnaCardTemplate
              chapter={story.byId.sonic_dna}
              points={quadrantPoints}
              aiChapter={activeAi?.chapters.sonic_dna ?? null}
              locale={locale}
            />
          );
        case 'the_contrast':
          return (
            <ContrastCardTemplate
              chapter={story.byId.the_contrast}
              aiChapter={activeAi?.chapters.the_contrast ?? null}
              locale={locale}
            />
          );
        case 'the_verdict':
          return (
            <VerdictCardTemplate
              verdictChapter={story.byId.the_verdict}
              verdictCard={story.byId.share_cards.verdictCard}
              aiVerdict={activeAi?.verdict ?? null}
              locale={locale}
            />
          );
        case 'the_archive':
          return (
            <ArchiveCardTemplate
              archiveCard={story.byId.share_cards.archiveCard}
              aiChapter={activeAi?.chapters.the_archive ?? null}
              locale={locale}
            />
          );
      }
    },
    [activeAi, locale, quadrantPoints, story],
  );

  const captureSingleCard = useCallback(
    async (card: ShareCardMeta) => {
      const targetNode = await new Promise<HTMLElement>((resolve) => {
        exportResolverRef.current = resolve;
        setExportTargetId(card.id);
      });

      const modeSlug = activeAi ? 'ai' : 'base';
      const filename = `off-the-record-${card.code}-${card.slug}-${locale}-${modeSlug}.png`;
      await exportCardElementAsPng(targetNode, filename);

      setDownloadedIds((prev) => ({ ...prev, [card.id]: true }));
      window.setTimeout(() => {
        setDownloadedIds((prev) => ({ ...prev, [card.id]: false }));
      }, 2800);
    },
    [activeAi, locale],
  );

  const isBusy = exportTargetId !== null || packProgress !== null;

  async function handleExportOne(card: ShareCardMeta) {
    if (isBusy) return;
    setExportError(null);
    try {
      await captureSingleCard(card);
    } catch {
      setExportError(t.cards.exportError);
    } finally {
      exportResolverRef.current = null;
      setExportTargetId(null);
    }
  }

  async function handleExportAll() {
    if (isBusy) return;
    setExportError(null);
    try {
      for (let idx = 0; idx < SHARE_CARDS_META.length; idx++) {
        const card = SHARE_CARDS_META[idx];
        if (!card) continue;
        setPackProgress({ current: idx + 1, total: SHARE_CARDS_META.length });
        await captureSingleCard(card);
        setExportTargetId(null);
        if (idx < SHARE_CARDS_META.length - 1) {
          await waitMs(280);
        }
      }
    } catch {
      setExportError(t.cards.exportError);
    } finally {
      exportResolverRef.current = null;
      setExportTargetId(null);
      setPackProgress(null);
    }
  }

  const inspectedMeta = inspectedCardId
    ? (SHARE_CARDS_META.find((c) => c.id === inspectedCardId) ?? null)
    : null;

  const gridClass =
    layout === 'wide'
      ? 'grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4'
      : 'grid grid-cols-1 gap-6 sm:grid-cols-2';

  return (
    <div>
      {/* Controls & Pack Export Strip */}
      <div className="flex flex-col gap-3 border-y border-[var(--border-hairline)] py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
            {t.cards.formatSpec}
          </span>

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
                className={`font-mono-tabular cursor-pointer px-2.5 py-1 text-[10px] uppercase tracking-wider transition-colors ${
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
                className={`font-mono-tabular cursor-pointer px-2.5 py-1 text-[10px] uppercase tracking-wider transition-colors ${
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
              className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent-brass)]/70 hover:text-[var(--ink-primary)] disabled:opacity-50"
            >
              <KeyRound className="h-3 w-3 text-[var(--accent-brass)]" strokeWidth={1.5} />
              <span>{isByokReady ? t.cards.upgradeAiGenerate : t.cards.upgradeAiConnect}</span>
            </button>
          )}
        </div>

        <button
          type="button"
          disabled={isBusy}
          onClick={() => void handleExportAll()}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 bg-[var(--accent-vermilion)] px-4 py-2 text-xs font-semibold text-[var(--bg-canvas)] transition-opacity hover:opacity-92 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {packProgress !== null ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} aria-hidden="true" />
              <span className="font-mono-tabular">
                {t.cards.downloadingPack(packProgress.current, packProgress.total)}
              </span>
            </>
          ) : (
            <>
              <Layers className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>{t.cards.downloadAllCta}</span>
            </>
          )}
        </button>
      </div>

      {/* Inline error feedback (never alert()) */}
      {exportError ? (
        <div
          role="alert"
          className="mt-4 flex items-center justify-between gap-3 border-l-2 border-[var(--state-error)] bg-[var(--bg-surface)] px-4 py-3 text-xs text-[var(--ink-primary)]"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-[var(--state-error)]" strokeWidth={1.5} />
            <span>{exportError}</span>
          </div>
          <button
            type="button"
            onClick={() => setExportError(null)}
            aria-label={t.landing.dismissErrorAria}
            className="cursor-pointer p-1 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>
      ) : null}

      {/* 4-Card Visual Poster Gallery */}
      <div className={`mt-6 ${gridClass}`}>
        {SHARE_CARDS_META.map((card) => {
          const isExportingThis = exportTargetId === card.id;
          const isDone = Boolean(downloadedIds[card.id]);

          return (
            <article key={card.id} className="flex min-w-0 flex-col">
              {/* Clickable Scaled 9:16 Live Preview */}
              <button
                type="button"
                onClick={() => setInspectedCardId(card.id)}
                aria-label={`${t.cards.inspectCardAria}: ${card.title[locale]}`}
                className="group relative block w-full cursor-pointer border border-[var(--border-hairline)] text-left transition-colors hover:border-[var(--accent-vermilion)]/70 focus-visible:outline-offset-2"
              >
                <ScaledCardPreview>{renderCardTemplate(card.id)}</ScaledCardPreview>

                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2.5 top-2.5 inline-flex items-center gap-1 border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/88 px-2 py-1 font-mono-tabular text-[10px] uppercase tracking-wider text-[var(--ink-secondary)] opacity-0 transition-opacity group-hover:opacity-100"
                >
                  <Expand className="h-3 w-3" strokeWidth={1.5} />
                  <span>{t.cards.inspectHint}</span>
                </span>
              </button>

              {/* Editorial Ledger Caption + Individual Download CTA */}
              <div className="mt-3 flex flex-1 flex-col justify-between gap-3">
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono-tabular text-[11px] text-[var(--accent-brass)]">
                      {card.code}
                    </span>
                    <h3 className="text-sm font-medium text-[var(--ink-primary)]">
                      {card.title[locale]}
                    </h3>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {card.caption[locale]}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void handleExportOne(card)}
                  className={`inline-flex w-full cursor-pointer items-center justify-center gap-2 border px-3 py-2 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                    isDone
                      ? 'border-[var(--state-ok)]/70 bg-[var(--bg-surface)] text-[var(--state-ok)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--accent-vermilion)]/70 hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  {isExportingThis ? (
                    <>
                      <Loader2
                        className="h-3.5 w-3.5 animate-spin text-[var(--accent-vermilion)]"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      <span>{t.cards.downloadingOne}</span>
                    </>
                  ) : isDone ? (
                    <>
                      <Check className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      <span>{t.cards.downloadedFeedback}</span>
                    </>
                  ) : (
                    <>
                      <Download
                        className="h-3.5 w-3.5 text-[var(--accent-vermilion)]"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      <span>{t.cards.downloadOneCta}</span>
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Full-Viewport Lightbox Inspection Modal (portaled to body to escape Stage transforms) */}
      {inspectedMeta && typeof document !== 'undefined'
        ? createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label={inspectedMeta.title[locale]}
              onClick={() => setInspectedCardId(null)}
              className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-3 backdrop-blur-xs sm:p-4"
            >
              <div
                onClick={(event) => event.stopPropagation()}
                className="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-md flex-col border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 sm:p-4"
              >
                <div className="mb-3 flex shrink-0 items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2.5">
                  <div className="flex min-w-0 items-baseline gap-2">
                    <span className="font-mono-tabular shrink-0 text-xs text-[var(--accent-brass)]">
                      {inspectedMeta.code} / 04
                    </span>
                    <h3 className="truncate text-sm font-medium text-[var(--ink-primary)]">
                      {inspectedMeta.title[locale]}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => setInspectedCardId(null)}
                    aria-label={t.byok.closeModalAria}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-vermilion)]/70 hover:bg-[var(--bg-elevated)]"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    <span>{locale === 'es' ? 'Cerrar' : 'Close'}</span>
                  </button>
                </div>

                {/* Constrained cleanly by both viewport width AND height so 9:16 never overflows on 360px phones */}
                <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden">
                  <div
                    style={{
                      width: 'min(84vw, 350px, calc((100dvh - 184px) * 9 / 16))',
                    }}
                    className="overflow-hidden border border-[var(--border-hairline)]"
                  >
                    <ScaledCardPreview>{renderCardTemplate(inspectedMeta.id)}</ScaledCardPreview>
                  </div>
                </div>

                <div className="mt-3.5 flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
                  <span className="font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
                    1080 × 1920 px
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setInspectedCardId(null)}
                      className="cursor-pointer border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
                    >
                      {locale === 'es' ? 'Cerrar' : 'Close'}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleExportOne(inspectedMeta)}
                      className="inline-flex cursor-pointer items-center gap-2 bg-[var(--accent-vermilion)] px-4 py-2 text-xs font-semibold text-[var(--bg-canvas)] transition-opacity hover:opacity-92 disabled:opacity-60"
                    >
                      {exportTargetId === inspectedMeta.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
                      ) : (
                        <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
                      )}
                      <span>{t.cards.downloadOneCta}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}

      {/* Hidden Unscaled 1080x1920 Export Stage inside viewport paint layer (mounted only during active export) */}
      {exportTargetId ? (
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            left: '0px',
            top: '0px',
            width: '1px',
            height: '1px',
            pointerEvents: 'none',
            overflow: 'hidden',
            zIndex: -10,
          }}
        >
          <div
            ref={exportStageRef}
            style={{
              width: `${SHARE_CARD_WIDTH}px`,
              height: `${SHARE_CARD_HEIGHT}px`,
            }}
          >
            {renderCardTemplate(exportTargetId)}
          </div>
        </div>
      ) : null}
    </div>
  );
}
