import { motion } from 'framer-motion';
import type { AiMotionProfile } from '../../core/ai';
import type { Locale } from '../../core/stories';
import { UI_MESSAGES } from '../i18n/messages';
import { getMotionTiming } from './motionProfiles';

interface AiLinerNoteProps {
  headline: string;
  take: string;
  motionProfile?: AiMotionProfile | null;
  locale: Locale;
}

export function AiLinerNote({
  headline,
  take,
  motionProfile = null,
  locale,
}: AiLinerNoteProps) {
  const t = UI_MESSAGES[locale];
  const timing = getMotionTiming(motionProfile);

  return (
    <motion.aside
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: timing.blockDuration, ease: timing.ease }}
      className="relative py-1 pl-5 sm:pl-6"
    >
      {/* Animated vermilion vertical hairline rule */}
      <motion.span
        aria-hidden="true"
        initial={{ scaleY: 0 }}
        whileInView={{ scaleY: 1 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: timing.duration, ease: timing.ease }}
        style={{ transformOrigin: 'top' }}
        className="absolute bottom-0 left-0 top-0 w-[2px] bg-[var(--accent-vermilion)]"
      />

      <p className="font-mono-tabular text-[11px] uppercase tracking-[0.16em] text-[var(--accent-vermilion)]">
        {t.byok.aiNoteEyebrow}
      </p>

      <h3 className="font-display mt-1.5 text-xl font-normal leading-snug tracking-tight text-[var(--ink-primary)] sm:text-2xl">
        {headline}
      </h3>

      <p className="editorial-measure mt-2 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
        {take}
      </p>
    </motion.aside>
  );
}
