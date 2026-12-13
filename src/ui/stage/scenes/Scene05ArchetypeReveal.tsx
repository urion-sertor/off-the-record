import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Disc3 } from 'lucide-react';
import type { AiMotionProfile, AiVerdictNarrative } from '../../../core/ai';
import type { Locale, VerdictChapterData } from '../../../core/stories';
import { getMotionTiming } from '../../components/motionProfiles';
import { MaskedLineReveal } from '../StagePrimitives';

interface Scene05ArchetypeRevealProps {
  chapter: VerdictChapterData;
  aiVerdict?: AiVerdictNarrative | null;
  motionProfile?: AiMotionProfile | null;
  locale: Locale;
  onContinue: () => void;
}

export function Scene05ArchetypeReveal({
  chapter,
  aiVerdict = null,
  motionProfile = null,
  locale,
  onContinue,
}: Scene05ArchetypeRevealProps) {
  const prefersReducedMotion = useReducedMotion();
  const timing = getMotionTiming(motionProfile);
  const [revealed, setRevealed] = useState(() => Boolean(prefersReducedMotion));

  useEffect(() => {
    if (prefersReducedMotion || revealed) return;
    const timer = window.setTimeout(() => {
      setRevealed(true);
    }, 820);
    return () => window.clearTimeout(timer);
  }, [prefersReducedMotion, revealed]);

  const archetypeTag = aiVerdict
    ? aiVerdict.archetypeTag
    : chapter.baseVerdict.archetypeTag[locale];
  const headline = aiVerdict ? aiVerdict.headline : chapter.baseVerdict.headline[locale];
  const summary = aiVerdict ? aiVerdict.summary : chapter.baseVerdict.summary[locale];

  return (
    <div className="mx-auto flex min-h-[58vh] w-full max-w-4xl flex-col items-center justify-center py-6 text-center">
      <AnimatePresence mode="wait">
        {!revealed ? (
          <motion.div
            key="suspense"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.06 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center gap-5"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
              className="flex h-16 w-16 items-center justify-center rounded-full border border-[var(--accent-vermilion)]/60"
            >
              <Disc3
                className="h-7 w-7 text-[var(--accent-vermilion)]"
                strokeWidth={1.4}
                aria-hidden="true"
              />
            </motion.div>

            <p className="font-mono-tabular text-xs uppercase tracking-[0.26em] text-[var(--accent-brass)]">
              {locale === 'es'
                ? 'SINTETIZANDO TU FIRMA SONORA...'
                : 'SYNTHESIZING YOUR SONIC SIGNATURE...'}
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="reveal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45, ease: timing.ease }}
            className="flex w-full flex-col items-center"
          >
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.38, ease: timing.ease }}
              className="font-mono-tabular text-[11px] uppercase tracking-[0.26em] text-[var(--accent-brass)]"
            >
              {aiVerdict
                ? locale === 'es'
                  ? '04 / TU ARQUETIPO OFF THE RECORD (IA)'
                  : '04 / YOUR OFF THE RECORD ARCHETYPE (AI)'
                : locale === 'es'
                  ? '04 / TU ARQUETIPO SONORO'
                  : '04 / YOUR SONIC ARCHETYPE'}
            </motion.p>

            {/* Expanding vermilion horizontal aperture hairline */}
            <motion.span
              aria-hidden="true"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 h-[1px] w-28 bg-[var(--accent-vermilion)]"
            />

            <MaskedLineReveal delay={0.14} motionProfile={motionProfile} className="mt-6 w-full">
              <h2 className="font-display text-4xl font-normal uppercase tracking-tight text-[var(--accent-vermilion)] sm:text-6xl">
                {archetypeTag}
              </h2>
            </MaskedLineReveal>

            <MaskedLineReveal delay={0.34} motionProfile={motionProfile} className="mt-5 max-w-3xl">
              <p className="font-display text-2xl font-normal italic leading-snug text-[var(--ink-primary)] sm:text-4xl">
                “{headline}”
              </p>
            </MaskedLineReveal>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.56, ease: timing.ease }}
              className="editorial-measure mt-6 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base"
            >
              {summary}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.78, ease: timing.ease }}
              className="mt-9"
            >
              <button
                type="button"
                onClick={onContinue}
                className="inline-flex cursor-pointer items-center gap-2.5 border border-[var(--accent-vermilion)] bg-[var(--bg-surface)] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--ink-primary)] transition-colors hover:bg-[var(--accent-vermilion)] hover:text-[var(--bg-canvas)]"
              >
                <span>
                  {locale === 'es'
                    ? 'Ver radiografía de contradicciones'
                    : 'Open contradiction dossier'}
                </span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
