import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { DatasetStatsProfile } from '../../core/stats';
import type { Locale } from '../../core/stories';
import { formatDecimal, formatSignedDelta } from '../i18n/formatters';
import { UI_MESSAGES } from '../i18n/messages';

interface EvolutionComparisonChartProps {
  primaryProfile: DatasetStatsProfile;
  likedProfile: DatasetStatsProfile;
  locale: Locale;
}

interface TraitDatum {
  trait: string;
  historic: number;
  current: number;
  delta: number;
}

interface ComparisonTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: TraitDatum }>;
  locale: Locale;
  historicLabel: string;
  currentLabel: string;
}

function ComparisonTooltip({
  active,
  payload,
  locale,
  historicLabel,
  currentLabel,
}: ComparisonTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload;
  if (!item) return null;

  return (
    <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-xs">
      <p className="font-medium text-[var(--ink-primary)]">{item.trait}</p>
      <div className="font-mono-tabular mt-1.5 space-y-0.5 text-[11px]">
        <p className="text-[var(--accent-brass)]">
          {historicLabel}: {formatDecimal(item.historic, locale, 1)}%
        </p>
        <p className="text-[var(--accent-vermilion)]">
          {currentLabel}: {formatDecimal(item.current, locale, 1)}%
        </p>
        <p className="border-t border-[var(--border-hairline)] pt-1 text-[var(--ink-primary)]">
          Delta: {formatSignedDelta(item.delta, locale, 1, ' pp')}
        </p>
      </div>
    </div>
  );
}

export function EvolutionComparisonChart({
  primaryProfile,
  likedProfile,
  locale,
}: EvolutionComparisonChartProps) {
  const t = UI_MESSAGES[locale];

  const candidates: Array<{
    trait: string;
    historic: number | null;
    current: number | null;
  }> = [
    {
      trait: t.chapter4.traitValence,
      historic:
        likedProfile.features.valence !== null ? likedProfile.features.valence.mean * 100 : null,
      current:
        primaryProfile.features.valence !== null
          ? primaryProfile.features.valence.mean * 100
          : null,
    },
    {
      trait: t.chapter4.traitEnergy,
      historic:
        likedProfile.features.energy !== null ? likedProfile.features.energy.mean * 100 : null,
      current:
        primaryProfile.features.energy !== null ? primaryProfile.features.energy.mean * 100 : null,
    },
    {
      trait: t.chapter4.traitDanceability,
      historic:
        likedProfile.features.danceability !== null
          ? likedProfile.features.danceability.mean * 100
          : null,
      current:
        primaryProfile.features.danceability !== null
          ? primaryProfile.features.danceability.mean * 100
          : null,
    },
    {
      trait: t.chapter4.traitAcousticness,
      historic:
        likedProfile.features.acousticness !== null
          ? likedProfile.features.acousticness.mean * 100
          : null,
      current:
        primaryProfile.features.acousticness !== null
          ? primaryProfile.features.acousticness.mean * 100
          : null,
    },
    {
      trait: t.chapter4.traitExplicit,
      historic: likedProfile.explicitRatio * 100,
      current: primaryProfile.explicitRatio * 100,
    },
  ];

  const data: TraitDatum[] = candidates
    .filter((c): c is { trait: string; historic: number; current: number } => {
      return c.historic !== null && c.current !== null;
    })
    .map((c) => ({
      trait: c.trait,
      historic: Number(c.historic.toFixed(1)),
      current: Number(c.current.toFixed(1)),
      delta: Number((c.current - c.historic).toFixed(1)),
    }));

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-sm font-medium text-[var(--ink-primary)] sm:text-base">
            {t.chapter4.comparisonChartTitle}
          </h3>
          <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
            {t.chapter4.comparisonChartSubtitle}
          </p>
        </div>

        <div className="font-mono-tabular flex flex-wrap items-center gap-4 text-[11px] text-[var(--ink-secondary)]">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="inline-block h-2.5 w-2.5 bg-[var(--accent-brass)]"
              aria-hidden="true"
            />
            {t.chapter4.legendHistoric}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="inline-block h-2.5 w-2.5 bg-[var(--accent-vermilion)]"
              aria-hidden="true"
            />
            {t.chapter4.legendCurrent}
          </span>
        </div>
      </div>

      <div
        className="mt-5 h-72 w-full sm:h-80"
        role="img"
        aria-label={t.chapter4.comparisonChartTitle}
      >
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 6, right: 14, left: 4, bottom: 0 }}
            barGap={3}
          >
            <CartesianGrid stroke="#2A2622" strokeDasharray="2 4" horizontal={false} />
            <XAxis
              type="number"
              domain={[0, 100]}
              tickFormatter={(val: number) => `${val}%`}
              tick={{ fill: '#9C9488', fontSize: 11, fontFamily: 'var(--font-mono)' }}
              axisLine={{ stroke: '#2A2622' }}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="trait"
              width={94}
              tick={{ fill: '#9C9488', fontSize: 11, fontFamily: 'var(--font-mono)' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: 'rgba(242, 237, 228, 0.04)' }}
              content={
                <ComparisonTooltip
                  locale={locale}
                  historicLabel={t.chapter4.legendHistoric}
                  currentLabel={t.chapter4.legendCurrent}
                />
              }
            />
            <Bar
              dataKey="historic"
              fill="#C8A25A"
              fillOpacity={0.78}
              radius={[0, 1, 1, 0]}
              barSize={10}
            />
            <Bar
              dataKey="current"
              fill="#E2583E"
              fillOpacity={0.94}
              radius={[0, 1, 1, 0]}
              barSize={10}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
