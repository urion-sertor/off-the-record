import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { AiMotionProfile } from '../../core/ai';
import { getMotionTiming } from './motionProfiles';

interface ChapterRevealProps {
  id: string;
  motionProfile?: AiMotionProfile | null;
  children: ReactNode;
  className?: string;
}

export function ChapterReveal({
  id,
  motionProfile = null,
  children,
  className = '',
}: ChapterRevealProps) {
  const timing = getMotionTiming(motionProfile);

  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: timing.yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: timing.duration, ease: timing.ease }}
      className={`scroll-mt-24 border-t border-[var(--border-hairline)] py-14 sm:py-20 ${className}`}
    >
      {children}
    </motion.section>
  );
}

interface EditorialBlockProps {
  children: ReactNode;
  delay?: number;
  motionProfile?: AiMotionProfile | null;
  className?: string;
}

export function EditorialBlock({
  children,
  delay = 0,
  motionProfile = null,
  className = '',
}: EditorialBlockProps) {
  const timing = getMotionTiming(motionProfile);

  return (
    <motion.div
      initial={{ opacity: 0, y: Math.min(10, timing.yOffset) }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: timing.blockDuration, delay, ease: timing.ease }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
