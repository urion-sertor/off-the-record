import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { TimelineSummary } from '../../core/stats';
import type { Locale } from '../../core/stories';
import { formatInteger, formatYearMonthLabel } from '../i18n/formatters';
import { UI_MESSAGES } from '../i18n/messages';

interface TimelineChartProps {
  timeline: TimelineSummary;
  peakCallout?: string | null;
  locale: Locale;
}

interface TimelineDatum {
  key: string;
  label: string;
  tooltipLabel: string;
  count: number;
  isPeak: boolean;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: TimelineDatum }>;
  locale: Locale;
  metricLabel: string;
}

function TimelineTooltip({ active, payload, locale, metricLabel }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const datum = payload[0]?.payload;
  if (!datum) return null;

  return (
    <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-xs">
      <p className="font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
        {datum.tooltipLabel}
      </p>
      <p className="font-mono-tabular mt-1 text-sm text-[var(--ink-primary)]">
        {formatInteger(datum.count, locale)}{' '}
        <span className="text-xs text-[var(--ink-secondary)]">{metricLabel}</span>
      </p>
    </div>
  );
}

export function TimelineChart({
  timeline,
  peakCallout = null,
  locale,
}: TimelineChartProps) {
  const t = UI_MESSAGES[locale];
  const canToggleMonth = timeline.byMonth.length > 1;
  const [granularity, setGranularity] = useState<'year' | 'month'>(
    timeline.byYear.length <= 1 && canToggleMonth ? 'month' : 'year',
  );

  const effectiveGranularity =
    granularity === 'month' && !canToggleMonth ? 'year' : granularity;

  const data: TimelineDatum[] =
    effectiveGranularity === 'year'
      ? timeline.byYear.map((bucket) => ({
          key: String(bucket.year),
          label: String(bucket.year),
          tooltipLabel: String(bucket.year),
          count: bucket.count,
          isPeak: timeline.peakYear?.year === bucket.year,
        }))
      : timeline.byMonth.map((bucket) => ({
          key: bucket.yearMonth,
          label: bucket.yearMonth,
          tooltipLabel: formatYearMonthLabel(bucket.yearMonth, locale),
          count: bucket.count,
          isPeak: timeline.peakMonth?.yearMonth === bucket.yearMonth,
        }));

  const peakBadgeLabel =
    effectiveGranularity === 'year'
      ? timeline.peakYear
        ? `${timeline.peakYear.year} · ${formatInteger(timeline.peakYear.count, locale)}`
        : null
      : timeline.peakMonth
        ? `${formatYearMonthLabel(timeline.peakMonth.yearMonth, locale)} · ${formatInteger(
            timeline.peakMonth.count,
            locale,
          )}`
        : null;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-medium text-[var(--ink-primary)] sm:text-base">
            {t.chapter1.timelineTitle}
          </h3>
          <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
            {t.chapter1.timelineSubtitle}
          </p>
        </div>

        {canToggleMonth ? (
          <div
            role="group"
            aria-label={t.chapter1.timelineTitle}
            className="inline-flex border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
          >
            {(
              [
                ['year', t.chapter1.byYearTab],
                ['month', t.chapter1.byMonthTab],
              ] as const
            ).map(([mode, label]) => {
              const active = effectiveGranularity === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setGranularity(mode)}
                  className={`font-mono-tabular cursor-pointer px-2.5 py-1 text-[11px] transition-colors ${
                    active
                      ? 'bg-[var(--bg-elevated)] text-[var(--ink-primary)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        ) : null}
      </div>

      {peakCallout ? (
        <motion.div
          initial={{ opacity: 0, x: -8 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
          className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-l-2 border-[var(--accent-vermilion)] bg-[var(--bg-surface)]/80 px-3.5 py-2 text-xs"
        >
          {peakBadgeLabel ? (
            <span className="font-mono-tabular shrink-0 text-[11px] uppercase tracking-[0.12em] text-[var(--accent-vermilion)]">
              {locale === 'es' ? 'PICO' : 'PEAK'} · {peakBadgeLabel}
            </span>
          ) : null}
          <span className="text-[var(--ink-primary)]/92">{peakCallout}</span>
        </motion.div>
      ) : null}

      <div
        className="mt-5 h-56 w-full sm:h-64"
        role="img"
        aria-label={t.chapter1.timelineTitle}
      >
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <BarChart data={data} margin={{ top: 8, right: 6, left: -18, bottom: 0 }}>
            <CartesianGrid
              stroke="#2A2622"
              strokeDasharray="2 4"
              vertical={false}
            />
            <XAxis
              dataKey="label"
              tick={{ fill: '#9C9488', fontSize: 11, fontFamily: 'var(--font-mono)' }}
              axisLine={{ stroke: '#2A2622' }}
              tickLine={false}
              interval="preserveStartEnd"
              minTickGap={22}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: '#9C9488', fontSize: 11, fontFamily: 'var(--font-mono)' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: 'rgba(242, 237, 228, 0.04)' }}
              content={
                <TimelineTooltip
                  locale={locale}
                  metricLabel={t.chapter1.timelineTracksTooltip}
                />
              }
            />
            <Bar dataKey="count" radius={[1, 1, 0, 0]} maxBarSize={38}>
              {data.map((entry) => (
                <Cell
                  key={entry.key}
                  fill={entry.isPeak ? '#E2583E' : '#C8A25A'}
                  fillOpacity={entry.isPeak ? 0.95 : 0.62}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
