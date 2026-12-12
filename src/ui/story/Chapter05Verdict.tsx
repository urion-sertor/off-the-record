import { ArrowUp, FolderInput, ShieldCheck } from 'lucide-react';
import type { Locale, VerdictChapterData } from '../../core/stories';
import { UI_MESSAGES } from '../i18n/messages';
import { ChapterHeader } from '../components/ChapterHeader';
import { ChapterReveal, EditorialBlock } from '../components/EditorialMotion';

interface Chapter05VerdictProps {
  chapter: VerdictChapterData;
  locale: Locale;
  onEditFiles: () => void;
}

export function Chapter05Verdict({
  chapter,
  locale,
  onEditFiles,
}: Chapter05VerdictProps) {
  const t = UI_MESSAGES[locale];
  const { baseVerdict, insights } = chapter;

  return (
    <ChapterReveal id="the_verdict">
      <ChapterHeader spec={chapter.spec} locale={locale} />

      {/* Editorial Pull-Quote Verdict */}
      <blockquote className="border-l-2 border-[var(--accent-vermilion)] py-2 pl-5 sm:pl-7">
        <p className="font-mono-tabular text-[11px] tracking-[0.18em] text-[var(--accent-brass)]">
          {t.chapter5.archetypeEyebrow(baseVerdict.archetypeTag[locale])}
        </p>

        <p className="font-display mt-3 text-2xl font-normal italic leading-snug tracking-tight text-[var(--ink-primary)] sm:text-4xl">
          “{baseVerdict.headline[locale]}”
        </p>

        <p className="editorial-measure mt-4 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
          {baseVerdict.summary[locale]}
        </p>
      </blockquote>

      {/* First & only appearance of synthesized dossier findings (zero repetition from Ch 01–04) */}
      <EditorialBlock className="mt-12">
        <h3 className="font-mono-tabular text-xs font-medium uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
          {t.chapter5.findingsTitle}
        </h3>

        <ol className="mt-5 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
          {insights.length > 0 ? (
            insights.slice(0, 4).map((insight, idx) => (
              <li
                key={insight.id}
                className="grid grid-cols-[2.25rem_1fr] gap-3 py-5 sm:grid-cols-[3rem_1fr]"
              >
                <span
                  className={`font-mono-tabular pt-0.5 text-xs ${
                    insight.severity === 'contradiction'
                      ? 'text-[var(--accent-vermilion)]'
                      : insight.severity === 'highlight'
                        ? 'text-[var(--accent-brass)]'
                        : 'text-[var(--ink-muted)]'
                  }`}
                >
                  0{idx + 1}
                </span>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h4 className="text-sm font-medium text-[var(--ink-primary)] sm:text-base">
                      {insight.title[locale]}
                    </h4>
                    <span className="font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                      {t.chapter5.severityLabels[insight.severity]}
                    </span>
                  </div>
                  <p className="editorial-measure mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {insight.detail[locale]}
                  </p>
                </div>
              </li>
            ))
          ) : (
            baseVerdict.observations.map((obs, idx) => (
              <li
                key={idx}
                className="grid grid-cols-[2.25rem_1fr] gap-3 py-4 text-sm text-[var(--ink-secondary)]"
              >
                <span className="font-mono-tabular text-xs text-[var(--accent-brass)]">
                  0{idx + 1}
                </span>
                <p className="editorial-measure">{obs[locale]}</p>
              </li>
            ))
          )}
        </ol>
      </EditorialBlock>

      {/* Minimal Editorial Colophon */}
      <EditorialBlock className="mt-14 flex flex-col gap-6 border-t border-[var(--border-hairline)] pt-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-mono-tabular inline-flex items-center gap-2 text-xs text-[var(--ink-secondary)]">
          <ShieldCheck
            className="h-4 w-4 shrink-0 text-[var(--state-ok)]"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <span>{t.chapter5.colophonPrivacy}</span>
        </p>

        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onEditFiles}
            className="inline-flex cursor-pointer items-center gap-2 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-secondary)]/60 hover:bg-[var(--bg-elevated)]"
          >
            <FolderInput
              className="h-3.5 w-3.5 text-[var(--accent-brass)]"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <span>{t.chapter5.colophonEditCta}</span>
          </button>

          <a
            href="#story-top"
            className="inline-flex items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
          >
            <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
            <span>{t.chapter5.colophonTopCta}</span>
          </a>
        </div>
      </EditorialBlock>
    </ChapterReveal>
  );
}
