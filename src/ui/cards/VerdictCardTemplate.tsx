import type { AiVerdictNarrative } from '../../core/ai';
import type { Locale, ShareCardsChapterData, VerdictChapterData } from '../../core/stories';
import { formatDurationReadable, formatInteger } from '../i18n/formatters';
import { CARD_COLORS, CARD_FONTS } from './cardTokens';
import { ShareCardFrame } from './ShareCardFrame';

interface VerdictCardTemplateProps {
  verdictChapter: VerdictChapterData;
  verdictCard: ShareCardsChapterData['verdictCard'];
  aiVerdict: AiVerdictNarrative | null;
  locale: Locale;
}

export function VerdictCardTemplate({
  verdictChapter,
  verdictCard,
  aiVerdict,
  locale,
}: VerdictCardTemplateProps) {
  const isAi = aiVerdict !== null;
  const archetypeLabel = isAi
    ? aiVerdict.archetypeTag
    : verdictCard.archetypeTag[locale];
  const pullQuote = isAi
    ? aiVerdict.shareQuote
    : verdictCard.headline[locale];
  const supportingLine = isAi
    ? aiVerdict.summary
    : verdictChapter.baseVerdict.summary[locale];
  const leadSpectrum = isAi ? (aiVerdict.spectra[0] ?? null) : null;

  const quoteFontSize =
    pullQuote.length > 130 ? '50px' : pullQuote.length > 90 ? '58px' : '68px';

  const secondMetricLabel =
    verdictCard.savedAlbumsCount > 0
      ? locale === 'es'
        ? 'ÁLBUMES'
        : 'ALBUMS'
      : locale === 'es'
        ? 'TIEMPO TOTAL'
        : 'RUNTIME';

  const secondMetricValue =
    verdictCard.savedAlbumsCount > 0
      ? formatInteger(verdictCard.savedAlbumsCount, locale)
      : formatDurationReadable(verdictCard.totalDurationMs, locale);

  return (
    <ShareCardFrame
      indexLabel="03 / 04"
      sectionLabel={locale === 'es' ? 'EL VEREDICTO' : 'THE VERDICT'}
      isAiMode={isAi}
      locale={locale}
      accentMood="vermilion"
    >
      {/* Archetype Masthead */}
      <div>
        <p
          style={{
            margin: 0,
            fontFamily: CARD_FONTS.mono,
            fontSize: '20px',
            letterSpacing: '0.2em',
            color: CARD_COLORS.vermilion,
            textTransform: 'uppercase',
          }}
        >
          {locale === 'es' ? 'ARQUETIPO MUSICAL' : 'SONIC ARCHETYPE'}
        </p>

        <h2
          style={{
            margin: '18px 0 0 0',
            fontFamily: CARD_FONTS.display,
            fontSize: archetypeLabel.length > 26 ? '66px' : '82px',
            fontWeight: 400,
            lineHeight: 1.05,
            letterSpacing: '-0.02em',
            color: CARD_COLORS.brass,
            overflowWrap: 'break-word',
          }}
        >
          {archetypeLabel}
        </h2>
      </div>

      {/* Hero Pull-Quote Editorial Stage */}
      <div
        style={{
          borderLeft: `6px solid ${CARD_COLORS.vermilion}`,
          paddingLeft: '44px',
          paddingTop: '14px',
          paddingBottom: '14px',
        }}
      >
        <p
          style={{
            margin: 0,
            fontFamily: CARD_FONTS.display,
            fontStyle: 'italic',
            fontSize: quoteFontSize,
            fontWeight: 400,
            lineHeight: 1.18,
            letterSpacing: '-0.015em',
            color: CARD_COLORS.inkPrimary,
            overflowWrap: 'break-word',
          }}
        >
          “{pullQuote}”
        </p>

        <p
          style={{
            margin: '36px 0 0 0',
            fontFamily: CARD_FONTS.sans,
            fontSize: '28px',
            lineHeight: 1.5,
            color: CARD_COLORS.inkSecondary,
            display: '-webkit-box',
            WebkitLineClamp: 4,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {supportingLine}
        </p>
      </div>

      {/* Signature Contradiction Spectrum (AI) OR Top Deterministic Observation (Base) */}
      {leadSpectrum ? (
        <div
          style={{
            borderTop: `1.5px solid ${CARD_COLORS.hairline}`,
            borderBottom: `1.5px solid ${CARD_COLORS.hairline}`,
            padding: '28px 0',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              gap: '20px',
            }}
          >
            <span
              style={{
                fontFamily: CARD_FONTS.mono,
                fontSize: '18px',
                letterSpacing: '0.16em',
                color: CARD_COLORS.inkSecondary,
                textTransform: 'uppercase',
              }}
            >
              {locale === 'es' ? 'TENSIÓN DOMINANTE' : 'PRIMARY TENSION'}
            </span>
            <span
              style={{
                fontFamily: CARD_FONTS.sans,
                fontSize: '24px',
                fontWeight: 500,
                color: CARD_COLORS.inkPrimary,
              }}
            >
              {leadSpectrum.title}
            </span>
          </div>

          <div
            style={{
              marginTop: '20px',
              display: 'flex',
              justifyContent: 'space-between',
              fontFamily: CARD_FONTS.mono,
              fontSize: '20px',
              gap: '20px',
            }}
          >
            <span style={{ color: CARD_COLORS.brass }}>{leadSpectrum.leftPole}</span>
            <span style={{ color: CARD_COLORS.vermilion, textAlign: 'right' }}>
              {leadSpectrum.rightPole}
            </span>
          </div>

          <div
            style={{
              position: 'relative',
              marginTop: '14px',
              height: '14px',
              width: '100%',
              backgroundColor: CARD_COLORS.surface,
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${Math.max(5, Math.min(95, Math.round(leadSpectrum.balanceRatio)))}%`,
                background: `linear-gradient(90deg, ${CARD_COLORS.brass}, ${CARD_COLORS.vermilion})`,
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: '-6px',
                left: `${Math.max(5, Math.min(95, Math.round(leadSpectrum.balanceRatio)))}%`,
                width: '10px',
                height: '26px',
                transform: 'translateX(-50%)',
                backgroundColor: CARD_COLORS.inkPrimary,
                border: `2px solid ${CARD_COLORS.canvas}`,
              }}
            />
          </div>
        </div>
      ) : verdictChapter.insights[0] ? (
        <div
          style={{
            borderTop: `1.5px solid ${CARD_COLORS.hairline}`,
            borderBottom: `1.5px solid ${CARD_COLORS.hairline}`,
            padding: '28px 0',
          }}
        >
          <p
            style={{
              margin: 0,
              fontFamily: CARD_FONTS.mono,
              fontSize: '18px',
              letterSpacing: '0.16em',
              color: CARD_COLORS.brass,
              textTransform: 'uppercase',
            }}
          >
            {locale === 'es' ? 'HALLAZGO CLAVE' : 'KEY FINDING'} · {verdictChapter.insights[0].title[locale]}
          </p>
          <p
            style={{
              margin: '14px 0 0 0',
              fontFamily: CARD_FONTS.sans,
              fontSize: '25px',
              lineHeight: 1.45,
              color: CARD_COLORS.inkSecondary,
            }}
          >
            {verdictChapter.insights[0].detail[locale]}
          </p>
        </div>
      ) : null}

      {/* 3 Verified Metrics Strip */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1.35fr',
          gap: '28px',
          paddingTop: '10px',
        }}
      >
        <div>
          <p
            style={{
              margin: 0,
              fontFamily: CARD_FONTS.mono,
              fontSize: '17px',
              letterSpacing: '0.16em',
              color: CARD_COLORS.inkSecondary,
            }}
          >
            {locale === 'es' ? 'PISTAS ÚNICAS' : 'UNIQUE TRACKS'}
          </p>
          <p
            style={{
              margin: '10px 0 0 0',
              fontFamily: CARD_FONTS.mono,
              fontSize: '42px',
              fontWeight: 500,
              color: CARD_COLORS.inkPrimary,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {formatInteger(verdictCard.totalUniqueTracks, locale)}
          </p>
        </div>

        <div style={{ borderLeft: `1.5px solid ${CARD_COLORS.hairline}`, paddingLeft: '28px' }}>
          <p
            style={{
              margin: 0,
              fontFamily: CARD_FONTS.mono,
              fontSize: '17px',
              letterSpacing: '0.16em',
              color: CARD_COLORS.inkSecondary,
            }}
          >
            {secondMetricLabel}
          </p>
          <p
            style={{
              margin: '10px 0 0 0',
              fontFamily: CARD_FONTS.mono,
              fontSize: verdictCard.savedAlbumsCount > 0 ? '42px' : '32px',
              fontWeight: 500,
              color: CARD_COLORS.inkPrimary,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {secondMetricValue}
          </p>
        </div>

        <div
          style={{
            borderLeft: `1.5px solid ${CARD_COLORS.hairline}`,
            paddingLeft: '28px',
            minWidth: 0,
          }}
        >
          <p
            style={{
              margin: 0,
              fontFamily: CARD_FONTS.mono,
              fontSize: '17px',
              letterSpacing: '0.16em',
              color: CARD_COLORS.inkSecondary,
            }}
          >
            {locale === 'es' ? 'VOZ #1' : '#1 ARTIST'}
          </p>
          <p
            style={{
              margin: '10px 0 0 0',
              fontFamily: CARD_FONTS.display,
              fontSize: '38px',
              fontWeight: 400,
              color: CARD_COLORS.inkPrimary,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {verdictCard.topArtist ? verdictCard.topArtist.name : '—'}
          </p>
        </div>
      </div>
    </ShareCardFrame>
  );
}
