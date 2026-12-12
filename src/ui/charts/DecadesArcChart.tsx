import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { DecadeStatsBucket } from '../../core/stats';
import type { Locale } from '../../core/stories';
import { formatInteger, formatPercent } from '../i18n/formatters';
import { UI_MESSAGES } from '../i18n/messages';

interface DecadesArcChartProps {
  decades: readonly DecadeStatsBucket[];
  preferredMetric?: 'valence' | 'energy';
  pivotCallout?: string | null;
  locale: Locale;
}

interface DecadeDatum {
  label: string;
  count: number;
  metricPct: number | null;
  meanValence: number | null;
  meanEnergy: number | null;
}

interface DecadeTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: DecadeDatum }>;
  locale: Locale;
  tracksLabel: string;
  metricLabel: string;
}

function DecadeTooltip({
  active,
  payload,
  locale,
  tracksLabel,
  metricLabel,
}: DecadeTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload;
  if (!item) return null;

  return (
    <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-xs">
      <p className="font-mono-tabular text-[11px] text-[var(--ink-secondary)]">{item.label}</p>
      <div className="font-mono-tabular mt-1 space-y-0.5 text-[11px]">
        <p className="text-[var(--accent-brass)]">
          {tracksLabel}: {formatInteger(item.count, locale)}
        </p>
        {item.metricPct !== null ? (
          <p className="text-[var(--accent-vermilion)]">
            {metricLabel}: {formatPercent(item.metricPct / 100, locale)}
          </p>
        ) : null}
      </div>
    </div>
  );
}

export function DecadesArcChart({
  decades,
  preferredMetric = 'valence',
  pivotCallout = null,
  locale,
}: DecadesArcChartProps) {
  const t = UI_MESSAGES[locale];
  const [userMetric, setUserMetric] = useState<'valence' | 'energy' | null>(null);
  const metric = userMetric ?? preferredMetric;

  const data: DecadeDatum[] = decades.map((bucket) => {
    const raw = metric === 'valence' ? bucket.meanValence : bucket.meanEnergy;
    return {
      label: bucket.label,
      count: bucket.count,
      metricPct: raw !== null ? Number((raw * 100).toFixed(1)) : null,
      meanValence: bucket.meanValence,
      meanEnergy: bucket.meanEnergy,
    };
  });

  const metricLabel =
    metric === 'valence' ? t.chapter4.decadesMetricValence : t.chapter4.decadesMetricEnergy;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-sm font-medium text-[var(--ink-primary)] sm:text-base">
            {t.chapter4.decadesChartTitle}
          </h3>
          <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
            {t.chapter4.decadesChartSubtitle}
          </p>
        </div>

        <div
          role="group"
          aria-label={t.chapter4.decadesChartTitle}
          className="inline-flex border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
        >
          {(
            [
              ['valence', t.chapter4.decadesMetricValence],
              ['energy', t.chapter4.decadesMetricEnergy],
            ] as const
          ).map(([mode, label]) => {
            const active = metric === mode;
            return (
              <button
                key={mode}
                type="button"
                aria-pressed={active}
                onClick={() => setUserMetric(mode)}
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
      </div>

      {pivotCallout ? (
        <motion.div
          initial={{ opacity: 0, x: -8 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
          className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-l-2 border-[var(--accent-vermilion)] bg-[var(--bg-surface)]/80 px-3.5 py-2 text-xs"
        >
          <span className="font-mono-tabular shrink-0 text-[11px] uppercase tracking-[0.12em] text-[var(--accent-vermilion)]">
            {locale === 'es' ? 'ARCO' : 'ARC'} · {metricLabel.toUpperCase()}
          </span>
          <span className="text-[var(--ink-primary)]/92">{pivotCallout}</span>
        </motion.div>
      ) : null}

      <div
        className="mt-5 h-60 w-full sm:h-64"
        role="img"
        aria-label={t.chapter4.decadesChartTitle}
      >
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <ComposedChart data={data} margin={{ top: 10, right: 4, left: -18, bottom: 0 }}>
            <CartesianGrid stroke="#2A2622" strokeDasharray="2 4" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: '#9C9488', fontSize: 11, fontFamily: 'var(--font-mono)' }}
              axisLine={{ stroke: '#2A2622' }}
              tickLine={false}
            />
            <YAxis
              yAxisId="left"
              allowDecimals={false}
              tick={{ fill: '#9C9488', fontSize: 11, fontFamily: 'var(--font-mono)' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              domain={[0, 100]}
              tickFormatter={(val: number) => `${val}%`}
              tick={{ fill: '#E2583E', fontSize: 11, fontFamily: 'var(--font-mono)' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: 'rgba(242, 237, 228, 0.04)' }}
              content={
                <DecadeTooltip
                  locale={locale}
                  tracksLabel={t.chapter4.decadesTrackCountLabel}
                  metricLabel={metricLabel}
                />
              }
            />
            <Bar
              yAxisId="left"
              dataKey="count"
              fill="#C8A25A"
              fillOpacity={0.68}
              radius={[1, 1, 0, 0]}
              maxBarSize={36}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="metricPct"
              stroke="#E2583E"
              strokeWidth={2}
              dot={{ r: 3.5, fill: '#E2583E', stroke: '#0D0C0B', strokeWidth: 1.2 }}
              activeDot={{ r: 5, fill: '#F2EDE4', stroke: '#E2583E', strokeWidth: 2 }}
              connectNulls
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
