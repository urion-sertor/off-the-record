import { useEffect, useState, type ReactNode } from 'react';
import { animate, motion, useMotionValue, useReducedMotion } from 'framer-motion';
import type { AiMotionProfile } from '../../core/ai';
import { computeBeatPeriodSeconds, getMotionTiming } from '../components/motionProfiles';

interface AnimatedCounterProps {
  value: number;
  decimals?: number;
  duration?: number;
  delay?: number;
  prefix?: string;
  suffix?: string;
  formatter?: (value: number) => string;
  className?: string;
}

export function AnimatedCounter({
  value,
  decimals = 0,
  duration = 1.05,
  delay = 0.15,
  prefix = '',
  suffix = '',
  formatter,
  className = '',
}: AnimatedCounterProps) {
  const prefersReducedMotion = useReducedMotion();
  const motionVal = useMotionValue(prefersReducedMotion ? value : 0);
  const [displayValue, setDisplayValue] = useState<number>(prefersReducedMotion ? value : 0);

  useEffect(() => {
    if (prefersReducedMotion) {
      motionVal.set(value);
      return;
    }

    motionVal.set(0);
    const controls = animate(motionVal, value, {
      duration,
      delay,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        const factor = Math.pow(10, decimals);
        setDisplayValue(Math.round(latest * factor) / factor);
      },
    });

    return () => controls.stop();
  }, [value, decimals, duration, delay, motionVal, prefersReducedMotion]);

  const effectiveValue = prefersReducedMotion ? value : displayValue;
  const formatted = formatter
    ? formatter(effectiveValue)
    : decimals > 0
      ? effectiveValue.toFixed(decimals)
      : Math.round(effectiveValue).toString();

  return (
    <span className={`font-mono-tabular ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

interface MaskedLineRevealProps {
  children: ReactNode;
  delay?: number;
  motionProfile?: AiMotionProfile | null;
  className?: string;
}

export function MaskedLineReveal({
  children,
  delay = 0,
  motionProfile = null,
  className = '',
}: MaskedLineRevealProps) {
  const prefersReducedMotion = useReducedMotion();
  const timing = getMotionTiming(motionProfile);

  return (
    <div className={`overflow-hidden ${className}`}>
      <motion.div
        initial={prefersReducedMotion ? { opacity: 0 } : { y: '108%', opacity: 0.25 }}
        animate={prefersReducedMotion ? { opacity: 1 } : { y: '0%', opacity: 1 }}
        transition={{
          duration: Math.max(0.45, timing.duration * 1.15),
          delay,
          ease: [0.16, 1, 0.3, 1],
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}

export type StageBackdropMood =
  | 'cover'
  | 'archive'
  | 'dna_tension'
  | 'dna_euphoria'
  | 'dna_melancholy'
  | 'dna_calm'
  | 'contrast'
  | 'evolution'
  | 'reveal'
  | 'dossier';

const BACKDROP_GRADIENTS: Record<StageBackdropMood, string> = {
  cover:
    'radial-gradient(62% 72% at 50% 24%, rgba(226, 88, 62, 0.13) 0%, rgba(200, 162, 90, 0.05) 45%, transparent 78%)',
  archive:
    'radial-gradient(65% 70% at 15% 18%, rgba(200, 162, 90, 0.13) 0%, rgba(22, 20, 18, 0.2) 55%, transparent 80%)',
  dna_tension:
    'radial-gradient(65% 75% at 80% 22%, rgba(226, 88, 62, 0.16) 0%, rgba(22, 20, 18, 0.25) 55%, transparent 80%)',
  dna_euphoria:
    'radial-gradient(65% 75% at 75% 20%, rgba(200, 162, 90, 0.15) 0%, rgba(226, 88, 62, 0.09) 48%, transparent 80%)',
  dna_melancholy:
    'radial-gradient(65% 75% at 25% 25%, rgba(242, 237, 228, 0.07) 0%, rgba(200, 162, 90, 0.05) 50%, transparent 80%)',
  dna_calm:
    'radial-gradient(65% 75% at 70% 25%, rgba(200, 162, 90, 0.11) 0%, rgba(242, 237, 228, 0.05) 50%, transparent 80%)',
  contrast:
    'linear-gradient(90deg, rgba(200, 162, 90, 0.1) 0%, rgba(13, 12, 11, 0) 48%, rgba(13, 12, 11, 0) 52%, rgba(226, 88, 62, 0.11) 100%)',
  evolution:
    'linear-gradient(110deg, rgba(200, 162, 90, 0.11) 0%, transparent 45%, rgba(226, 88, 62, 0.12) 100%)',
  reveal:
    'radial-gradient(48% 54% at 50% 46%, rgba(226, 88, 62, 0.19) 0%, rgba(200, 162, 90, 0.07) 42%, transparent 74%)',
  dossier:
    'radial-gradient(65% 65% at 50% 10%, rgba(200, 162, 90, 0.11) 0%, transparent 72%)',
};

interface VinylGrooveBackdropProps {
  mood: StageBackdropMood;
  tempoMean: number | null;
  showTurntable?: boolean;
}

export function VinylGrooveBackdrop({
  mood,
  tempoMean,
  showTurntable = true,
}: VinylGrooveBackdropProps) {
  const prefersReducedMotion = useReducedMotion();
  const beatPeriod = computeBeatPeriodSeconds(tempoMean);
  // Subtle analog turntable rotation scaled gently by tempo (~22s–36s per revolution)
  const spinDuration = Math.max(18, Math.min(38, beatPeriod * 52));

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Scene-reactive warm studio lighting */}
      <motion.div
        key={mood}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.75, ease: 'easeOut' }}
        style={{ backgroundImage: BACKDROP_GRADIENTS[mood] }}
        className="absolute inset-0"
      />

      {/* Subtle geometric vinyl grooves rotating in background */}
      {showTurntable ? (
        <motion.svg
          viewBox="0 0 800 800"
          className="absolute -right-52 -top-44 h-[520px] w-[520px] opacity-[0.11] sm:-right-40 sm:-top-32 sm:h-[680px] sm:w-[680px]"
          animate={prefersReducedMotion ? undefined : { rotate: 360 }}
          transition={{ duration: spinDuration, repeat: Infinity, ease: 'linear' }}
        >
          {[360, 326, 292, 258, 224, 190, 156, 122].map((radius, idx) => (
            <circle
              key={radius}
              cx="400"
              cy="400"
              r={radius}
              fill="none"
              stroke={idx % 3 === 0 ? '#C8A25A' : '#9C9488'}
              strokeWidth={idx === 0 ? 1.2 : 0.7}
              strokeDasharray={idx % 2 === 0 ? 'none' : '14 10'}
              strokeOpacity={idx === 0 ? 0.5 : 0.35}
            />
          ))}
          <circle cx="400" cy="400" r="56" fill="none" stroke="#E2583E" strokeWidth="1.2" strokeOpacity="0.65" />
          <line x1="400" y1="344" x2="400" y2="110" stroke="#C8A25A" strokeWidth="0.7" strokeOpacity="0.4" />
        </motion.svg>
      ) : null}

      {/* Rhythmic pulse ring on Cover & Reveal scenes */}
      {(mood === 'cover' || mood === 'reveal') && !prefersReducedMotion ? (
        <motion.div
          className="absolute left-1/2 top-1/2 h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[var(--accent-vermilion)]/20 sm:h-[460px] sm:w-[460px]"
          animate={{ scale: [0.92, 1.14, 0.92], opacity: [0.35, 0.04, 0.35] }}
          transition={{ duration: beatPeriod * 2, repeat: Infinity, ease: 'easeInOut' }}
        />
      ) : null}
    </div>
  );
}
