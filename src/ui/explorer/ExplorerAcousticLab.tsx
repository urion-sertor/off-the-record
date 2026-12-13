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
import type { AiExplorerCapsules } from '../../core/ai';
import type {
  ExplorerFilterState,
  ExplorerQuadrantViewMode,
  ExplorerQueryResult,
} from '../../core/explorer';
import {
  type BpmBin,
  type DecadeStatsBucket,
  type KeyDistributionItem,
  type LoudnessBin,
  type PopularityBin,
  type ValenceEnergyQuadrant,
} from '../../core/stats';
import type { Locale } from '../../core/stories';
import { formatBpm, formatDb, formatInteger, formatPercent } from '../i18n/formatters';
import { UI_MESSAGES } from '../i18n/messages';
import { ExplorerCapsuleNote } from './ExplorerCapsuleNote';
import { ExplorerQuadrantPanel } from './ExplorerQuadrantPanel';

interface ExplorerAcousticLabProps {
  result: ExplorerQueryResult;
  filters: ExplorerFilterState;
  quadrantViewMode: ExplorerQuadrantViewMode;
  aiCapsules: AiExplorerCapsules | null;
  locale: Locale;
  onQuadrantViewModeChange: (mode: ExplorerQuadrantViewMode) => void;
  onToggleQuadrant: (quadrant: ValenceEnergyQuadrant) => void;
  onSelectArtist: (artist: string) => void;
  onTogglePitchClass: (pitchClass: number) => void;
  onToggleMode: (mode: 0 | 1) => void;
  onToggleBpmBin: (bin: BpmBin) => void;
  onTogglePopularityTier: (min: number, max: number) => void;
  onToggleDecade: (decade: number) => void;
}

function SimpleCountTooltip({
  active,
  payload,
  locale,
  unit,
  suffix = '',
}: {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: { label?: string; count?: number; ratio?: number } }>;
  locale: Locale;
  unit: string;
  suffix?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload;
  if (!item || typeof item.count !== 'number') return null;

  return (
    <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-xs">
      <p className="font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
        {item.label}
        {suffix}
      </p>
      <p className="font-mono-tabular mt-1 text-sm text-[var(--ink-primary)]">
        {formatInteger(item.count, locale)}{' '}
        <span className="text-xs text-[var(--ink-secondary)]">{unit}</span>
        {typeof item.ratio === 'number' ? (
          <span className="ml-2 text-[11px] text-[var(--accent-brass)]">
            ({formatPercent(item.ratio, locale)})
          </span>
        ) : null}
      </p>
    </div>
  );
}

function TonalityTooltip({
  active,
  payload,
  locale,
}: {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: KeyDistributionItem }>;
  locale: Locale;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload;
  if (!item) return null;
  const t = UI_MESSAGES[locale];

  return (
    <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-xs">
      <p className="font-mono-tabular text-xs font-medium text-[var(--ink-primary)]">
        {item.noteName} · {formatInteger(item.count, locale)}
      </p>
      <p className="font-mono-tabular mt-1 text-[11px] text-[var(--accent-brass)]">
        {t.explorer.modeMajor}: {formatInteger(item.majorCount, locale)}
      </p>
      <p className="font-mono-tabular text-[11px] text-[var(--accent-vermilion)]">
        {t.explorer.modeMinor}: {formatInteger(item.minorCount, locale)}
      </p>
    </div>
  );
}

export function ExplorerAcousticLab({
  result,
  filters,
  quadrantViewMode,
  aiCapsules,
  locale,
  onQuadrantViewModeChange,
  onToggleQuadrant,
  onSelectArtist,
  onTogglePitchClass,
  onToggleMode,
  onToggleBpmBin,
  onTogglePopularityTier,
  onToggleDecade,
}: ExplorerAcousticLabProps) {
  const t = UI_MESSAGES[locale];
  const {
    filteredProfile,
    bpmDistribution,
    loudnessDistribution,
    quadrantPlot,
    quadrantArtistBubbles,
    quadrantDensity,
    quadrantAnchorMean,
    baseCapsules,
  } = result;
  const isAi = aiCapsules !== null;
  const isNarrowed = result.hasActiveFilters || filters.datasetScope !== 'global';

  const popDist = filteredProfile.popularityDistribution;
  const tonality = filteredProfile.tonality;
  const tempo = filteredProfile.features.tempo;
  const loudness = filteredProfile.features.loudness;

  const isBpmBinActive = (bin: BpmBin) => {
    const targetMin = bin.min === 0 ? null : bin.min;
    const targetMax = bin.max === null ? null : bin.min === 0 ? 79 : bin.max;
    return filters.bpmMin === targetMin && filters.bpmMax === targetMax;
  };

  const isTierActive = (min: number, max: number) =>
    filters.popularityMin === min && filters.popularityMax === max;

  return (
    <div className="space-y-11">
      {/* 01 · Valence vs Energy Interactive Scatter + Quadrant 4x Zoom */}
      <section aria-labelledby="lab-quadrant-heading">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
          <div>
            <p className="font-mono-tabular text-[10px] uppercase tracking-[0.18em] text-[var(--accent-brass)]">
              01 / {t.explorer.labQuadrantEyebrow}
            </p>
            <h2
              id="lab-quadrant-heading"
              className="font-display mt-1 text-2xl font-normal text-[var(--ink-primary)]"
            >
              {t.explorer.labQuadrantTitle}
            </h2>
          </div>
          <p className="font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
            {t.explorer.drillDownHint}
          </p>
        </div>

        <ExplorerQuadrantPanel
          points={quadrantPlot.points}
          totalClassified={quadrantPlot.totalClassified}
          isSampled={quadrantPlot.isSampled}
          artistBubbles={quadrantArtistBubbles}
          viewMode={quadrantViewMode}
          density={quadrantDensity}
          quadrants={filteredProfile.quadrants}
          meanValence={quadrantAnchorMean.valence}
          meanEnergy={quadrantAnchorMean.energy}
          activeQuadrant={filters.quadrant}
          activeArtistFilter={filters.artist}
          capsuleText={isAi ? aiCapsules.quadrant : baseCapsules.quadrant[locale]}
          isAiCapsule={isAi}
          isNarrowed={isNarrowed}
          filteredTotalTracks={filteredProfile.totalTracks}
          locale={locale}
          onViewModeChange={onQuadrantViewModeChange}
          onToggleQuadrant={onToggleQuadrant}
          onFilterByArtist={onSelectArtist}
        />
      </section>

      {/* 02 · Popularity Distribution & Decades (elevated directly beneath Quadrant) */}
      <section
        aria-labelledby="lab-popularity-heading"
        className="border-t border-[var(--border-hairline)] pt-9"
      >
        <div className="mb-4 border-b border-[var(--border-hairline)] pb-3">
          <p className="font-mono-tabular text-[10px] uppercase tracking-[0.18em] text-[var(--accent-brass)]">
            02 / {t.explorer.labPopularityEyebrow}
          </p>
          <h2
            id="lab-popularity-heading"
            className="font-display mt-1 text-2xl font-normal text-[var(--ink-primary)]"
          >
            {t.explorer.labPopularityTitle}
          </h2>
        </div>

        <ExplorerCapsuleNote
          text={
            isAi ? aiCapsules.popularityAndRankings : baseCapsules.popularityAndRankings[locale]
          }
          isAiMode={isAi}
          isFiltered={isNarrowed}
          filteredCount={filteredProfile.totalTracks}
          locale={locale}
          className="mb-6"
        />

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Popularity Histogram + Clickable Tiers */}
          <div>
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-sm font-medium text-[var(--ink-primary)]">
                {t.explorer.popularityHistogramTitle}
              </h3>
              <p className="font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
                {t.explorer.meanLabel}{' '}
                {filteredProfile.features.popularity !== null
                  ? `${Math.round(filteredProfile.features.popularity.mean)}/100`
                  : '—'}
              </p>
            </div>

            <div className="h-48 w-full" role="img" aria-label={t.explorer.popularityHistogramTitle}>
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <BarChart
                  data={popDist.bins as PopularityBin[]}
                  margin={{ top: 8, right: 6, left: -18, bottom: 0 }}
                >
                  <CartesianGrid stroke="#2A2622" strokeDasharray="2 4" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: '#9C9488', fontSize: 10, fontFamily: 'var(--font-mono)' }}
                    axisLine={{ stroke: '#2A2622' }}
                    tickLine={false}
                    interval={1}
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
                      <SimpleCountTooltip locale={locale} unit={t.explorer.tracksCountSuffix} />
                    }
                  />
                  <Bar dataKey="count" radius={[1, 1, 0, 0]} maxBarSize={28}>
                    {popDist.bins.map((bin) => (
                      <Cell
                        key={bin.label}
                        fill={
                          bin.min < 30 ? '#C8A25A' : bin.min >= 70 ? '#E2583E' : '#9C9488'
                        }
                        fillOpacity={bin.min < 30 || bin.min >= 70 ? 0.88 : 0.55}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              {(
                [
                  {
                    label: 'Underground (<30)',
                    min: 0,
                    max: 29,
                    ratio: popDist.undergroundRatio,
                    accent: 'text-[var(--accent-brass)]',
                  },
                  {
                    label: locale === 'es' ? 'Medio (30–69)' : 'Mid (30–69)',
                    min: 30,
                    max: 69,
                    ratio: popDist.midRatio,
                    accent: 'text-[var(--ink-primary)]',
                  },
                  {
                    label: 'Mainstream (70+)',
                    min: 70,
                    max: 100,
                    ratio: popDist.mainstreamRatio,
                    accent: 'text-[var(--accent-vermilion)]',
                  },
                ] as const
              ).map((tier) => {
                const active = isTierActive(tier.min, tier.max);
                return (
                  <button
                    key={tier.label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onTogglePopularityTier(tier.min, tier.max)}
                    className={`cursor-pointer border px-2.5 py-2 text-left transition-colors ${
                      active
                        ? 'border-[var(--accent-vermilion)] bg-[var(--accent-vermilion)]/15'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--ink-secondary)]/60'
                    }`}
                  >
                    <span className="block truncate text-[10px] text-[var(--ink-secondary)]">
                      {tier.label}
                    </span>
                    <span className={`font-mono-tabular mt-0.5 block text-sm ${tier.accent}`}>
                      {formatPercent(tier.ratio, locale)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Decades Bar Chart (clickable drill-down) */}
          <div>
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-sm font-medium text-[var(--ink-primary)]">
                {t.explorer.decadesHistogramTitle}
              </h3>
              <p className="font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
                {filteredProfile.features.releaseYear !== null
                  ? `${t.explorer.medianLabel} ${Math.round(filteredProfile.features.releaseYear.median)}`
                  : '—'}
              </p>
            </div>

            {filteredProfile.decades.length > 0 ? (
              <>
                <div className="h-48 w-full" role="img" aria-label={t.explorer.decadesHistogramTitle}>
                  <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                    <BarChart
                      data={filteredProfile.decades as DecadeStatsBucket[]}
                      margin={{ top: 8, right: 6, left: -18, bottom: 0 }}
                      onClick={(state) => {
                        const idx =
                          typeof state?.activeTooltipIndex === 'number'
                            ? state.activeTooltipIndex
                            : -1;
                        const clicked = idx >= 0 ? filteredProfile.decades[idx] : null;
                        if (clicked) {
                          onToggleDecade(clicked.decade);
                        }
                      }}
                    >
                      <CartesianGrid stroke="#2A2622" strokeDasharray="2 4" vertical={false} />
                      <XAxis
                        dataKey="label"
                        tick={{ fill: '#9C9488', fontSize: 11, fontFamily: 'var(--font-mono)' }}
                        axisLine={{ stroke: '#2A2622' }}
                        tickLine={false}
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
                          <SimpleCountTooltip locale={locale} unit={t.explorer.tracksCountSuffix} />
                        }
                      />
                      <Bar
                        dataKey="count"
                        radius={[1, 1, 0, 0]}
                        maxBarSize={42}
                        className="cursor-pointer"
                      >
                        {filteredProfile.decades.map((bucket) => {
                          const active = filters.decade === bucket.decade;
                          return (
                            <Cell
                              key={bucket.decade}
                              fill={active ? '#E2583E' : '#C8A25A'}
                              fillOpacity={active ? 1 : 0.72}
                            />
                          );
                        })}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {filteredProfile.decades.map((bucket) => {
                    const active = filters.decade === bucket.decade;
                    return (
                      <button
                        key={bucket.decade}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onToggleDecade(bucket.decade)}
                        className={`font-mono-tabular cursor-pointer border px-2 py-0.5 text-[10px] transition-colors ${
                          active
                            ? 'border-[var(--accent-vermilion)] bg-[var(--accent-vermilion)] text-[var(--bg-canvas)]'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {bucket.label} ({formatInteger(bucket.count, locale)})
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <p className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-8 text-center text-xs text-[var(--ink-secondary)]">
                {t.chapter4.noDecadesData}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* 03 · Compact Studio Telemetry: Tempo (BPM) & Loudness (dB) */}
      <section
        aria-labelledby="lab-tempo-heading"
        className="border-t border-[var(--border-hairline)] pt-9"
      >
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
          <div>
            <p className="font-mono-tabular text-[10px] uppercase tracking-[0.18em] text-[var(--accent-brass)]">
              03 / {t.explorer.labTempoEyebrow}
            </p>
            <h2
              id="lab-tempo-heading"
              className="font-display mt-1 text-xl font-normal text-[var(--ink-primary)] sm:text-2xl"
            >
              {t.explorer.labTempoTitle}
            </h2>
          </div>
          <p className="font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
            {formatBpm(tempo?.mean ?? null, locale)} · {formatDb(loudness?.mean ?? null, locale)}
          </p>
        </div>

        <ExplorerCapsuleNote
          text={isAi ? aiCapsules.tempoAndLoudness : baseCapsules.tempoAndLoudness[locale]}
          isAiMode={isAi}
          isFiltered={isNarrowed}
          filteredCount={filteredProfile.totalTracks}
          locale={locale}
          className="mb-5"
        />

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Compact BPM Distribution (click bar to filter) */}
          <div>
            <div className="mb-2 flex items-baseline justify-between gap-2">
              <h3 className="text-xs font-medium uppercase tracking-wider text-[var(--ink-secondary)]">
                {t.explorer.bpmHistogramTitle}
              </h3>
              <span className="font-mono-tabular text-[11px] text-[var(--ink-primary)]">
                {formatBpm(tempo?.mean ?? null, locale)}
              </span>
            </div>

            <div className="h-36 w-full" role="img" aria-label={t.explorer.bpmHistogramTitle}>
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <BarChart
                  data={bpmDistribution}
                  margin={{ top: 4, right: 4, left: -24, bottom: 0 }}
                  onClick={(state) => {
                    const idx =
                      typeof state?.activeTooltipIndex === 'number'
                        ? state.activeTooltipIndex
                        : -1;
                    const clicked = idx >= 0 ? bpmDistribution[idx] : null;
                    if (clicked) {
                      onToggleBpmBin(clicked);
                    }
                  }}
                >
                  <CartesianGrid stroke="#2A2622" strokeDasharray="2 4" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: '#9C9488', fontSize: 10, fontFamily: 'var(--font-mono)' }}
                    axisLine={{ stroke: '#2A2622' }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#9C9488', fontSize: 10, fontFamily: 'var(--font-mono)' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(242, 237, 228, 0.04)' }}
                    content={
                      <SimpleCountTooltip
                        locale={locale}
                        unit={t.explorer.tracksCountSuffix}
                        suffix=" BPM"
                      />
                    }
                  />
                  <Bar
                    dataKey="count"
                    radius={[1, 1, 0, 0]}
                    maxBarSize={36}
                    className="cursor-pointer"
                  >
                    {bpmDistribution.map((bin) => {
                      const active = isBpmBinActive(bin);
                      return (
                        <Cell
                          key={bin.label}
                          fill={active ? '#E2583E' : '#C8A25A'}
                          fillOpacity={active ? 1 : 0.7}
                        />
                      );
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Compact Loudness dB Distribution */}
          <div>
            <div className="mb-2 flex items-baseline justify-between gap-2">
              <h3 className="text-xs font-medium uppercase tracking-wider text-[var(--ink-secondary)]">
                {t.explorer.loudnessHistogramTitle}
              </h3>
              <span className="font-mono-tabular text-[11px] text-[var(--ink-primary)]">
                {formatDb(loudness?.mean ?? null, locale)}
              </span>
            </div>

            <div className="h-36 w-full" role="img" aria-label={t.explorer.loudnessHistogramTitle}>
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <BarChart
                  data={loudnessDistribution as LoudnessBin[]}
                  margin={{ top: 4, right: 4, left: -24, bottom: 0 }}
                >
                  <CartesianGrid stroke="#2A2622" strokeDasharray="2 4" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: '#9C9488', fontSize: 10, fontFamily: 'var(--font-mono)' }}
                    axisLine={{ stroke: '#2A2622' }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#9C9488', fontSize: 10, fontFamily: 'var(--font-mono)' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(242, 237, 228, 0.04)' }}
                    content={
                      <SimpleCountTooltip
                        locale={locale}
                        unit={t.explorer.tracksCountSuffix}
                        suffix=" dB"
                      />
                    }
                  />
                  <Bar dataKey="count" radius={[1, 1, 0, 0]} maxBarSize={36}>
                    {loudnessDistribution.map((bin, idx) => (
                      <Cell
                        key={bin.label}
                        fill={idx >= 4 ? '#E2583E' : '#C8A25A'}
                        fillOpacity={idx >= 4 ? 0.85 : 0.62}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* 04 · Compact Tonality & Scale (Major / Minor) */}
      <section
        aria-labelledby="lab-tonality-heading"
        className="border-t border-[var(--border-hairline)] pt-9"
      >
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
          <div>
            <p className="font-mono-tabular text-[10px] uppercase tracking-[0.18em] text-[var(--accent-brass)]">
              04 / {t.explorer.labTonalityEyebrow}
            </p>
            <h2
              id="lab-tonality-heading"
              className="font-display mt-1 text-xl font-normal text-[var(--ink-primary)] sm:text-2xl"
            >
              {t.explorer.labTonalityTitle}
            </h2>
          </div>

          {/* Compact inline mode toggle & dominant key */}
          <div className="font-mono-tabular flex flex-wrap items-center gap-2 text-[11px]">
            {tonality.dominantKeyMode ? (
              <span className="text-[var(--ink-secondary)]">
                {tonality.dominantKeyMode.label[locale]}
              </span>
            ) : null}
            <button
              type="button"
              aria-pressed={filters.mode === 1}
              onClick={() => onToggleMode(1)}
              className={`cursor-pointer border px-2 py-0.5 text-[11px] transition-colors ${
                filters.mode === 1
                  ? 'border-[var(--accent-brass)] bg-[var(--accent-brass)]/18 text-[var(--ink-primary)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--accent-brass)] hover:border-[var(--accent-brass)]/60'
              }`}
            >
              {t.explorer.modeMajor} {formatPercent(tonality.mode.majorRatio, locale)}
            </button>
            <button
              type="button"
              aria-pressed={filters.mode === 0}
              onClick={() => onToggleMode(0)}
              className={`cursor-pointer border px-2 py-0.5 text-[11px] transition-colors ${
                filters.mode === 0
                  ? 'border-[var(--accent-vermilion)] bg-[var(--accent-vermilion)]/18 text-[var(--ink-primary)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--accent-vermilion)] hover:border-[var(--accent-vermilion)]/60'
              }`}
            >
              {t.explorer.modeMinor} {formatPercent(tonality.mode.minorRatio, locale)}
            </button>
          </div>
        </div>

        <ExplorerCapsuleNote
          text={isAi ? aiCapsules.tonality : baseCapsules.tonality[locale]}
          isAiMode={isAi}
          isFiltered={isNarrowed}
          filteredCount={filteredProfile.totalTracks}
          locale={locale}
          className="mb-5"
        />

        <div className="h-36 w-full" role="img" aria-label={t.explorer.labTonalityTitle}>
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart
              data={tonality.keys}
              margin={{ top: 4, right: 4, left: -24, bottom: 0 }}
              onClick={(state) => {
                const idx =
                  typeof state?.activeTooltipIndex === 'number' ? state.activeTooltipIndex : -1;
                const clicked = idx >= 0 ? tonality.keys[idx] : null;
                if (clicked) {
                  onTogglePitchClass(clicked.pitchClass);
                }
              }}
            >
              <CartesianGrid stroke="#2A2622" strokeDasharray="2 4" vertical={false} />
              <XAxis
                dataKey="noteName"
                tick={{ fill: '#9C9488', fontSize: 10, fontFamily: 'var(--font-mono)' }}
                axisLine={{ stroke: '#2A2622' }}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: '#9C9488', fontSize: 10, fontFamily: 'var(--font-mono)' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: 'rgba(242, 237, 228, 0.04)' }}
                content={<TonalityTooltip locale={locale} />}
              />
              <Bar dataKey="majorCount" stackId="key" className="cursor-pointer" maxBarSize={28}>
                {tonality.keys.map((entry) => {
                  const dimmed =
                    filters.pitchClass !== null && filters.pitchClass !== entry.pitchClass;
                  return (
                    <Cell
                      key={`maj-${entry.pitchClass}`}
                      fill="#C8A25A"
                      fillOpacity={dimmed ? 0.25 : 0.85}
                    />
                  );
                })}
              </Bar>
              <Bar
                dataKey="minorCount"
                stackId="key"
                radius={[1, 1, 0, 0]}
                className="cursor-pointer"
                maxBarSize={28}
              >
                {tonality.keys.map((entry) => {
                  const dimmed =
                    filters.pitchClass !== null && filters.pitchClass !== entry.pitchClass;
                  return (
                    <Cell
                      key={`min-${entry.pitchClass}`}
                      fill="#E2583E"
                      fillOpacity={dimmed ? 0.25 : 0.9}
                    />
                  );
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
