import { ArrowDown } from 'lucide-react';
import { motion, MotionConfig } from 'framer-motion';
import type { LibraryAnalysis } from '../../core/stats';
import type { Locale, StoryExecution } from '../../core/stories';
import { formatDurationReadable, formatInteger } from '../i18n/formatters';
import { UI_MESSAGES } from '../i18n/messages';
import { Chapter01Archive } from './Chapter01Archive';
import { Chapter02SonicDna } from './Chapter02SonicDna';
import { Chapter03Contrast } from './Chapter03Contrast';
import { Chapter04Evolution } from './Chapter04Evolution';
import { Chapter05Verdict } from './Chapter05Verdict';

interface StoryViewProps {
  analysis: LibraryAnalysis;
  story: StoryExecution;
  locale: Locale;
  onEditFiles: () => void;
}

export function StoryView({ analysis, story, locale, onEditFiles }: StoryViewProps) {
  const t = UI_MESSAGES[locale];
  const { the_archive, sonic_dna, the_contrast, the_evolution, the_verdict } = story.byId;
  const topSavedAlbumArtist =
    analysis.global.savedAlbumsSummary?.topArtistsBySavedAlbums[0]?.artist ?? null;

  return (
    <MotionConfig reducedMotion="user">
      <main id="main-content" className="mx-auto max-w-4xl px-4 pb-24 sm:px-8">
        {/* Minimal Editorial Cover */}
        <motion.section
          id="story-top"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="pb-14 pt-12 sm:pb-20 sm:pt-18"
        >
          <p className="font-mono-tabular text-[11px] font-medium tracking-[0.2em] text-[var(--accent-brass)]">
            {t.story.coverEyebrow}
          </p>

          <h1 className="font-display mt-4 text-4xl font-normal leading-[1.08] tracking-tight text-[var(--ink-primary)] sm:text-5xl">
            {story.title[locale]}
          </h1>

          <p className="editorial-measure mt-4 text-sm text-[var(--ink-secondary)] sm:text-base">
            {story.tagline[locale]}
          </p>

          <p className="font-mono-tabular mt-7 flex flex-wrap items-center gap-x-3 gap-y-1 border-y border-[var(--border-hairline)] py-3.5 text-xs text-[var(--ink-secondary)]">
            <span className="text-[var(--ink-primary)]">
              {t.story.coverTracks(formatInteger(analysis.global.totalTracks, locale))}
            </span>
            <span aria-hidden="true" className="text-[var(--ink-muted)]">
              ·
            </span>
            <span>{formatDurationReadable(analysis.global.totalDurationMs, locale)}</span>
            {the_archive.savedAlbumsCount > 0 ? (
              <>
                <span aria-hidden="true" className="text-[var(--ink-muted)]">
                  ·
                </span>
                <span>
                  {t.story.coverAlbums(formatInteger(the_archive.savedAlbumsCount, locale))}
                </span>
              </>
            ) : null}
          </p>

          <div className="mt-8">
            <a
              href="#the_archive"
              className="font-mono-tabular inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[var(--accent-vermilion)] transition-opacity hover:opacity-80"
            >
              <span>{t.story.coverStartReading}</span>
              <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
            </a>
          </div>
        </motion.section>

        {/* Chapter 01 — The Archive */}
        <Chapter01Archive
          chapter={the_archive}
          uniqueArtistCount={analysis.global.uniqueArtistCount}
          topSavedAlbumArtist={topSavedAlbumArtist}
          locale={locale}
        />

        {/* Chapter 02 — Your Sonic DNA */}
        <Chapter02SonicDna chapter={sonic_dna} analysis={analysis} locale={locale} />

        {/* Chapter 03 — The Contrast */}
        <Chapter03Contrast chapter={the_contrast} locale={locale} />

        {/* Chapter 04 — The Evolution */}
        <Chapter04Evolution chapter={the_evolution} locale={locale} />

        {/* Chapter 05 — The Off The Record Verdict */}
        <Chapter05Verdict chapter={the_verdict} locale={locale} onEditFiles={onEditFiles} />
      </main>
    </MotionConfig>
  );
}

export default StoryView;
