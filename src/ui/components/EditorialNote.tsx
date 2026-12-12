import type { ReactNode } from 'react';

type NoteAccent = 'vermilion' | 'brass' | 'warn' | 'muted';

const ACCENT_BORDER: Record<NoteAccent, string> = {
  vermilion: 'border-[var(--accent-vermilion)]',
  brass: 'border-[var(--accent-brass)]',
  warn: 'border-[var(--state-warn)]',
  muted: 'border-[var(--border-hairline)]',
};

const ACCENT_EYEBROW: Record<NoteAccent, string> = {
  vermilion: 'text-[var(--accent-vermilion)]',
  brass: 'text-[var(--accent-brass)]',
  warn: 'text-[var(--state-warn)]',
  muted: 'text-[var(--ink-secondary)]',
};

interface EditorialNoteProps {
  eyebrow?: string;
  title?: string;
  accent?: NoteAccent;
  children: ReactNode;
  className?: string;
}

export function EditorialNote({
  eyebrow,
  title,
  accent = 'vermilion',
  children,
  className = '',
}: EditorialNoteProps) {
  return (
    <aside
      className={`border-l-2 ${ACCENT_BORDER[accent]} bg-[var(--bg-surface)]/75 py-3.5 pl-4 pr-4 sm:pl-5 ${className}`}
    >
      {eyebrow ? (
        <p className={`font-mono-tabular text-[11px] uppercase tracking-[0.14em] ${ACCENT_EYEBROW[accent]}`}>
          {eyebrow}
        </p>
      ) : null}
      {title ? (
        <h3 className="mt-1 text-sm font-medium text-[var(--ink-primary)] sm:text-base">{title}</h3>
      ) : null}
      <div className="editorial-measure mt-1.5 text-sm text-[var(--ink-secondary)]">{children}</div>
    </aside>
  );
}
