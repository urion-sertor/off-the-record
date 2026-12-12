import { useRef, useState, type PointerEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import {
  QUADRANT_LABELS,
  type QuadrantSummary,
  type QuadrantTrackPoint,
  type ValenceEnergyQuadrant,
} from '../../core/stats';
import type { Locale } from '../../core/stories';
import {
  formatArtistsList,
  formatBpm,
  formatInteger,
  formatPercent,
} from '../i18n/formatters';
import { UI_MESSAGES } from '../i18n/messages';

interface ValenceEnergyQuadrantProps {
  points: readonly QuadrantTrackPoint[];
  totalClassified: number;
  isSampled: boolean;
  quadrants: QuadrantSummary;
  meanValence: number | null;
  meanEnergy: number | null;
  contextMeanValence?: number | null;
  contextMeanEnergy?: number | null;
  focusQuadrant?: ValenceEnergyQuadrant | null;
  quadrantTag?: string | null;
  animateBurst?: boolean;
  locale: Locale;
}

const VIEW_W = 520;
const VIEW_H = 350;
const PAD_LEFT = 46;
const PAD_RIGHT = 18;
const PAD_TOP = 20;
const PAD_BOTTOM = 40;
const PLOT_W = VIEW_W - PAD_LEFT - PAD_RIGHT;
const PLOT_H = VIEW_H - PAD_TOP - PAD_BOTTOM;

// Generous hit radius in SVG coordinate space so tapping dots on 360px touchscreens is effortless
const HIT_RADIUS_MOUSE = 20;
const HIT_RADIUS_TOUCH = 34;

function toSvgX(valence: number): number {
  return PAD_LEFT + Math.max(0, Math.min(1, valence)) * PLOT_W;
}

function toSvgY(energy: number): number {
  return PAD_TOP + (1 - Math.max(0, Math.min(1, energy))) * PLOT_H;
}

const QUADRANT_POSITIONS: ReadonlyArray<{
  key: ValenceEnergyQuadrant;
  x: number;
  y: number;
  anchor: 'start' | 'end';
}> = [
  { key: 'tension', x: PAD_LEFT + 10, y: PAD_TOP + 18, anchor: 'start' },
  { key: 'euphoria', x: VIEW_W - PAD_RIGHT - 10, y: PAD_TOP + 18, anchor: 'end' },
  { key: 'melancholy', x: PAD_LEFT + 10, y: VIEW_H - PAD_BOTTOM - 10, anchor: 'start' },
  { key: 'calm', x: VIEW_W - PAD_RIGHT - 10, y: VIEW_H - PAD_BOTTOM - 10, anchor: 'end' },
];

const QUADRANT_RECTS: Record<
  ValenceEnergyQuadrant,
  { x: number; y: number; width: number; height: number }
> = {
  tension: { x: PAD_LEFT, y: PAD_TOP, width: PLOT_W / 2, height: PLOT_H / 2 },
  euphoria: { x: PAD_LEFT + PLOT_W / 2, y: PAD_TOP, width: PLOT_W / 2, height: PLOT_H / 2 },
  melancholy: { x: PAD_LEFT, y: PAD_TOP + PLOT_H / 2, width: PLOT_W / 2, height: PLOT_H / 2 },
  calm: {
    x: PAD_LEFT + PLOT_W / 2,
    y: PAD_TOP + PLOT_H / 2,
    width: PLOT_W / 2,
    height: PLOT_H / 2,
  },
};

export function ValenceEnergyQuadrant({
  points,
  totalClassified,
  isSampled,
  quadrants,
  meanValence,
  meanEnergy,
  contextMeanValence = null,
  contextMeanEnergy = null,
  focusQuadrant = null,
  quadrantTag = null,
  animateBurst = false,
  locale,
}: ValenceEnergyQuadrantProps) {
  const t = UI_MESSAGES[locale];
  const prefersReducedMotion = useReducedMotion();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [hoveredPoint, setHoveredPoint] = useState<QuadrantTrackPoint | null>(null);
  const [lockedPoint, setLockedPoint] = useState<QuadrantTrackPoint | null>(null);

  const activePoint = lockedPoint ?? hoveredPoint;
  const highlightedQuadrant = focusQuadrant ?? quadrants.dominantQuadrant;
  const midX = toSvgX(0.5);
  const midY = toSvgY(0.5);

  function findNearestPoint(
    clientX: number,
    clientY: number,
    maxRadius: number,
  ): QuadrantTrackPoint | null {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;

    const svgX = ((clientX - rect.left) / rect.width) * VIEW_W;
    const svgY = ((clientY - rect.top) / rect.height) * VIEW_H;

    let closest: QuadrantTrackPoint | null = null;
    let bestDistSq = maxRadius * maxRadius;

    for (const point of points) {
      const dx = toSvgX(point.valence) - svgX;
      const dy = toSvgY(point.energy) - svgY;
      const distSq = dx * dx + dy * dy;
      if (distSq < bestDistSq) {
        bestDistSq = distSq;
        closest = point;
      }
    }

    return closest;
  }

  function handlePointerMove(event: PointerEvent<SVGSVGElement>) {
    if (event.pointerType === 'touch') return;
    const nearest = findNearestPoint(event.clientX, event.clientY, HIT_RADIUS_MOUSE);
    setHoveredPoint(nearest);
  }

  function handlePointerLeave() {
    setHoveredPoint(null);
  }

  function handlePointerDown(event: PointerEvent<SVGSVGElement>) {
    const radius = event.pointerType === 'touch' ? HIT_RADIUS_TOUCH : HIT_RADIUS_MOUSE;
    const nearest = findNearestPoint(event.clientX, event.clientY, radius);

    if (!nearest) {
      setLockedPoint(null);
      return;
    }

    setLockedPoint((current) =>
      current?.trackUri === nearest.trackUri ? null : nearest,
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-medium text-[var(--ink-primary)] sm:text-base">
            {t.chapter2.quadrantTitle}
          </h3>
          <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
            {t.chapter2.quadrantSubtitle}
          </p>
        </div>

        <div className="font-mono-tabular flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[var(--ink-secondary)]">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="inline-block h-2 w-2 rounded-full bg-[var(--accent-vermilion)]"
              aria-hidden="true"
            />
            {t.chapter2.quadrantLegendSpotlight}
          </span>
          {meanValence !== null && meanEnergy !== null ? (
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-2 w-2 rounded-full bg-[var(--accent-brass)]"
                aria-hidden="true"
              />
              {t.chapter2.quadrantLegendMean}
            </span>
          ) : null}
          {contextMeanValence !== null && contextMeanEnergy !== null ? (
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-2 w-2 rounded-full border border-[var(--ink-primary)]"
                aria-hidden="true"
              />
              {t.chapter2.quadrantLegendGlobalMean}
            </span>
          ) : null}
        </div>
      </div>

      {focusQuadrant && quadrantTag ? (
        <motion.div
          initial={{ opacity: 0, x: -8 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
          className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-l-2 border-[var(--accent-vermilion)] bg-[var(--bg-surface)]/80 px-3.5 py-2 text-xs"
        >
          <span className="font-mono-tabular shrink-0 text-[11px] uppercase tracking-[0.12em] text-[var(--accent-vermilion)]">
            {QUADRANT_LABELS[focusQuadrant][locale].toUpperCase()} ·{' '}
            {formatPercent(quadrants.ratios[focusQuadrant], locale)}
          </span>
          <span className="text-[var(--ink-primary)]/92">{quadrantTag}</span>
        </motion.div>
      ) : null}

      <div className="mt-4 border-y border-[var(--border-hairline)] py-3">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="block aspect-[52/35] w-full cursor-crosshair select-none touch-manipulation"
          role="img"
          aria-label={t.chapter2.quadrantTitle}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onPointerDown={handlePointerDown}
        >
          {/* Plot background */}
          <rect
            x={PAD_LEFT}
            y={PAD_TOP}
            width={PLOT_W}
            height={PLOT_H}
            fill="#161412"
            stroke="#2A2622"
            strokeWidth={1}
          />

          {/* AI-focused quadrant spotlight zone */}
          {focusQuadrant ? (
            <motion.rect
              x={QUADRANT_RECTS[focusQuadrant].x + 1}
              y={QUADRANT_RECTS[focusQuadrant].y + 1}
              width={QUADRANT_RECTS[focusQuadrant].width - 2}
              height={QUADRANT_RECTS[focusQuadrant].height - 2}
              fill="#E2583E"
              stroke="#E2583E"
              strokeWidth={1}
              strokeDasharray="4 4"
              strokeOpacity={0.45}
              initial={{ fillOpacity: 0 }}
              whileInView={{ fillOpacity: 0.08 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55 }}
              pointerEvents="none"
            />
          ) : null}

          {/* Quarter grid lines */}
          {[0.25, 0.75].map((tick) => (
            <g key={tick}>
              <line
                x1={toSvgX(tick)}
                y1={PAD_TOP}
                x2={toSvgX(tick)}
                y2={VIEW_H - PAD_BOTTOM}
                stroke="#2A2622"
                strokeOpacity={0.55}
                strokeDasharray="2 4"
              />
              <line
                x1={PAD_LEFT}
                y1={toSvgY(tick)}
                x2={VIEW_W - PAD_RIGHT}
                y2={toSvgY(tick)}
                stroke="#2A2622"
                strokeOpacity={0.55}
                strokeDasharray="2 4"
              />
            </g>
          ))}

          {/* Midline crosshairs (0.5 / 0.5) */}
          <line
            x1={midX}
            y1={PAD_TOP}
            x2={midX}
            y2={VIEW_H - PAD_BOTTOM}
            stroke="#666057"
            strokeDasharray="3 4"
            strokeWidth={1}
          />
          <line
            x1={PAD_LEFT}
            y1={midY}
            x2={VIEW_W - PAD_RIGHT}
            y2={midY}
            stroke="#666057"
            strokeDasharray="3 4"
            strokeWidth={1}
          />

          {/* Quadrant corner labels */}
          {QUADRANT_POSITIONS.map(({ key, x, y, anchor }) => {
            const isDominant = highlightedQuadrant === key;
            const share = formatPercent(quadrants.ratios[key], locale);
            return (
              <text
                key={key}
                x={x}
                y={y}
                textAnchor={anchor}
                fill={isDominant ? '#E2583E' : '#9C9488'}
                fontSize={11}
                fontFamily="var(--font-mono)"
                letterSpacing="0.08em"
                pointerEvents="none"
              >
                {QUADRANT_LABELS[key][locale].toUpperCase()} · {share}
              </text>
            );
          })}

          {/* Subtle targeting guide lines to the active track */}
          {activePoint ? (
            <g pointerEvents="none">
              <line
                x1={toSvgX(activePoint.valence)}
                y1={PAD_TOP}
                x2={toSvgX(activePoint.valence)}
                y2={VIEW_H - PAD_BOTTOM}
                stroke="#F2EDE4"
                strokeOpacity={0.22}
                strokeDasharray="2 3"
              />
              <line
                x1={PAD_LEFT}
                y1={toSvgY(activePoint.energy)}
                x2={VIEW_W - PAD_RIGHT}
                y2={toSvgY(activePoint.energy)}
                stroke="#F2EDE4"
                strokeOpacity={0.22}
                strokeDasharray="2 3"
              />
            </g>
          ) : null}

          {/* Track scatter dots (radial burst from center on Scene 02 entry) */}
          {points.map((point, index) => {
            const cx = toSvgX(point.valence);
            const cy = toSvgY(point.energy);
            const isSelected = activePoint?.trackUri === point.trackUri;
            const shouldBurst = animateBurst && !prefersReducedMotion;
            const staggerDelay = 0.16 + (index % 28) * 0.012;

            return (
              <motion.circle
                key={point.trackUri}
                cx={cx}
                cy={cy}
                r={isSelected ? 6.5 : 4.2}
                fill={isSelected ? '#F2EDE4' : '#E2583E'}
                fillOpacity={isSelected ? 1 : 0.68}
                stroke={isSelected ? '#E2583E' : '#0D0C0B'}
                strokeWidth={isSelected ? 2 : 0.6}
                initial={
                  shouldBurst
                    ? { x: midX - cx, y: midY - cy, opacity: 0 }
                    : false
                }
                animate={shouldBurst ? { x: 0, y: 0, opacity: 1 } : undefined}
                transition={
                  shouldBurst
                    ? {
                        duration: 0.72,
                        delay: staggerDelay,
                        ease: [0.16, 1, 0.3, 1],
                      }
                    : undefined
                }
                tabIndex={0}
                role="button"
                aria-label={`${point.trackName} — ${formatArtistsList(point.artists, locale)}`}
                onFocus={() => setHoveredPoint(point)}
                onBlur={() => setHoveredPoint(null)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    setLockedPoint((current) =>
                      current?.trackUri === point.trackUri ? null : point,
                    );
                  }
                }}
              />
            );
          })}

          {/* Context global mean reference ring */}
          {contextMeanValence !== null && contextMeanEnergy !== null ? (
            <circle
              cx={toSvgX(contextMeanValence)}
              cy={toSvgY(contextMeanEnergy)}
              r={7}
              fill="none"
              stroke="#F2EDE4"
              strokeWidth={1.25}
              strokeDasharray="2 2"
              pointerEvents="none"
            />
          ) : null}

          {/* Spotlight mean centroid crosshair (+ subtle pulse ring in AI Mode) */}
          {meanValence !== null && meanEnergy !== null ? (
            <g pointerEvents="none">
              {focusQuadrant && !prefersReducedMotion ? (
                <motion.circle
                  cx={toSvgX(meanValence)}
                  cy={toSvgY(meanEnergy)}
                  r={10}
                  fill="none"
                  stroke="#C8A25A"
                  strokeWidth={1.25}
                  animate={{ r: [9, 20, 9], opacity: [0.65, 0, 0.65] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
                />
              ) : null}
              <line
                x1={toSvgX(meanValence) - 10}
                y1={toSvgY(meanEnergy)}
                x2={toSvgX(meanValence) + 10}
                y2={toSvgY(meanEnergy)}
                stroke="#C8A25A"
                strokeWidth={1.5}
              />
              <line
                x1={toSvgX(meanValence)}
                y1={toSvgY(meanEnergy) - 10}
                x2={toSvgX(meanValence)}
                y2={toSvgY(meanEnergy) + 10}
                stroke="#C8A25A"
                strokeWidth={1.5}
              />
              <circle
                cx={toSvgX(meanValence)}
                cy={toSvgY(meanEnergy)}
                r={4.5}
                fill="#C8A25A"
                stroke="#0D0C0B"
                strokeWidth={1.25}
              />
            </g>
          ) : null}

          {/* X Axis Ticks */}
          {[0, 0.5, 1].map((tick) => (
            <text
              key={`x-${tick}`}
              x={toSvgX(tick)}
              y={VIEW_H - PAD_BOTTOM + 15}
              textAnchor={tick === 0 ? 'start' : tick === 1 ? 'end' : 'middle'}
              fill="#9C9488"
              fontSize={11}
              fontFamily="var(--font-mono)"
              pointerEvents="none"
            >
              {tick.toFixed(1)}
            </text>
          ))}
          <text
            x={PAD_LEFT + PLOT_W / 2}
            y={VIEW_H - 7}
            textAnchor="middle"
            fill="#9C9488"
            fontSize={11}
            fontFamily="var(--font-mono)"
            pointerEvents="none"
          >
            {t.chapter2.quadrantXAxis}
          </text>

          {/* Y Axis Ticks */}
          {[0, 0.5, 1].map((tick) => (
            <text
              key={`y-${tick}`}
              x={PAD_LEFT - 8}
              y={toSvgY(tick) + 4}
              textAnchor="end"
              fill="#9C9488"
              fontSize={11}
              fontFamily="var(--font-mono)"
              pointerEvents="none"
            >
              {tick.toFixed(1)}
            </text>
          ))}
          <text
            x={13}
            y={PAD_TOP + PLOT_H / 2}
            textAnchor="middle"
            fill="#9C9488"
            fontSize={11}
            fontFamily="var(--font-mono)"
            transform={`rotate(-90 13 ${PAD_TOP + PLOT_H / 2})`}
            pointerEvents="none"
          >
            {t.chapter2.quadrantYAxis}
          </text>
        </svg>

        {/* Non-clipping interactive track inspector bar */}
        <div
          aria-live="polite"
          className="mt-3 flex min-h-[3rem] flex-wrap items-center justify-between gap-2 bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs"
        >
          {activePoint ? (
            <>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-[var(--ink-primary)]">
                  {activePoint.trackName}
                </p>
                <p className="truncate text-[var(--ink-secondary)]">
                  {formatArtistsList(activePoint.artists, locale)}
                </p>
              </div>
              <div className="font-mono-tabular flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-[var(--ink-secondary)]">
                <span>
                  Valence{' '}
                  <strong className="font-normal text-[var(--ink-primary)]">
                    {formatPercent(activePoint.valence, locale)}
                  </strong>
                </span>
                <span>
                  Energy{' '}
                  <strong className="font-normal text-[var(--ink-primary)]">
                    {formatPercent(activePoint.energy, locale)}
                  </strong>
                </span>
                {activePoint.tempo !== null ? (
                  <span>{formatBpm(activePoint.tempo, locale)}</span>
                ) : null}
                <span className="text-[var(--accent-vermilion)]">
                  {QUADRANT_LABELS[activePoint.quadrant][locale]}
                </span>
                {lockedPoint ? (
                  <button
                    type="button"
                    aria-label={t.chapter2.quadrantClearSelection}
                    onClick={() => setLockedPoint(null)}
                    className="ml-1 inline-flex cursor-pointer items-center p-0.5 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            </>
          ) : (
            <p className="text-[var(--ink-secondary)]">{t.chapter2.quadrantInspectPrompt}</p>
          )}
        </div>
      </div>

      {/* Crisp HTML Quadrant Breakdown Strip */}
      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {quadrants.breakdown.map((item) => {
          const isDominant = quadrants.dominantQuadrant === item.quadrant;
          return (
            <div
              key={item.quadrant}
              className={`border-l-2 pl-3 ${
                isDominant ? 'border-[var(--accent-vermilion)]' : 'border-[var(--border-hairline)]'
              }`}
            >
              <dt className="text-xs text-[var(--ink-secondary)]">{item.label[locale]}</dt>
              <dd
                className={`font-mono-tabular mt-0.5 text-sm ${
                  isDominant ? 'text-[var(--accent-vermilion)]' : 'text-[var(--ink-primary)]'
                }`}
              >
                {formatPercent(item.ratio, locale)}{' '}
                <span className="text-[11px] text-[var(--ink-secondary)]">
                  ({formatInteger(item.count, locale)})
                </span>
              </dd>
            </div>
          );
        })}
      </dl>

      {isSampled ? (
        <p className="mt-2.5 text-xs text-[var(--ink-secondary)]">
          {t.chapter2.quadrantSampledNote(
            formatInteger(points.length, locale),
            formatInteger(totalClassified, locale),
          )}
        </p>
      ) : null}
    </div>
  );
}
