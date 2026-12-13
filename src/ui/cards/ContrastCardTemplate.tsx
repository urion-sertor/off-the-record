import type { AiContrastChapter } from '../../core/ai';
import type { ContrastChapterData, Locale } from '../../core/stories';
import { formatArtistsList, formatInteger, formatPercent } from '../i18n/formatters';
import { CARD_COLORS, CARD_FONTS } from './cardTokens';
import { ShareCardFrame } from './ShareCardFrame';

interface ContrastCardTemplateProps {
  chapter: ContrastChapterData;
  aiChapter: AiContrastChapter | null;
  locale: Locale;
}

export function ContrastCardTemplate({
  chapter,
  aiChapter,
  locale,
}: ContrastCardTemplateProps) {
  const underground = chapter.undergroundTracks[0] ?? null;
  const mainstream = chapter.mainstreamTracks[0] ?? null;
  const spread = chapter.popularitySpread;
  const dist = chapter.popularityDistribution;

  const titleText = aiChapter
    ? aiChapter.headline
    : locale === 'es'
      ? 'De la joya oculta al hit global'
      : 'From hidden cut to global hit';

  const clashBadge = aiChapter
    ? aiChapter.duelVerdictTag
    : locale === 'es'
      ? 'CHOQUE DE POPULARIDAD'
      : 'POPULARITY CLASH';

  const ugPct = Math.round(dist.undergroundRatio * 100);
  const midPct = Math.round(dist.midRatio * 100);
  const msPct = Math.max(0, 100 - ugPct - midPct);

  return (
    <ShareCardFrame
      indexLabel="02 / 04"
      sectionLabel={locale === 'es' ? 'EL CONTRASTE' : 'THE CONTRAST'}
      isAiMode={aiChapter !== null}
      locale={locale}
      accentMood="brass"
    >
      {/* Header + Spread Callout */}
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
          UNDERGROUND VS MAINSTREAM
        </p>

        <h2
          style={{
            margin: '18px 0 0 0',
            fontFamily: CARD_FONTS.display,
            fontSize: titleText.length > 44 ? '62px' : '74px',
            fontWeight: 400,
            lineHeight: 1.08,
            letterSpacing: '-0.02em',
            color: CARD_COLORS.inkPrimary,
            overflowWrap: 'break-word',
          }}
        >
          {titleText}
        </h2>

        {/* Spread + 3-tier distribution bar */}
        <div
          style={{
            marginTop: '40px',
            paddingTop: '28px',
            paddingBottom: '28px',
            borderTop: `1.5px solid ${CARD_COLORS.hairline}`,
            borderBottom: `1.5px solid ${CARD_COLORS.hairline}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '40px',
          }}
        >
          <div style={{ flexShrink: 0 }}>
            <p
              style={{
                margin: 0,
                fontFamily: CARD_FONTS.mono,
                fontSize: '18px',
                letterSpacing: '0.16em',
                color: CARD_COLORS.inkSecondary,
              }}
            >
              {locale === 'es' ? 'BRECHA DE POPULARIDAD' : 'POPULARITY SPREAD'}
            </p>
            <p
              style={{
                margin: '6px 0 0 0',
                fontFamily: CARD_FONTS.display,
                fontSize: '78px',
                lineHeight: 1,
                color: CARD_COLORS.inkPrimary,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {spread !== null ? `${formatInteger(spread, locale)} PTS` : '—'}
            </p>
          </div>

          <div style={{ flex: 1 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontFamily: CARD_FONTS.mono,
                fontSize: '18px',
                color: CARD_COLORS.inkSecondary,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              <span style={{ color: CARD_COLORS.brass }}>
                UG {formatPercent(dist.undergroundRatio, locale)}
              </span>
              <span>MID {formatPercent(dist.midRatio, locale)}</span>
              <span style={{ color: CARD_COLORS.vermilion }}>
                HIT {formatPercent(dist.mainstreamRatio, locale)}
              </span>
            </div>
            <div
              style={{
                marginTop: '14px',
                height: '16px',
                width: '100%',
                display: 'flex',
                backgroundColor: CARD_COLORS.surface,
              }}
            >
              <div style={{ width: `${ugPct}%`, backgroundColor: CARD_COLORS.brass }} />
              <div style={{ width: `${midPct}%`, backgroundColor: CARD_COLORS.inkMuted }} />
              <div style={{ width: `${msPct}%`, backgroundColor: CARD_COLORS.vermilion }} />
            </div>
            <p
              style={{
                margin: '12px 0 0 0',
                fontFamily: CARD_FONTS.mono,
                fontSize: '16px',
                color: CARD_COLORS.inkSecondary,
              }}
            >
              {locale === 'es'
                ? 'Escala Spotify 0–100 · <30 Underground · ≥70 Mainstream'
                : 'Spotify 0–100 scale · <30 Underground · ≥70 Mainstream'}
            </p>
          </div>
        </div>
      </div>

      {/* Dramatic Face-to-Face Duel */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '34px' }}>
        {/* Underground #1 */}
        <div
          style={{
            borderLeft: `5px solid ${CARD_COLORS.brass}`,
            backgroundColor: CARD_COLORS.surface,
            padding: '38px 42px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'space-between',
              gap: '24px',
            }}
          >
            <span
              style={{
                fontFamily: CARD_FONTS.mono,
                fontSize: '20px',
                letterSpacing: '0.18em',
                color: CARD_COLORS.brass,
              }}
            >
              {locale === 'es' ? 'EXTREMO UNDERGROUND · #1' : 'MOST UNDERGROUND · #1'}
            </span>
            <span
              style={{
                fontFamily: CARD_FONTS.mono,
                fontSize: '54px',
                fontWeight: 500,
                color: CARD_COLORS.brass,
                fontVariantNumeric: 'tabular-nums',
                lineHeight: 1,
              }}
            >
              {underground ? `${formatInteger(underground.value, locale)}` : '—'}
              <span style={{ fontSize: '24px', color: CARD_COLORS.inkSecondary }}>/100</span>
            </span>
          </div>

          <p
            style={{
              margin: '20px 0 0 0',
              fontFamily: CARD_FONTS.display,
              fontSize: '48px',
              lineHeight: 1.12,
              color: CARD_COLORS.inkPrimary,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              overflowWrap: 'break-word',
            }}
          >
            {underground ? underground.trackName : '—'}
          </p>

          <p
            style={{
              margin: '12px 0 0 0',
              fontFamily: CARD_FONTS.sans,
              fontSize: '28px',
              color: CARD_COLORS.inkSecondary,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {underground ? formatArtistsList(underground.artists, locale) : '—'}
            {underground?.releaseYear ? ` · ${underground.releaseYear}` : ''}
          </p>

          {aiChapter?.undergroundCaption ? (
            <p
              style={{
                margin: '18px 0 0 0',
                paddingTop: '16px',
                borderTop: `1px solid ${CARD_COLORS.hairline}`,
                fontFamily: CARD_FONTS.sans,
                fontSize: '24px',
                lineHeight: 1.4,
                color: CARD_COLORS.inkPrimary,
                opacity: 0.9,
              }}
            >
              {aiChapter.undergroundCaption}
            </p>
          ) : null}
        </div>

        {/* VS Center Rule */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '24px',
          }}
        >
          <div style={{ flex: 1, height: '1.5px', backgroundColor: CARD_COLORS.hairline }} />
          <div
            style={{
              border: `1.5px solid ${CARD_COLORS.hairline}`,
              backgroundColor: CARD_COLORS.elevated,
              padding: '12px 26px',
              fontFamily: CARD_FONTS.mono,
              fontSize: '20px',
              letterSpacing: '0.18em',
              color: CARD_COLORS.inkPrimary,
              textTransform: 'uppercase',
              maxWidth: '640px',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            VS · {clashBadge}
          </div>
          <div style={{ flex: 1, height: '1.5px', backgroundColor: CARD_COLORS.hairline }} />
        </div>

        {/* Mainstream #1 */}
        <div
          style={{
            borderLeft: `5px solid ${CARD_COLORS.vermilion}`,
            backgroundColor: CARD_COLORS.surface,
            padding: '38px 42px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'space-between',
              gap: '24px',
            }}
          >
            <span
              style={{
                fontFamily: CARD_FONTS.mono,
                fontSize: '20px',
                letterSpacing: '0.18em',
                color: CARD_COLORS.vermilion,
              }}
            >
              {locale === 'es' ? 'EXTREMO MAINSTREAM · #1' : 'MOST MAINSTREAM · #1'}
            </span>
            <span
              style={{
                fontFamily: CARD_FONTS.mono,
                fontSize: '54px',
                fontWeight: 500,
                color: CARD_COLORS.vermilion,
                fontVariantNumeric: 'tabular-nums',
                lineHeight: 1,
              }}
            >
              {mainstream ? `${formatInteger(mainstream.value, locale)}` : '—'}
              <span style={{ fontSize: '24px', color: CARD_COLORS.inkSecondary }}>/100</span>
            </span>
          </div>

          <p
            style={{
              margin: '20px 0 0 0',
              fontFamily: CARD_FONTS.display,
              fontSize: '48px',
              lineHeight: 1.12,
              color: CARD_COLORS.inkPrimary,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              overflowWrap: 'break-word',
            }}
          >
            {mainstream ? mainstream.trackName : '—'}
          </p>

          <p
            style={{
              margin: '12px 0 0 0',
              fontFamily: CARD_FONTS.sans,
              fontSize: '28px',
              color: CARD_COLORS.inkSecondary,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {mainstream ? formatArtistsList(mainstream.artists, locale) : '—'}
            {mainstream?.releaseYear ? ` · ${mainstream.releaseYear}` : ''}
          </p>

          {aiChapter?.mainstreamCaption ? (
            <p
              style={{
                margin: '18px 0 0 0',
                paddingTop: '16px',
                borderTop: `1px solid ${CARD_COLORS.hairline}`,
                fontFamily: CARD_FONTS.sans,
                fontSize: '24px',
                lineHeight: 1.4,
                color: CARD_COLORS.inkPrimary,
                opacity: 0.9,
              }}
            >
              {aiChapter.mainstreamCaption}
            </p>
          ) : null}
        </div>
      </div>

      {/* Bottom synthesis note */}
      <p
        style={{
          margin: 0,
          fontFamily: CARD_FONTS.sans,
          fontSize: '25px',
          lineHeight: 1.48,
          color: CARD_COLORS.inkSecondary,
        }}
      >
        {aiChapter
          ? aiChapter.take
          : locale === 'es'
            ? `Entre tus extremos conviven ${formatPercent(dist.undergroundRatio, locale)} de cortes ocultos y ${formatPercent(dist.mainstreamRatio, locale)} de himnos masivos.`
            : `Your extremes bridge ${formatPercent(dist.undergroundRatio, locale)} underground cuts and ${formatPercent(dist.mainstreamRatio, locale)} mainstream anthems.`}
      </p>
    </ShareCardFrame>
  );
}
