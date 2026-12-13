import { useRef, useState, type PointerEvent } from 'react';
import { X, ZoomIn, ZoomOut } from 'lucide-react';
import type { QuadrantDensityGrid } from '../../core/explorer';
import {
  classifyValenceEnergyQuadrant,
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
import { ExplorerCapsuleNote } from './ExplorerCapsuleNote';

interface ExplorerQuadrantPanelProps {
  points: readonly QuadrantTrackPoint[];
  totalClassified: number;
  isSampled: boolean;
  density: QuadrantDensityGrid;
  quadrants: QuadrantSummary;
  meanValence: number | null;
  meanEnergy: number | null;
  activeQuadrant: ValenceEnergyQuadrant | null;
  capsuleText: string;
  isAiCapsule: boolean;
  isNarrowed: boolean;
  filteredTotalTracks: number;
  locale: Locale;
  onToggleQuadrant: (quadrant: ValenceEnergyQuadrant) => void;
}

const VIEW_W = 520;
const VIEW_H = 380;
const PAD_LEFT = 48;
const PAD_RIGHT = 18;
const PAD_TOP = 18;
const PAD_BOTTOM = 42;
const PLOT_W = VIEW_W - PAD_LEFT - PAD_RIGHT;
const PLOT_H = VIEW_H - PAD_TOP - PAD_BOTTOM;

const HIT_RADIUS_MOUSE = 20;
const HIT_RADIUS_TOUCH = 34;

// Exact 2x2 spatial mapping matching the Cartesian plane (top-left, top-right, bottom-left, bottom-right)
const SPATIAL_QUADRANT_ORDER: readonly ValenceEnergyQuadrant[] = [
  'tension',
  'euphoria',
  'melancholy',
  'calm',
];

export function ExplorerQuadrantPanel({
  points,
  totalClassified,
  isSampled,
  density,
  quadrants,
  meanValence,
  meanEnergy,
  activeQuadrant,
  capsuleText,
  isAiCapsule,
  isNarrowed,
  filteredTotalTracks,
  locale,
  onToggleQuadrant,
}: ExplorerQuadrantPanelProps) {
  const t = UI_MESSAGES[locale];
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [hoveredPoint, setHoveredPoint] = useState<QuadrantTrackPoint | null>(null);
  const [lockedPoint, setLockedPoint] = useState<QuadrantTrackPoint | null>(null);

  const isZoomed = activeQuadrant !== null;
  const { xMin, xMax, yMin, yMax } = density;
  const spanX = Math.max(1e-6, xMax - xMin);
  const spanY = Math.max(1e-6, yMax - yMin);

  function toSvgX(valence: number): number {
    const norm = Math.max(0, Math.min(1, (valence - xMin) / spanX));
    return PAD_LEFT + norm * PLOT_W;
  }

  function toSvgY(energy: number): number {
    const norm = Math.max(0, Math.min(1, (energy - yMin) / spanY));
    return PAD_TOP + (1 - norm) * PLOT_H;
  }

  // Keep locked point valid only while it exists in current points
  const validLockedPoint =
    lockedPoint && points.some((p) => p.trackUri === lockedPoint.trackUri)
      ? lockedPoint
      : null;
  const activePoint = validLockedPoint ?? hoveredPoint;

  const showDensityBackdrop = isSampled || density.totalInBounds > 80;
  const xTicks = [xMin, (xMin + xMax) / 2, xMax];
  const yTicks = [yMin, (yMin + yMax) / 2, yMax];
  const baseDotRadius = points.length > 180 ? 3.0 : 3.7;

  const anchorQuadrant =
    meanValence !== null && meanEnergy !== null
      ? classifyValenceEnergyQuadrant(meanValence, meanEnergy)
      : null;

  // When zoomed into a quadrant, display the mean crosshair ONLY inside the single quadrant where it truly belongs
  const meanInBounds =
    meanValence !== null &&
    meanEnergy !== null &&
    (isZoomed ? anchorQuadrant === activeQuadrant : true);

  const orderedQuadrantItems = SPATIAL_QUADRANT_ORDER.map(
    (key) => quadrants.breakdown.find((item) => item.quadrant === key)!,
  ).filter(Boolean);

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
    setHoveredPoint(findNearestPoint(event.clientX, event.clientY, HIT_RADIUS_MOUSE));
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
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
      {/* Left Column: Compact Interactive Quadrant SVG with Density Backdrop & 4x Zoom */}
      <div className="min-w-0 lg:col-span-7">
        {/* Compact Status / Zoom Controls Header */}
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="font-mono-tabular flex flex-wrap items-center gap-x-3 gap-y-1 text-[var(--ink-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-2 w-2 rounded-full bg-[var(--accent-vermilion)]"
                aria-hidden="true"
              />
              {locale === 'es' ? 'Pistas' : 'Tracks'}
            </span>
            {showDensityBackdrop ? (
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="inline-block h-2 w-2 bg-[var(--accent-vermilion)]/35"
                  aria-hidden="true"
                />
                {locale === 'es' ? 'Densidad 100 %' : '100% density'}
              </span>
            ) : null}
            {meanInBounds ? (
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="inline-block h-2 w-2 rounded-full bg-[var(--accent-brass)]"
                  aria-hidden="true"
                />
                {t.chapter2.quadrantLegendMean}
              </span>
            ) : null}
          </div>

          {isZoomed ? (
            <button
              type="button"
              onClick={() => onToggleQuadrant(activeQuadrant)}
              className="font-mono-tabular inline-flex cursor-pointer items-center gap-1.5 border border-[var(--accent-vermilion)]/70 bg-[var(--bg-surface)] px-2.5 py-1 text-[10px] uppercase tracking-wider text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-elevated)]"
            >
              <ZoomOut className="h-3 w-3 text-[var(--accent-vermilion)]" strokeWidth={1.5} />
              <span>
                {locale === 'es'
                  ? `Salir del zoom (${QUADRANT_LABELS[activeQuadrant].es})`
                  : `Exit zoom (${QUADRANT_LABELS[activeQuadrant].en})`}
              </span>
            </button>
          ) : null}
        </div>

        <div className="border-y border-[var(--border-hairline)] py-2.5">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            className="block max-h-[420px] w-full cursor-crosshair select-none touch-manipulation"
            role="img"
            aria-label={t.explorer.labQuadrantTitle}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            onPointerDown={handlePointerDown}
          >
            {/* Plot surface */}
            <rect
              x={PAD_LEFT}
              y={PAD_TOP}
              width={PLOT_W}
              height={PLOT_H}
              fill="#161412"
              stroke={isZoomed ? '#E2583E' : '#2A2622'}
              strokeOpacity={isZoomed ? 0.55 : 1}
              strokeWidth={1}
            />

            {/* 10x10 Background Density Grid (real 100% track mass) */}
            {showDensityBackdrop
              ? density.cells.map((cell) => {
                  const rx = toSvgX(cell.x0);
                  const rx2 = toSvgX(cell.x1);
                  const ry = toSvgY(cell.y1);
                  const ry2 = toSvgY(cell.y0);
                  return (
                    <rect
                      key={`${cell.col}-${cell.row}`}
                      x={rx}
                      y={ry}
                      width={Math.max(0.5, rx2 - rx)}
                      height={Math.max(0.5, ry2 - ry)}
                      fill="#E2583E"
                      fillOpacity={0.045 + cell.intensity * 0.28}
                      pointerEvents="none"
                    />
                  );
                })
              : null}

            {/* Quarter / Sub-grid guidelines */}
            {[0.25, 0.75].map((frac) => (
              <g key={frac} pointerEvents="none">
                <line
                  x1={PAD_LEFT + frac * PLOT_W}
                  y1={PAD_TOP}
                  x2={PAD_LEFT + frac * PLOT_W}
                  y2={VIEW_H - PAD_BOTTOM}
                  stroke="#2A2622"
                  strokeOpacity={0.6}
                  strokeDasharray="2 4"
                />
                <line
                  x1={PAD_LEFT}
                  y1={PAD_TOP + frac * PLOT_H}
                  x2={VIEW_W - PAD_RIGHT}
                  y2={PAD_TOP + frac * PLOT_H}
                  stroke="#2A2622"
                  strokeOpacity={0.6}
                  strokeDasharray="2 4"
                />
              </g>
            ))}

            {/* Center crosshairs */}
            <line
              x1={PAD_LEFT + PLOT_W / 2}
              y1={PAD_TOP}
              x2={PAD_LEFT + PLOT_W / 2}
              y2={VIEW_H - PAD_BOTTOM}
              stroke="#666057"
              strokeOpacity={isZoomed ? 0.4 : 0.85}
              strokeDasharray="3 4"
              strokeWidth={1}
              pointerEvents="none"
            />
            <line
              x1={PAD_LEFT}
              y1={PAD_TOP + PLOT_H / 2}
              x2={VIEW_W - PAD_RIGHT}
              y2={PAD_TOP + PLOT_H / 2}
              stroke="#666057"
              strokeOpacity={isZoomed ? 0.4 : 0.85}
              strokeDasharray="3 4"
              strokeWidth={1}
              pointerEvents="none"
            />

            {/* Corner labels: 4 quadrants in full view OR single active zoomed banner */}
            {isZoomed ? (
              <text
                x={PAD_LEFT + 10}
                y={PAD_TOP + 18}
                textAnchor="start"
                fill="#E2583E"
                fontSize={11}
                fontFamily="var(--font-mono)"
                letterSpacing="0.08em"
                pointerEvents="none"
              >
                ZOOM ×4 · {QUADRANT_LABELS[activeQuadrant][locale].toUpperCase()} ·{' '}
                {formatInteger(points.length, locale)}
              </text>
            ) : (
              (
                [
                  { key: 'tension', x: PAD_LEFT + 10, y: PAD_TOP + 17, anchor: 'start' },
                  { key: 'euphoria', x: VIEW_W - PAD_RIGHT - 10, y: PAD_TOP + 17, anchor: 'end' },
                  { key: 'melancholy', x: PAD_LEFT + 10, y: VIEW_H - PAD_BOTTOM - 9, anchor: 'start' },
                  {
                    key: 'calm',
                    x: VIEW_W - PAD_RIGHT - 10,
                    y: VIEW_H - PAD_BOTTOM - 9,
                    anchor: 'end',
                  },
                ] as const
              ).map(({ key, x, y, anchor }) => {
                const isDom = quadrants.dominantQuadrant === key;
                return (
                  <text
                    key={key}
                    x={x}
                    y={y}
                    textAnchor={anchor}
                    fill={isDom ? '#E2583E' : '#9C9488'}
                    fontSize={10.5}
                    fontFamily="var(--font-mono)"
                    letterSpacing="0.07em"
                    pointerEvents="none"
                  >
                    {QUADRANT_LABELS[key][locale].toUpperCase()} ·{' '}
                    {formatPercent(quadrants.ratios[key], locale)}
                  </text>
                );
              })
            )}

            {/* Targeting guide lines to active track */}
            {activePoint ? (
              <g pointerEvents="none">
                <line
                  x1={toSvgX(activePoint.valence)}
                  y1={PAD_TOP}
                  x2={toSvgX(activePoint.valence)}
                  y2={VIEW_H - PAD_BOTTOM}
                  stroke="#F2EDE4"
                  strokeOpacity={0.28}
                  strokeDasharray="2 3"
                />
                <line
                  x1={PAD_LEFT}
                  y1={toSvgY(activePoint.energy)}
                  x2={VIEW_W - PAD_RIGHT}
                  y2={toSvgY(activePoint.energy)}
                  stroke="#F2EDE4"
                  strokeOpacity={0.28}
                  strokeDasharray="2 3"
                />
              </g>
            ) : null}

            {/* Clean capped or zoomed track dots */}
            {points.map((point) => {
              const isSelected = activePoint?.trackUri === point.trackUri;
              return (
                <circle
                  key={point.trackUri}
                  cx={toSvgX(point.valence)}
                  cy={toSvgY(point.energy)}
                  r={isSelected ? 6.2 : baseDotRadius}
                  fill={isSelected ? '#F2EDE4' : '#E2583E'}
                  fillOpacity={isSelected ? 1 : 0.78}
                  stroke={isSelected ? '#E2583E' : '#0D0C0B'}
                  strokeWidth={isSelected ? 2 : 0.7}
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

            {/* Mean centroid crosshair */}
            {meanInBounds && meanValence !== null && meanEnergy !== null ? (
              <g pointerEvents="none">
                <line
                  x1={toSvgX(meanValence) - 9}
                  y1={toSvgY(meanEnergy)}
                  x2={toSvgX(meanValence) + 9}
                  y2={toSvgY(meanEnergy)}
                  stroke="#C8A25A"
                  strokeWidth={1.5}
                />
                <line
                  x1={toSvgX(meanValence)}
                  y1={toSvgY(meanEnergy) - 9}
                  x2={toSvgX(meanValence)}
                  y2={toSvgY(meanEnergy) + 9}
                  stroke="#C8A25A"
                  strokeWidth={1.5}
                />
                <circle
                  cx={toSvgX(meanValence)}
                  cy={toSvgY(meanEnergy)}
                  r={4.2}
                  fill="#C8A25A"
                  stroke="#0D0C0B"
                  strokeWidth={1.2}
                />
              </g>
            ) : null}

            {/* Dynamic X Axis Ticks */}
            {xTicks.map((tick, idx) => (
              <text
                key={`x-${tick}`}
                x={toSvgX(tick)}
                y={VIEW_H - PAD_BOTTOM + 15}
                textAnchor={idx === 0 ? 'start' : idx === 2 ? 'end' : 'middle'}
                fill="#9C9488"
                fontSize={10.5}
                fontFamily="var(--font-mono)"
                pointerEvents="none"
              >
                {tick.toFixed(isZoomed ? 2 : 1)}
              </text>
            ))}
            <text
              x={PAD_LEFT + PLOT_W / 2}
              y={VIEW_H - 8}
              textAnchor="middle"
              fill="#9C9488"
              fontSize={10.5}
              fontFamily="var(--font-mono)"
              pointerEvents="none"
            >
              {t.chapter2.quadrantXAxis}
            </text>

            {/* Dynamic Y Axis Ticks */}
            {yTicks.map((tick) => (
              <text
                key={`y-${tick}`}
                x={PAD_LEFT - 8}
                y={toSvgY(tick) + 3.5}
                textAnchor="end"
                fill="#9C9488"
                fontSize={10.5}
                fontFamily="var(--font-mono)"
                pointerEvents="none"
              >
                {tick.toFixed(isZoomed ? 2 : 1)}
              </text>
            ))}
            <text
              x={13}
              y={PAD_TOP + PLOT_H / 2}
              textAnchor="middle"
              fill="#9C9488"
              fontSize={10.5}
              fontFamily="var(--font-mono)"
              transform={`rotate(-90 13 ${PAD_TOP + PLOT_H / 2})`}
              pointerEvents="none"
            >
              {t.chapter2.quadrantYAxis}
            </text>
          </svg>
        </div>

        {/* Honest Density / Sample Footer */}
        <p className="font-mono-tabular mt-2 text-[11px] text-[var(--ink-secondary)]">
          {isZoomed
            ? locale === 'es'
              ? `Zoom ×4 en ${QUADRANT_LABELS[activeQuadrant].es} · Mostrando ${formatInteger(points.length, locale)} de ${formatInteger(totalClassified, locale)} pistas en este cuadrante.`
              : `4× zoom on ${QUADRANT_LABELS[activeQuadrant].en} · Showing ${formatInteger(points.length, locale)} of ${formatInteger(totalClassified, locale)} tracks in this quadrant.`
            : isSampled
              ? locale === 'es'
                ? `Muestra equilibrada de ${formatInteger(points.length, locale)} de ${formatInteger(totalClassified, locale)} pistas · Fondo = densidad real del 100 %. Pulsa un cuadrante para hacer zoom y ver todas.`
                : `Balanced sample of ${formatInteger(points.length, locale)} of ${formatInteger(totalClassified, locale)} tracks · Backdrop = real 100% density. Click a quadrant to zoom in and view all.`
              : locale === 'es'
                ? `Mostrando las ${formatInteger(points.length, locale)} pistas clasificadas.`
                : `Showing all ${formatInteger(points.length, locale)} classified tracks.`}
        </p>
      </div>

      {/* Right Column: Capsule + Quadrant Zoom Buttons + Side Track Inspector */}
      <div className="flex min-w-0 flex-col gap-5 lg:col-span-5">
        <ExplorerCapsuleNote
          text={capsuleText}
          isAiMode={isAiCapsule}
          isFiltered={isNarrowed}
          filteredCount={filteredTotalTracks}
          locale={locale}
        />

        {/* Quadrant 4x Zoom / Filter Controls */}
        <div>
          <p className="font-mono-tabular mb-2 text-[10px] uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
            {locale === 'es'
              ? 'CUADRANTES · PULSA PARA ZOOM ×4 Y FILTRAR'
              : 'QUADRANTS · CLICK FOR 4× ZOOM & FILTER'}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {orderedQuadrantItems.map((item) => {
              const active = activeQuadrant === item.quadrant;
              const isDom = quadrants.dominantQuadrant === item.quadrant;
              return (
                <button
                  key={item.quadrant}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onToggleQuadrant(item.quadrant)}
                  className={`group cursor-pointer border px-3 py-2 text-left transition-colors ${
                    active
                      ? 'border-[var(--accent-vermilion)] bg-[var(--accent-vermilion)]/15'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--ink-secondary)]/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="truncate text-xs font-medium text-[var(--ink-primary)]">
                      {QUADRANT_LABELS[item.quadrant][locale]}
                    </span>
                    {active ? (
                      <ZoomOut
                        className="h-3 w-3 shrink-0 text-[var(--accent-vermilion)]"
                        strokeWidth={1.5}
                      />
                    ) : (
                      <ZoomIn
                        className="h-3 w-3 shrink-0 text-[var(--ink-muted)] transition-colors group-hover:text-[var(--ink-primary)]"
                        strokeWidth={1.5}
                      />
                    )}
                  </div>
                  <p className="font-mono-tabular mt-1 text-xs">
                    <span
                      className={
                        active || isDom ? 'text-[var(--accent-vermilion)]' : 'text-[var(--ink-primary)]'
                      }
                    >
                      {formatPercent(item.ratio, locale)}
                    </span>{' '}
                    <span className="text-[11px] text-[var(--ink-secondary)]">
                      ({formatInteger(item.count, locale)})
                    </span>
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Side-by-Side Persistent Track Inspector */}
        <div
          aria-live="polite"
          className="border-y border-[var(--border-hairline)] bg-[var(--bg-surface)]/75 px-4 py-3.5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[var(--accent-brass)]">
              {locale === 'es' ? 'INSPECTOR DE PISTA' : 'TRACK INSPECTOR'}
            </span>
            {validLockedPoint ? (
              <button
                type="button"
                aria-label={t.chapter2.quadrantClearSelection}
                onClick={() => setLockedPoint(null)}
                className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                <X className="h-3 w-3" strokeWidth={1.5} />
                <span>{locale === 'es' ? 'Soltar' : 'Release'}</span>
              </button>
            ) : null}
          </div>

          {activePoint ? (
            <div className="mt-2">
              <p className="truncate text-sm font-medium text-[var(--ink-primary)]">
                {activePoint.trackName}
              </p>
              <p className="mt-0.5 truncate text-xs text-[var(--ink-secondary)]">
                {formatArtistsList(activePoint.artists, locale)}
              </p>

              <dl className="font-mono-tabular mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-[var(--border-hairline)] pt-2.5 text-[11px]">
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--ink-muted)]">Valence</dt>
                  <dd className="text-[var(--ink-primary)]">
                    {formatPercent(activePoint.valence, locale)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--ink-muted)]">Energy</dt>
                  <dd className="text-[var(--ink-primary)]">
                    {formatPercent(activePoint.energy, locale)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--ink-muted)]">BPM</dt>
                  <dd className="text-[var(--ink-primary)]">
                    {formatBpm(activePoint.tempo, locale)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--ink-muted)]">{t.explorer.colPopularity}</dt>
                  <dd className="text-[var(--ink-primary)]">
                    {activePoint.popularity !== null ? `${activePoint.popularity}/100` : '—'}
                  </dd>
                </div>
              </dl>
            </div>
          ) : (
            <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
              {t.chapter2.quadrantInspectPrompt}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
