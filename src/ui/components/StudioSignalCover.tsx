import { motion, useReducedMotion } from 'framer-motion';
import type { AiVisualDirection } from '../../core/ai';
import { QUADRANT_LABELS, type ValenceEnergyQuadrant } from '../../core/stats';
import type { Locale } from '../../core/stories';
import { formatBpm, formatDb } from '../i18n/formatters';
import {
  ATMOSPHERE_COVER_GRADIENT,
  computeBeatPeriodSeconds,
  getMotionTiming,
} from './motionProfiles';

interface StudioSignalCoverProps {
  direction: AiVisualDirection;
  tempoMean: number | null;
  loudnessMeanDb: number | null;
  energyMean: number | null;
  dominantKeyLabel: string | null;
  dominantQuadrant: ValenceEnergyQuadrant | null;
  locale: Locale;
}

const WAVE_BARS = [0.28, 0.55, 0.84, 0.46, 0.96, 0.68, 0.38, 0.78, 0.92, 0.52, 0.64, 0.34, 0.82, 0.58, 0.42, 0.72];

export function StudioSignalCover({
  direction,
  tempoMean,
  loudnessMeanDb,
  energyMean,
  dominantKeyLabel,
  dominantQuadrant,
  locale,
}: StudioSignalCoverProps) {
  const prefersReducedMotion = useReducedMotion();
  const timing = getMotionTiming(direction.motionProfile);
  const beatPeriod = computeBeatPeriodSeconds(tempoMean);
  const energyScale =
    energyMean !== null && Number.isFinite(energyMean)
      ? 0.65 + Math.max(0, Math.min(1, energyMean)) * 0.35
      : 0.85;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: timing.duration, ease: timing.ease }}
      style={{ backgroundImage: ATMOSPHERE_COVER_GRADIENT[direction.atmosphere] }}
      className="mt-6 border-y border-[var(--border-hairline)] px-4 py-5 sm:px-6 sm:py-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5">
            {/* Live BPM-synced analog pulse dot */}
            <span className="relative flex h-2.5 w-2.5 shrink-0 items-center justify-center">
              {!prefersReducedMotion ? (
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full bg-[var(--accent-vermilion)]"
                  animate={{ scale: [1, 2.1, 1], opacity: [0.65, 0, 0.65] }}
                  transition={{
                    duration: beatPeriod,
                    repeat: Infinity,
                    ease: 'easeOut',
                  }}
                />
              ) : null}
              <span className="relative h-2 w-2 rounded-full bg-[var(--accent-vermilion)]" />
            </span>

            <p className="font-mono-tabular text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--accent-vermilion)]">
              {direction.coverKicker}
            </p>
          </div>

          <p className="font-display mt-2.5 text-xl font-normal italic leading-snug tracking-tight text-[var(--ink-primary)] sm:text-2xl">
            “{direction.coverThesis}”
          </p>
        </div>

        {/* BPM-synced analog equalizer ribbon */}
        <div
          aria-hidden="true"
          className="flex h-11 shrink-0 items-end gap-[3px] border-l border-[var(--border-hairline)] pl-4 sm:h-12"
        >
          {WAVE_BARS.map((baseHeight, index) => {
            const restingPct = Math.round(baseHeight * energyScale * 100);
            const peakedPct = Math.min(100, Math.round(restingPct * 1.18));
            const dippedPct = Math.max(18, Math.round(restingPct * 0.45));
            const isHot = index === 4 || index === 8 || index === 12;

            return (
              <motion.span
                key={index}
                className={`w-[3px] ${
                  isHot ? 'bg-[var(--accent-vermilion)]' : 'bg-[var(--accent-brass)]/75'
                }`}
                style={{ height: `${restingPct}%`, transformOrigin: 'bottom' }}
                animate={
                  prefersReducedMotion
                    ? undefined
                    : {
                        scaleY: [0.55, peakedPct / Math.max(1, restingPct), dippedPct / Math.max(1, restingPct), 0.72],
                      }
                }
                transition={{
                  duration: beatPeriod * 2,
                  repeat: Infinity,
                  repeatType: 'mirror',
                  delay: (index % 5) * (beatPeriod * 0.16),
                  ease: 'easeInOut',
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Calibrated live telemetry hairline footer */}
      <div className="font-mono-tabular mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[var(--border-hairline)]/70 pt-3 text-[11px] text-[var(--ink-secondary)]">
        {tempoMean !== null ? (
          <span>
            PULSE <strong className="font-normal text-[var(--ink-primary)]">{formatBpm(tempoMean, locale)}</strong>
          </span>
        ) : null}
        {loudnessMeanDb !== null ? (
          <span>
            MASTER <strong className="font-normal text-[var(--ink-primary)]">{formatDb(loudnessMeanDb, locale)}</strong>
          </span>
        ) : null}
        {dominantKeyLabel ? (
          <span>
            KEY <strong className="font-normal text-[var(--ink-primary)]">{dominantKeyLabel}</strong>
          </span>
        ) : null}
        {dominantQuadrant ? (
          <span className="text-[var(--accent-brass)]">
            {QUADRANT_LABELS[dominantQuadrant][locale].toUpperCase()}
          </span>
        ) : null}
      </div>
    </motion.div>
  );
}
