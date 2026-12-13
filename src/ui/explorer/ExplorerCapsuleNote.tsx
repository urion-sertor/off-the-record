import { Sparkles, Terminal } from 'lucide-react';
import type { Locale } from '../../core/stories';
import { formatInteger } from '../i18n/formatters';
import { UI_MESSAGES } from '../i18n/messages';

interface ExplorerCapsuleNoteProps {
  text: string;
  isAiMode: boolean;
  isFiltered: boolean;
  filteredCount: number;
  locale: Locale;
  className?: string;
}

export function ExplorerCapsuleNote({
  text,
  isAiMode,
  isFiltered,
  filteredCount,
  locale,
  className = '',
}: ExplorerCapsuleNoteProps) {
  const t = UI_MESSAGES[locale];

  return (
    <aside
      className={`border-l-2 bg-[var(--bg-surface)]/70 px-4 py-3 ${
        isAiMode ? 'border-[var(--accent-vermilion)]' : 'border-[var(--accent-brass)]'
      } ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`font-mono-tabular inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] ${
            isAiMode ? 'text-[var(--accent-vermilion)]' : 'text-[var(--accent-brass)]'
          }`}
        >
          {isAiMode ? (
            <Sparkles className="h-3 w-3" strokeWidth={1.5} aria-hidden="true" />
          ) : (
            <Terminal className="h-3 w-3" strokeWidth={1.5} aria-hidden="true" />
          )}
          <span>{isAiMode ? t.explorer.capsuleAiLabel : t.explorer.capsuleBaseLabel}</span>
        </span>

        <span className="font-mono-tabular text-[10px] uppercase tracking-[0.12em] text-[var(--ink-secondary)]">
          {isAiMode
            ? isFiltered
              ? t.explorer.capsuleAiScopeGlobalNote
              : t.explorer.capsuleAiScopeFull
            : t.explorer.capsuleBaseLiveCount(formatInteger(filteredCount, locale))}
        </span>
      </div>

      <p className="editorial-measure mt-1.5 text-xs leading-relaxed text-[var(--ink-primary)]/92 sm:text-sm">
        {text}
      </p>
    </aside>
  );
}
