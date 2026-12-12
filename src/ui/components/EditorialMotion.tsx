import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

interface ChapterRevealProps {
  id: string;
  children: ReactNode;
  className?: string;
}

export function ChapterReveal({ id, children, className = '' }: ChapterRevealProps) {
  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.52, ease: EDITORIAL_EASE }}
      className={`scroll-mt-24 border-t border-[var(--border-hairline)] py-14 sm:py-20 ${className}`}
    >
      {children}
    </motion.section>
  );
}

interface EditorialBlockProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export function EditorialBlock({ children, delay = 0, className = '' }: EditorialBlockProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.42, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
