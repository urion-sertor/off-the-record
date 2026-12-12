import { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { AiMotionProfile, AiSonicDnaChapter } from '../../../core/ai';
import {
  extractQuadrantPoints,
  QUADRANT_LABELS,
  resolveTracksForRole,
  type LibraryAnalysis,
} from '../../../core/stats';
import type { Locale, SonicDnaChapterData } from '../../../core/stories';
import { formatBpm, formatDb, formatPercent } from '../../i18n/formatters';
import { UI_MESSAGES } from '../../i18n/messages';
import { computeBeatPeriodSeconds, getMotionTiming } from '../../components/motionProfiles';
import { ValenceEnergyQuadrant } from '../../charts/ValenceEnergyQuadrant';
import { AnimatedCounter, MaskedLineReveal } from '../StagePrimitives';

interface Scene02SonicDnaProps {
  chapter: SonicDnaChapterData;
  analysis: LibraryAnalysis;
  aiChapter?: AiSonicDnaChapter | null;
  motionProfile?: AiMotionProfile | null;
  locale: Locale;
}

const VU_SEGMENTS = 14;

export function Scene02SonicDna({
  chapter,
  analysis,
  aiChapter = null,
  motionProfile = null,
  locale,
}: Scene02SonicDnaProps) {
  const t = UI_MESSAGES[locale];
  const prefersReducedMotion = useReducedMotion();
  const timing = getMotionTiming(motionProfile);

  const spotlightTracks = useMemo(
    () => resolveTracksForRole(analysis, chapter.sourceRole, chapter.profile.datasetId),
    [analysis, chapter.sourceRole, chapter.profile.datasetId],
  );

  const quadrantData = useMemo(
    () => extractQuadrantPoints(spotlightTracks, 420),
    [spotlightTracks],
  );

  const energyMean = chapter.profile.features.energy?.mean ?? null;
  const valenceMean = chapter.profile.features.valence?.mean ?? null;
  const tempoMean = chapter.tempo?.mean ?? null;
  const loudnessMean = chapter.loudness?.mean ?? null;
  const dominant = chapter.quadrants.dominantQuadrant;
  const beatPeriod = computeBeatPeriodSeconds(tempoMean);

  const activeVu =
    loudnessMean !== null && Number.isFinite(loudnessMean)
      ? Math.max(2, Math.min(VU_SEGMENTS, Math.round(((loudnessMean + 16) / 14) * VU_SEGMENTS)))
      : 7;

  const fallbackLead = dominant
    ? t.chapter2.leadDominant(
        QUADRANT_LABELS[dominant][locale],
        formatPercent(chapter.quadrants.ratios[dominant], locale),
      )
    : chapter.spec.subtitle[locale];

  return (
    <div className="mx-auto w-full max-w-5xl py-2 sm:py-4">
      <p className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[var(--accent-vermilion)]">
        02 / {chapter.spec.title[locale].toUpperCase()}
      </p>

      <MaskedLineReveal delay={0.05} motionProfile={motionProfile} className="mt-2">
        <h2 className="font-display text-3xl font-normal leading-[1.08] tracking-tight text-[var(--ink-primary)] sm:text-5xl">
          {aiChapter ? aiChapter.headline : chapter.spec.title[locale]}
        </h2>
      </MaskedLineReveal>

      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: timing.blockDuration, delay: 0.2, ease: timing.ease }}
        className="editorial-measure mt-3 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base"
      >
        {aiChapter ? aiChapter.take : fallbackLead}
      </motion.p>

      {/* Two-Column Theatrical Mastering Stage */}
      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        {/* Left 5 cols: Giant BPM Pulse + VU Meter + AI Studio Telemetry */}
        <motion.div
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: timing.duration, delay: 0.28, ease: timing.ease }}
          className="flex min-w-0 flex-col justify-between space-y-5 lg:col-span-5"
        >
          {/* BPM Pulse Hero */}
          <div className="border-y border-[var(--border-hairline)] py-4">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-mono-tabular text-[10px] uppercase tracking-[0.18em] text-[var(--ink-secondary)]">
                {locale === 'es' ? 'PULSO MEDIO' : 'MEAN PULSE'}
              </span>
              {chapter.tonality.dominantKeyMode ? (
                <span className="font-mono-tabular text-[11px] text-[var(--accent-brass)]">
                  {chapter.tonality.dominantKeyMode.label[locale]}
                </span>
              ) : null}
            </div>

            <div className="mt-2 flex items-end justify-between gap-4">
              <div className="leading-none">
                {tempoMean !== null ? (
                  <AnimatedCounter
                    value={tempoMean}
                    decimals={1}
                    delay={0.25}
                    className="text-4xl font-medium text-[var(--ink-primary)] sm:text-5xl"
                  />
                ) : (
                  <span className="font-mono-tabular text-4xl text-[var(--ink-primary)]">—</span>
                )}
                <span className="font-mono-tabular ml-2 text-xs text-[var(--accent-vermilion)]">
                  BPM
                </span>
              </div>

              {/* Synchronized heartbeat pulse wave */}
              <svg viewBox="0 0 120 32" className="h-8 w-28 shrink-0" aria-hidden="true">
                <motion.path
                  d="M 0 16 L 22 16 L 32 5 L 42 28 L 52 3 L 62 24 L 72 16 L 94 16 L 102 10 L 110 22 L 120 16"
                  fill="none"
                  stroke="#E2583E"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.85, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
                />
                {!prefersReducedMotion ? (
                  <motion.circle
                    cx="52"
                    cy="3"
                    r="3"
                    fill="#F2EDE4"
                    animate={{ opacity: [0.3, 1, 0.3], r: [2, 3.6, 2] }}
                    transition={{ duration: beatPeriod, repeat: Infinity, ease: 'easeInOut' }}
                  />
                ) : null}
              </svg>
            </div>

            {/* Analog VU Meter */}
            <div className="mt-4">
              <div className="flex items-baseline justify-between text-[11px]">
                <span className="font-mono-tabular uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                  {locale === 'es' ? 'PRESIÓN SONORA (VU)' : 'LOUDNESS (VU)'}
                </span>
                <span className="font-mono-tabular text-[var(--accent-brass)]">
                  {loudnessMean !== null ? formatDb(loudnessMean, locale) : '—'}
                </span>
              </div>
              <div className="mt-2 grid grid-cols-[repeat(14,minmax(0,1fr))] gap-1">
                {Array.from({ length: VU_SEGMENTS }, (_, idx) => {
                  const lit = idx < activeVu;
                  const hot = idx >= 10;
                  return (
                    <motion.span
                      key={idx}
                      initial={prefersReducedMotion ? false : { opacity: 0.15, scaleY: 0.4 }}
                      animate={{ opacity: lit ? 1 : 0.22, scaleY: 1 }}
                      transition={{
                        duration: 0.24,
                        delay: prefersReducedMotion ? 0 : 0.35 + idx * 0.03,
                      }}
                      className={`block h-3.5 ${
                        lit
                          ? hot
                            ? 'bg-[var(--accent-vermilion)]'
                            : 'bg-[var(--accent-brass)]'
                          : 'bg-[var(--border-hairline)]'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* AI Studio Micro-Readings (or crisp Base telemetry) */}
          {aiChapter && aiChapter.studioReadings.length > 0 ? (
            <dl className="divide-y divide-[var(--border-hairline)] border-b border-[var(--border-hairline)]">
              {aiChapter.studioReadings.map((reading, idx) => (
                <motion.div
                  key={`${reading.label}-${idx}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: timing.blockDuration,
                    delay: 0.48 + idx * 0.09,
                    ease: timing.ease,
                  }}
                  className="py-3"
                >
                  <dt className="font-mono-tabular text-[11px] uppercase tracking-[0.12em] text-[var(--accent-brass)]">
                    {reading.label}
                  </dt>
                  <dd className="mt-1 text-xs leading-relaxed text-[var(--ink-primary)]/90">
                    {reading.take}
                  </dd>
                </motion.div>
              ))}
            </dl>
          ) : (
            <dl className="grid grid-cols-2 gap-4 border-b border-[var(--border-hairline)] pb-4 text-xs">
              <div>
                <dt className="font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                  {locale === 'es' ? 'Modo Menor' : 'Minor keys'}
                </dt>
                <dd className="font-mono-tabular mt-1 text-lg text-[var(--ink-primary)]">
                  {formatPercent(chapter.tonality.mode.minorRatio, locale)}
                </dd>
              </div>
              <div>
                <dt className="font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                  {locale === 'es' ? 'Ritmo / Pulso' : 'Mean tempo'}
                </dt>
                <dd className="font-mono-tabular mt-1 text-lg text-[var(--ink-primary)]">
                  {tempoMean !== null ? formatBpm(tempoMean, locale) : '—'}
                </dd>
              </div>
            </dl>
          )}
        </motion.div>

        {/* Right 7 cols: Radial-Burst Interactive Quadrant */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: timing.duration, delay: 0.22, ease: timing.ease }}
          className="min-w-0 lg:col-span-7"
        >
          <ValenceEnergyQuadrant
            points={quadrantData.points}
            totalClassified={quadrantData.totalClassified}
            isSampled={quadrantData.isSampled}
            quadrants={chapter.quadrants}
            meanValence={valenceMean}
            meanEnergy={energyMean}
            contextMeanValence={chapter.contextProfile?.features.valence?.mean ?? null}
            contextMeanEnergy={chapter.contextProfile?.features.energy?.mean ?? null}
            focusQuadrant={aiChapter?.focusQuadrant ?? null}
            quadrantTag={aiChapter?.quadrantTag ?? null}
            animateBurst
            locale={locale}
          />
        </motion.div>
      </div>
    </div>
  );
}
