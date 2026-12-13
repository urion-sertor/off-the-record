import type { AiSonicDnaChapter } from '../../core/ai';
import {
  QUADRANT_LABELS,
  type QuadrantTrackPoint,
  type ValenceEnergyQuadrant,
} from '../../core/stats';
import type { Locale, SonicDnaChapterData } from '../../core/stories';
import { formatBpm, formatDb, formatPercent } from '../i18n/formatters';
import { CARD_COLORS, CARD_FONTS } from './cardTokens';
import { ShareCardFrame } from './ShareCardFrame';

interface SonicDnaCardTemplateProps {
  chapter: SonicDnaChapterData;
  points: readonly QuadrantTrackPoint[];
  aiChapter: AiSonicDnaChapter | null;
  locale: Locale;
}

const PLOT_W = 912;
const PLOT_H = 540;
const PAD_L = 56;
const PAD_R = 24;
const PAD_T = 28;
const PAD_B = 52;
const INNER_W = PLOT_W - PAD_L - PAD_R;
const INNER_H = PLOT_H - PAD_T - PAD_B;

function toX(v: number): number {
  return PAD_L + Math.max(0, Math.min(1, v)) * INNER_W;
}

function toY(e: number): number {
  return PAD_T + (1 - Math.max(0, Math.min(1, e))) * INNER_H;
}

const QUADRANT_BOXES: Record<
  ValenceEnergyQuadrant,
  { x: number; y: number; w: number; h: number }
> = {
  tension: { x: PAD_L, y: PAD_T, w: INNER_W / 2, h: INNER_H / 2 },
  euphoria: { x: PAD_L + INNER_W / 2, y: PAD_T, w: INNER_W / 2, h: INNER_H / 2 },
  melancholy: { x: PAD_L, y: PAD_T + INNER_H / 2, w: INNER_W / 2, h: INNER_H / 2 },
  calm: {
    x: PAD_L + INNER_W / 2,
    y: PAD_T + INNER_H / 2,
    w: INNER_W / 2,
    h: INNER_H / 2,
  },
};

export function SonicDnaCardTemplate({
  chapter,
  points,
  aiChapter,
  locale,
}: SonicDnaCardTemplateProps) {
  const { quadrants, tonality, tempo, loudness, profile } = chapter;
  const meanValence = profile.features.valence?.mean ?? null;
  const meanEnergy = profile.features.energy?.mean ?? null;
  const focusQuadrant = aiChapter?.focusQuadrant ?? quadrants.dominantQuadrant;
  const domQuadrant = quadrants.dominantQuadrant;

  const titleText = aiChapter
    ? aiChapter.headline
    : domQuadrant
      ? locale === 'es'
        ? `Tu pulso vive en ${QUADRANT_LABELS[domQuadrant].es}`
        : `Your pulse lives in ${QUADRANT_LABELS[domQuadrant].en}`
      : locale === 'es'
        ? 'Anatomía de tu ADN sonoro'
        : 'Anatomy of your sonic DNA';

  const linerText = aiChapter
    ? aiChapter.quadrantTag
    : domQuadrant && meanValence !== null && meanEnergy !== null
      ? locale === 'es'
        ? `${formatPercent(quadrants.ratios[domQuadrant], locale)} de tus pistas caen en ${QUADRANT_LABELS[domQuadrant].es} (Valencia ${formatPercent(meanValence, locale)} · Energía ${formatPercent(meanEnergy, locale)}).`
        : `${formatPercent(quadrants.ratios[domQuadrant], locale)} of your tracks land in ${QUADRANT_LABELS[domQuadrant].en} (Valence ${formatPercent(meanValence, locale)} · Energy ${formatPercent(meanEnergy, locale)}).`
      : locale === 'es'
        ? 'Perfil calculado directamente sobre tus audio features de Exportify.'
        : 'Profile computed directly from your Exportify audio features.';

  const majorPct = Math.round(tonality.mode.majorRatio * 100);
  const minorPct = Math.round(tonality.mode.minorRatio * 100);
  const dominantKeyText = tonality.dominantKeyMode?.label[locale] ?? '—';

  const renderPoints = points.slice(0, 320);

  return (
    <ShareCardFrame
      indexLabel="01 / 04"
      sectionLabel={locale === 'es' ? 'ADN SONORO' : 'SONIC DNA'}
      isAiMode={aiChapter !== null}
      locale={locale}
      accentMood="vermilion"
    >
      {/* Header block */}
      <div>
        <p
          style={{
            margin: 0,
            fontFamily: CARD_FONTS.mono,
            fontSize: '20px',
            letterSpacing: '0.2em',
            color: CARD_COLORS.brass,
            textTransform: 'uppercase',
          }}
        >
          {locale === 'es' ? 'PERFIL ACÚSTICO · VALENCE × ENERGY' : 'ACOUSTIC PROFILE · VALENCE × ENERGY'}
        </p>

        <h2
          style={{
            margin: '18px 0 0 0',
            fontFamily: CARD_FONTS.display,
            fontSize: titleText.length > 48 ? '62px' : '74px',
            fontWeight: 400,
            lineHeight: 1.08,
            letterSpacing: '-0.02em',
            color: CARD_COLORS.inkPrimary,
            overflowWrap: 'break-word',
          }}
        >
          {titleText}
        </h2>
      </div>

      {/* Mini Quadrant Plane SVG */}
      <div
        style={{
          borderTop: `1.5px solid ${CARD_COLORS.hairline}`,
          borderBottom: `1.5px solid ${CARD_COLORS.hairline}`,
          padding: '24px 0',
        }}
      >
        <svg width={PLOT_W} height={PLOT_H} viewBox={`0 0 ${PLOT_W} ${PLOT_H}`}>
          <rect
            x={PAD_L}
            y={PAD_T}
            width={INNER_W}
            height={INNER_H}
            fill={CARD_COLORS.surface}
            stroke={CARD_COLORS.hairline}
            strokeWidth="1.5"
          />

          {focusQuadrant ? (
            <rect
              x={QUADRANT_BOXES[focusQuadrant].x + 1}
              y={QUADRANT_BOXES[focusQuadrant].y + 1}
              width={QUADRANT_BOXES[focusQuadrant].w - 2}
              height={QUADRANT_BOXES[focusQuadrant].h - 2}
              fill={CARD_COLORS.vermilion}
              fillOpacity="0.1"
              stroke={CARD_COLORS.vermilion}
              strokeOpacity="0.4"
              strokeDasharray="6 6"
              strokeWidth="1.5"
            />
          ) : null}

          {[0.25, 0.75].map((tick) => (
            <g key={tick}>
              <line
                x1={toX(tick)}
                y1={PAD_T}
                x2={toX(tick)}
                y2={PLOT_H - PAD_B}
                stroke={CARD_COLORS.hairline}
                strokeDasharray="3 6"
                strokeWidth="1.2"
              />
              <line
                x1={PAD_L}
                y1={toY(tick)}
                x2={PLOT_W - PAD_R}
                y2={toY(tick)}
                stroke={CARD_COLORS.hairline}
                strokeDasharray="3 6"
                strokeWidth="1.2"
              />
            </g>
          ))}

          {/* Midlines */}
          <line
            x1={toX(0.5)}
            y1={PAD_T}
            x2={toX(0.5)}
            y2={PLOT_H - PAD_B}
            stroke={CARD_COLORS.inkMuted}
            strokeDasharray="5 6"
            strokeWidth="1.5"
          />
          <line
            x1={PAD_L}
            y1={toY(0.5)}
            x2={PLOT_W - PAD_R}
            y2={toY(0.5)}
            stroke={CARD_COLORS.inkMuted}
            strokeDasharray="5 6"
            strokeWidth="1.5"
          />

          {/* Quadrant corner labels */}
          {(
            [
              { key: 'tension', x: PAD_L + 18, y: PAD_T + 30, anchor: 'start' },
              { key: 'euphoria', x: PLOT_W - PAD_R - 18, y: PAD_T + 30, anchor: 'end' },
              { key: 'melancholy', x: PAD_L + 18, y: PLOT_H - PAD_B - 18, anchor: 'start' },
              { key: 'calm', x: PLOT_W - PAD_R - 18, y: PLOT_H - PAD_B - 18, anchor: 'end' },
            ] as const
          ).map(({ key, x, y, anchor }) => {
            const isActive = focusQuadrant === key;
            return (
              <text
                key={key}
                x={x}
                y={y}
                textAnchor={anchor}
                fill={isActive ? CARD_COLORS.vermilion : CARD_COLORS.inkSecondary}
                fontSize="18"
                fontFamily={CARD_FONTS.mono}
                letterSpacing="0.08em"
              >
                {QUADRANT_LABELS[key][locale].toUpperCase()} · {formatPercent(quadrants.ratios[key], locale)}
              </text>
            );
          })}

          {/* Track dots */}
          {renderPoints.map((pt) => (
            <circle
              key={pt.trackUri}
              cx={toX(pt.valence)}
              cy={toY(pt.energy)}
              r="6.5"
              fill={CARD_COLORS.vermilion}
              fillOpacity="0.68"
              stroke={CARD_COLORS.canvas}
              strokeWidth="1"
            />
          ))}

          {/* Mean centroid crosshair */}
          {meanValence !== null && meanEnergy !== null ? (
            <g>
              <circle
                cx={toX(meanValence)}
                cy={toY(meanEnergy)}
                r="22"
                fill="none"
                stroke={CARD_COLORS.brass}
                strokeOpacity="0.45"
                strokeWidth="2"
              />
              <line
                x1={toX(meanValence) - 18}
                y1={toY(meanEnergy)}
                x2={toX(meanValence) + 18}
                y2={toY(meanEnergy)}
                stroke={CARD_COLORS.brass}
                strokeWidth="2.5"
              />
              <line
                x1={toX(meanValence)}
                y1={toY(meanEnergy) - 18}
                x2={toX(meanValence)}
                y2={toY(meanEnergy) + 18}
                stroke={CARD_COLORS.brass}
                strokeWidth="2.5"
              />
              <circle
                cx={toX(meanValence)}
                cy={toY(meanEnergy)}
                r="7.5"
                fill={CARD_COLORS.brass}
                stroke={CARD_COLORS.canvas}
                strokeWidth="2"
              />
            </g>
          ) : null}

          {/* Axes labels */}
          <text
            x={PAD_L + INNER_W / 2}
            y={PLOT_H - 12}
            textAnchor="middle"
            fill={CARD_COLORS.inkSecondary}
            fontSize="17"
            fontFamily={CARD_FONTS.mono}
            letterSpacing="0.14em"
          >
            {locale === 'es' ? 'VALENCIA (OSCURO → LUMINOSO)' : 'VALENCE (DARK → BRIGHT)'}
          </text>
          <text
            x="20"
            y={PAD_T + INNER_H / 2}
            textAnchor="middle"
            fill={CARD_COLORS.inkSecondary}
            fontSize="17"
            fontFamily={CARD_FONTS.mono}
            letterSpacing="0.14em"
            transform={`rotate(-90 20 ${PAD_T + INNER_H / 2})`}
          >
            {locale === 'es' ? 'ENERGÍA' : 'ENERGY'}
          </text>
        </svg>
      </div>

      {/* Studio Mastering Metrics Console (2x2 clean hairline grid, zero nested cards) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '34px 48px',
        }}
      >
        <div style={{ borderLeft: `3px solid ${CARD_COLORS.vermilion}`, paddingLeft: '24px' }}>
          <p
            style={{
              margin: 0,
              fontFamily: CARD_FONTS.mono,
              fontSize: '18px',
              letterSpacing: '0.16em',
              color: CARD_COLORS.inkSecondary,
              textTransform: 'uppercase',
            }}
          >
            {locale === 'es' ? 'TEMPO MEDIO' : 'MEAN TEMPO'}
          </p>
          <p
            style={{
              margin: '10px 0 0 0',
              fontFamily: CARD_FONTS.mono,
              fontSize: '50px',
              fontWeight: 500,
              color: CARD_COLORS.inkPrimary,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {formatBpm(tempo?.mean ?? null, locale)}
          </p>
        </div>

        <div style={{ borderLeft: `3px solid ${CARD_COLORS.brass}`, paddingLeft: '24px' }}>
          <p
            style={{
              margin: 0,
              fontFamily: CARD_FONTS.mono,
              fontSize: '18px',
              letterSpacing: '0.16em',
              color: CARD_COLORS.inkSecondary,
              textTransform: 'uppercase',
            }}
          >
            {locale === 'es' ? 'PRESIÓN SONORA' : 'LOUDNESS'}
          </p>
          <p
            style={{
              margin: '10px 0 0 0',
              fontFamily: CARD_FONTS.mono,
              fontSize: '50px',
              fontWeight: 500,
              color: CARD_COLORS.inkPrimary,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {formatDb(loudness?.mean ?? null, locale)}
          </p>
        </div>

        <div style={{ borderLeft: `3px solid ${CARD_COLORS.hairline}`, paddingLeft: '24px' }}>
          <p
            style={{
              margin: 0,
              fontFamily: CARD_FONTS.mono,
              fontSize: '18px',
              letterSpacing: '0.16em',
              color: CARD_COLORS.inkSecondary,
              textTransform: 'uppercase',
            }}
          >
            {locale === 'es' ? 'TONALIDAD DOMINANTE' : 'DOMINANT KEY'}
          </p>
          <p
            style={{
              margin: '10px 0 0 0',
              fontFamily: CARD_FONTS.display,
              fontSize: '44px',
              fontWeight: 400,
              color: CARD_COLORS.inkPrimary,
            }}
          >
            {dominantKeyText}
          </p>
        </div>

        <div style={{ borderLeft: `3px solid ${CARD_COLORS.hairline}`, paddingLeft: '24px' }}>
          <p
            style={{
              margin: 0,
              fontFamily: CARD_FONTS.mono,
              fontSize: '18px',
              letterSpacing: '0.16em',
              color: CARD_COLORS.inkSecondary,
              textTransform: 'uppercase',
            }}
          >
            {locale === 'es' ? 'MODO MAYOR / MENOR' : 'MAJOR / MINOR SPLIT'}
          </p>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginTop: '14px',
              fontFamily: CARD_FONTS.mono,
              fontSize: '23px',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            <span style={{ color: CARD_COLORS.brass }}>
              {majorPct}% {locale === 'es' ? 'MAYOR' : 'MAJ'}
            </span>
            <span style={{ color: CARD_COLORS.vermilion }}>
              {minorPct}% {locale === 'es' ? 'MENOR' : 'MIN'}
            </span>
          </div>
          <div
            style={{
              marginTop: '12px',
              height: '12px',
              width: '100%',
              backgroundColor: CARD_COLORS.surface,
              display: 'flex',
              overflow: 'hidden',
            }}
          >
            <div style={{ width: `${majorPct}%`, backgroundColor: CARD_COLORS.brass }} />
            <div style={{ width: `${minorPct}%`, backgroundColor: CARD_COLORS.vermilion }} />
          </div>
        </div>
      </div>

      {/* Editorial Liner Note Strip */}
      <div
        style={{
          borderLeft: `4px solid ${CARD_COLORS.vermilion}`,
          backgroundColor: CARD_COLORS.surface,
          padding: '28px 34px',
        }}
      >
        <p
          style={{
            margin: 0,
            fontFamily: CARD_FONTS.sans,
            fontSize: '27px',
            lineHeight: 1.48,
            color: CARD_COLORS.inkPrimary,
          }}
        >
          {linerText}
        </p>
      </div>
    </ShareCardFrame>
  );
}
