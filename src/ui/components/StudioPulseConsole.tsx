import { motion, useReducedMotion } from 'framer-motion';
import type { AiMotionProfile, AiStudioReading } from '../../core/ai';
import type { Locale } from '../../core/stories';
import { formatBpm, formatDb } from '../i18n/formatters';
import { computeBeatPeriodSeconds, getMotionTiming } from './motionProfiles';

interface StudioPulseConsoleProps {
  tempoMean: number | null;
  loudnessMeanDb: number | null;
  readings: readonly AiStudioReading[];
  motionProfile?: AiMotionProfile | null;
  locale: Locale;
}

const VU_SEGMENTS = 16;

function computeActiveVuSegments(loudnessMeanDb: number | null): number {
  if (loudnessMeanDb === null || !Number.isFinite(loudnessMeanDb)) return 8;
  // Map typical Spotify mastering range (-16 dB .. -2 dB) into 2..16 segments
  const normalized = (loudnessMeanDb + 16) / 14;
  return Math.max(2, Math.min(VU_SEGMENTS, Math.round(normalized * VU_SEGMENTS)));
}

export function StudioPulseConsole({
  tempoMean,
  loudnessMeanDb,
  readings,
  motionProfile = null,
  locale,
}: StudioPulseConsoleProps) {
  const prefersReducedMotion = useReducedMotion();
  const timing = getMotionTiming(motionProfile);
  const beatPeriod = computeBeatPeriodSeconds(tempoMean);
  const activeSegments = computeActiveVuSegments(loudnessMeanDb);

  const pulseTitle = locale === 'es' ? 'PULSO REAL' : 'REAL PULSE';
  const vuTitle = locale === 'es' ? 'PRESIÓN SONORA (VU)' : 'MASTER LOUDNESS (VU)';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: timing.duration, ease: timing.ease }}
      className="mt-8 border-y border-[var(--border-hairline)] bg-[var(--bg-surface)]/65"
    >
      {/* Top row: BPM Oscilloscope + Analog VU Meter */}
      <div className="grid gap-5 px-4 py-4 sm:grid-cols-2 sm:divide-x sm:divide-[var(--border-hairline)] sm:px-5">
        {/* Live BPM Pulse Waveform */}
        <div className="min-w-0 sm:pr-5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
              {pulseTitle}
            </span>
            <span className="font-mono-tabular text-sm font-medium text-[var(--accent-vermilion)]">
              {tempoMean !== null ? formatBpm(tempoMean, locale) : '—'}
            </span>
          </div>

          <div className="mt-2.5 flex items-center gap-3">
            <svg
              viewBox="0 0 220 34"
              className="h-8 w-full overflow-visible"
              aria-hidden="true"
            >
              <line
                x1="0"
                y1="17"
                x2="220"
                y2="17"
                stroke="#2A2622"
                strokeDasharray="2 3"
              />
              <motion.path
                d="M 0 17 L 36 17 L 48 17 L 58 6 L 68 29 L 78 4 L 88 26 L 98 17 L 138 17 L 148 9 L 158 26 L 168 6 L 178 24 L 188 17 L 220 17"
                fill="none"
                stroke="#E2583E"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: prefersReducedMotion ? 1 : 0, opacity: 0.85 }}
                whileInView={{ pathLength: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, ease: timing.ease }}
              />
              {!prefersReducedMotion ? (
                <motion.circle
                  cx="78"
                  cy="4"
                  r="3"
                  fill="#F2EDE4"
                  animate={{ opacity: [0.35, 1, 0.35], r: [2.2, 3.6, 2.2] }}
                  transition={{
                    duration: beatPeriod,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />
              ) : null}
            </svg>
          </div>
        </div>

        {/* Analog Segmented VU Loudness Meter */}
        <div className="min-w-0 sm:pl-5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
              {vuTitle}
            </span>
            <span className="font-mono-tabular text-sm font-medium text-[var(--accent-brass)]">
              {loudnessMeanDb !== null ? formatDb(loudnessMeanDb, locale) : '—'}
            </span>
          </div>

          <div
            className="mt-3.5 grid grid-cols-[repeat(16,minmax(0,1fr))] gap-1"
            role="meter"
            aria-label={vuTitle}
            aria-valuemin={-16}
            aria-valuemax={0}
            aria-valuenow={loudnessMeanDb !== null ? Number(loudnessMeanDb.toFixed(1)) : undefined}
          >
            {Array.from({ length: VU_SEGMENTS }, (_, idx) => {
              const lit = idx < activeSegments;
              const isHot = idx >= 11;
              const isPeakEdge = idx === activeSegments - 1;

              return (
                <motion.span
                  key={idx}
                  initial={prefersReducedMotion ? false : { opacity: 0.18, scaleY: 0.6 }}
                  whileInView={{
                    opacity: lit ? 1 : 0.22,
                    scaleY: 1,
                  }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.22,
                    delay: prefersReducedMotion ? 0 : idx * 0.025,
                  }}
                  className={`block h-4 ${
                    lit
                      ? isHot
                        ? 'bg-[var(--accent-vermilion)]'
                        : 'bg-[var(--accent-brass)]'
                      : 'bg-[var(--border-hairline)]'
                  } ${isPeakEdge && !prefersReducedMotion ? 'animate-pulse' : ''}`}
                />
              );
            })}
          </div>

          <div className="font-mono-tabular mt-1.5 flex justify-between text-[10px] text-[var(--ink-muted)]">
            <span>-16 dB</span>
            <span>-8 dB</span>
            <span>0 dB</span>
          </div>
        </div>
      </div>

      {/* Bottom row: 2-3 razor-sharp AI studio telemetry callouts */}
      {readings.length > 0 ? (
        <dl
          className={`grid divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)] sm:divide-x sm:divide-y-0 ${
            readings.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
          }`}
        >
          {readings.map((reading, index) => (
            <motion.div
              key={`${reading.label}-${index}`}
              initial={{ opacity: 0, y: 6 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: timing.blockDuration,
                delay: index * timing.stagger,
                ease: timing.ease,
              }}
              className="px-4 py-3.5 sm:px-5"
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
      ) : null}
    </motion.div>
  );
}
