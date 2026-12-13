import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { AiContrastChapter, AiMotionProfile } from '../../core/ai';
import type { ExplorerNavigationPreset } from '../../core/explorer';
import type { ContrastChapterData, Locale } from '../../core/stories';
import { EditorialBlock } from '../components/EditorialMotion';
import { getMotionTiming } from '../components/motionProfiles';
import { formatArtistsList, formatInteger, formatPercent } from '../i18n/formatters';
import { UI_MESSAGES } from '../i18n/messages';

interface DossierContrastProps {
  chapter: ContrastChapterData;
  spotlightScopeId: string;
  aiChapter: AiContrastChapter | null;
  motionProfile: AiMotionProfile | null;
  locale: Locale;
  onOpenExplorer: (preset?: ExplorerNavigationPreset) => void;
}

export function DossierContrast({
  chapter,
  spotlightScopeId,
  aiChapter,
  motionProfile,
  locale,
  onOpenExplorer,
}: DossierContrastProps) {
  const t = UI_MESSAGES[locale];
  const timing = getMotionTiming(motionProfile);
  const dist = chapter.popularityDistribution;
  const topUnderground = chapter.undergroundTracks[0] ?? null;
  const topMainstream = chapter.mainstreamTracks[0] ?? null;

  const minPos = topUnderground ? Math.max(0, Math.min(100, topUnderground.value)) : 0;
  const maxPos = topMainstream ? Math.max(minPos, Math.min(100, topMainstream.value)) : 100;

  const leaningSentence =
    dist.undergroundRatio >= 0.35
      ? t.chapter3.leadLeanUnderground(formatPercent(dist.undergroundRatio, locale))
      : dist.mainstreamRatio >= 0.45
        ? t.chapter3.leadLeanMainstream(formatPercent(dist.mainstreamRatio, locale))
        : t.chapter3.leadLeanBalanced(
            formatPercent(dist.undergroundRatio, locale),
            formatPercent(dist.mainstreamRatio, locale),
          );

  return (
    <section
      id="dossier-contrast"
      aria-labelledby="dossier-contrast-heading"
      className="scroll-mt-28 border-t border-[var(--border-hairline)] py-12 sm:py-16"
    >
      <p className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[var(--accent-vermilion)]">
        03 / {chapter.spec.title[locale].toUpperCase()}
      </p>
      <h2
        id="dossier-contrast-heading"
        className="font-display mt-2 text-2xl font-normal tracking-tight text-[var(--ink-primary)] sm:text-3xl"
      >
        {aiChapter ? aiChapter.headline : chapter.spec.title[locale]}
      </h2>

      <p className="editorial-measure mt-3 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
        {aiChapter ? aiChapter.take : leaningSentence}
      </p>

      {/* Popularity Chasm Bar */}
      {topUnderground && topMainstream && chapter.popularitySpread !== null ? (
        <EditorialBlock className="mt-7" motionProfile={motionProfile}>
          <div className="border-y border-[var(--border-hairline)] bg-[var(--bg-surface)]/70 px-4 py-3.5 sm:px-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-tabular text-[11px] text-[var(--accent-brass)]">
                {formatInteger(topUnderground.value, locale)}/100
              </span>
              <span className="font-mono-tabular text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--ink-primary)]">
                {aiChapter?.duelVerdictTag ??
                  (locale === 'es'
                    ? `Brecha de ${formatInteger(chapter.popularitySpread, locale)} puntos`
                    : `${formatInteger(chapter.popularitySpread, locale)}-point chasm`)}
              </span>
              <span className="font-mono-tabular text-[11px] text-[var(--accent-vermilion)]">
                {formatInteger(topMainstream.value, locale)}/100
              </span>
            </div>

            <div className="relative mt-2.5 h-2 w-full bg-[var(--bg-canvas)]">
              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: timing.duration * 1.1, ease: timing.ease }}
                style={{
                  left: `${minPos}%`,
                  width: `${Math.max(4, maxPos - minPos)}%`,
                  transformOrigin: 'center',
                }}
                className="absolute bottom-0 top-0 bg-gradient-to-r from-[var(--accent-brass)] to-[var(--accent-vermilion)]"
              />
            </div>
          </div>

          {/* Head-to-Head Duel (#1 Underground vs #1 Mainstream) */}
          <div className="grid gap-6 border-b border-[var(--border-hairline)] py-7 md:grid-cols-2 md:gap-0 md:divide-x md:divide-[var(--border-hairline)]">
            {/* Underground */}
            <div className="min-w-0 md:pr-8">
              <p className="font-mono-tabular text-[11px] tracking-[0.16em] text-[var(--accent-brass)]">
                {t.chapter3.duelUndergroundLabel}
              </p>
              <p className="font-display mt-2.5 break-words text-2xl font-normal leading-snug text-[var(--ink-primary)]">
                {topUnderground.trackName}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-sm text-[var(--ink-secondary)]">
                <button
                  type="button"
                  onClick={() =>
                    onOpenExplorer({
                      tab: 'tracks',
                      filters: {
                        datasetScope: spotlightScopeId,
                        artist: topUnderground.primaryArtist || topUnderground.artists[0] || null,
                      },
                      sourceLabel: {
                        es: `Contraste · ${topUnderground.primaryArtist}`,
                        en: `Contrast · ${topUnderground.primaryArtist}`,
                      },
                    })
                  }
                  className="cursor-pointer text-left underline-offset-2 transition-colors hover:text-[var(--ink-primary)] hover:underline"
                >
                  {formatArtistsList(topUnderground.artists, locale)}
                </button>
                {topUnderground.releaseYear ? (
                  <span className="font-mono-tabular text-xs text-[var(--ink-secondary)]">
                    · {topUnderground.releaseYear}
                  </span>
                ) : null}
              </div>

              <p className="font-mono-tabular mt-3.5 text-2xl text-[var(--accent-brass)]">
                {formatInteger(topUnderground.value, locale)}
                <span className="text-sm text-[var(--ink-secondary)]">
                  {t.chapter3.popularityUnit}
                </span>
              </p>

              {aiChapter?.undergroundCaption ? (
                <p className="mt-3 border-l-2 border-[var(--accent-brass)] bg-[var(--bg-surface)]/70 py-2 pl-3 pr-2 text-xs italic leading-relaxed text-[var(--ink-primary)]/90">
                  {aiChapter.undergroundCaption}
                </p>
              ) : null}

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onOpenExplorer({
                      tab: 'tracks',
                      filters: { datasetScope: spotlightScopeId, popularityMax: 29 },
                      sourceLabel: {
                        es: 'El Contraste · Pistas underground (<30)',
                        en: 'The Contrast · Underground cuts (<30)',
                      },
                    })
                  }
                  className="font-mono-tabular inline-flex cursor-pointer items-center gap-1 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-brass)] hover:text-[var(--accent-brass)]"
                >
                  <span>{t.story.exploreUndergroundCta}</span>
                  <ArrowUpRight className="h-3 w-3" strokeWidth={1.6} aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Mainstream */}
            <div className="min-w-0 border-t border-[var(--border-hairline)] pt-6 md:border-t-0 md:pl-8 md:pt-0">
              <p className="font-mono-tabular text-[11px] tracking-[0.16em] text-[var(--accent-vermilion)]">
                {t.chapter3.duelMainstreamLabel}
              </p>
              <p className="font-display mt-2.5 break-words text-2xl font-normal leading-snug text-[var(--ink-primary)]">
                {topMainstream.trackName}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-sm text-[var(--ink-secondary)]">
                <button
                  type="button"
                  onClick={() =>
                    onOpenExplorer({
                      tab: 'tracks',
                      filters: {
                        datasetScope: spotlightScopeId,
                        artist: topMainstream.primaryArtist || topMainstream.artists[0] || null,
                      },
                      sourceLabel: {
                        es: `Contraste · ${topMainstream.primaryArtist}`,
                        en: `Contrast · ${topMainstream.primaryArtist}`,
                      },
                    })
                  }
                  className="cursor-pointer text-left underline-offset-2 transition-colors hover:text-[var(--ink-primary)] hover:underline"
                >
                  {formatArtistsList(topMainstream.artists, locale)}
                </button>
                {topMainstream.releaseYear ? (
                  <span className="font-mono-tabular text-xs text-[var(--ink-secondary)]">
                    · {topMainstream.releaseYear}
                  </span>
                ) : null}
              </div>

              <p className="font-mono-tabular mt-3.5 text-2xl text-[var(--accent-vermilion)]">
                {formatInteger(topMainstream.value, locale)}
                <span className="text-sm text-[var(--ink-secondary)]">
                  {t.chapter3.popularityUnit}
                </span>
              </p>

              {aiChapter?.mainstreamCaption ? (
                <p className="mt-3 border-l-2 border-[var(--accent-vermilion)] bg-[var(--bg-surface)]/70 py-2 pl-3 pr-2 text-xs italic leading-relaxed text-[var(--ink-primary)]/90">
                  {aiChapter.mainstreamCaption}
                </p>
              ) : null}

              <div className="mt-4">
                <button
                  type="button"
                  onClick={() =>
                    onOpenExplorer({
                      tab: 'tracks',
                      filters: { datasetScope: spotlightScopeId, popularityMin: 70 },
                      sourceLabel: {
                        es: 'El Contraste · Hits mainstream (70+)',
                        en: 'The Contrast · Mainstream hits (70+)',
                      },
                    })
                  }
                  className="font-mono-tabular inline-flex cursor-pointer items-center gap-1 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-vermilion)] hover:text-[var(--accent-vermilion)]"
                >
                  <span>{t.story.exploreMainstreamCta}</span>
                  <ArrowUpRight className="h-3 w-3" strokeWidth={1.6} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </EditorialBlock>
      ) : null}
    </section>
  );
}
