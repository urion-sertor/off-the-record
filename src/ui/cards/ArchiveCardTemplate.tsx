import type { AiArchiveChapter } from '../../core/ai';
import type { Locale, ShareCardsChapterData } from '../../core/stories';
import {
  formatDurationReadable,
  formatInteger,
  formatPercent,
  formatYearMonthLabel,
} from '../i18n/formatters';
import { CARD_COLORS, CARD_FONTS } from './cardTokens';
import { ShareCardFrame } from './ShareCardFrame';

interface ArchiveCardTemplateProps {
  archiveCard: ShareCardsChapterData['archiveCard'];
  aiChapter: AiArchiveChapter | null;
  locale: Locale;
}

export function ArchiveCardTemplate({
  archiveCard,
  aiChapter,
  locale,
}: ArchiveCardTemplateProps) {
  const maxArtistTracks = archiveCard.topArtists[0]?.trackCount ?? 1;

  return (
    <ShareCardFrame
      indexLabel="04 / 04"
      sectionLabel={locale === 'es' ? 'EL ARCHIVO' : 'THE ARCHIVE'}
      isAiMode={aiChapter !== null}
      locale={locale}
      accentMood="brass"
    >
      {/* Hero Volume Header */}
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
          {locale === 'es' ? 'VOLUMEN DEDUPLICADO Y TOP VOCES' : 'DEDUPLICATED VOLUME & TOP VOICES'}
        </p>

        <div
          style={{
            marginTop: '14px',
            display: 'flex',
            alignItems: 'baseline',
            gap: '26px',
            flexWrap: 'wrap',
          }}
        >
          <span
            style={{
              fontFamily: CARD_FONTS.display,
              fontSize: '124px',
              lineHeight: 0.95,
              color: CARD_COLORS.inkPrimary,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {formatInteger(archiveCard.totalUniqueTracks, locale)}
          </span>
          <span
            style={{
              fontFamily: CARD_FONTS.mono,
              fontSize: '22px',
              letterSpacing: '0.16em',
              color: CARD_COLORS.inkSecondary,
              textTransform: 'uppercase',
            }}
          >
            {locale === 'es' ? 'PISTAS ÚNICAS' : 'UNIQUE TRACKS'}
          </span>
        </div>

        <div
          style={{
            marginTop: '24px',
            paddingTop: '20px',
            paddingBottom: '20px',
            borderTop: `1.5px solid ${CARD_COLORS.hairline}`,
            borderBottom: `1.5px solid ${CARD_COLORS.hairline}`,
            display: 'flex',
            alignItems: 'center',
            gap: '28px',
            flexWrap: 'wrap',
            fontFamily: CARD_FONTS.mono,
            fontSize: '22px',
            color: CARD_COLORS.inkSecondary,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          <span style={{ color: CARD_COLORS.inkPrimary }}>
            {formatDurationReadable(archiveCard.totalDurationMs, locale)}
          </span>
          <span style={{ color: CARD_COLORS.inkMuted }}>·</span>
          <span>
            {formatInteger(archiveCard.uniqueArtistCount, locale)}{' '}
            {locale === 'es' ? 'artistas' : 'artists'}
          </span>
          {archiveCard.savedAlbumsCount > 0 ? (
            <>
              <span style={{ color: CARD_COLORS.inkMuted }}>·</span>
              <span style={{ color: CARD_COLORS.brass }}>
                {formatInteger(archiveCard.savedAlbumsCount, locale)}{' '}
                {locale === 'es' ? 'álbumes' : 'albums'}
              </span>
            </>
          ) : null}
        </div>
      </div>

      {/* Top 5 Artists Editorial Ledger */}
      <div>
        <p
          style={{
            margin: '0 0 22px 0',
            fontFamily: CARD_FONTS.mono,
            fontSize: '19px',
            letterSpacing: '0.18em',
            color: CARD_COLORS.inkSecondary,
            textTransform: 'uppercase',
          }}
        >
          {locale === 'es' ? 'TOP 5 ARTISTAS DEL ARCHIVO' : 'TOP 5 ARCHIVE ARTISTS'}
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {archiveCard.topArtists.map((artist, idx) => {
            const pctWidth = Math.max(8, Math.round((artist.trackCount / maxArtistTracks) * 100));
            const isFirst = idx === 0;
            return (
              <div key={artist.name}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    gap: '24px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'baseline',
                      gap: '20px',
                      minWidth: 0,
                      flex: 1,
                    }}
                  >
                    <span
                      style={{
                        fontFamily: CARD_FONTS.mono,
                        fontSize: '21px',
                        color: isFirst ? CARD_COLORS.vermilion : CARD_COLORS.inkSecondary,
                        flexShrink: 0,
                      }}
                    >
                      0{idx + 1}
                    </span>
                    <span
                      style={{
                        fontFamily: isFirst ? CARD_FONTS.display : CARD_FONTS.sans,
                        fontSize: isFirst ? '42px' : '33px',
                        fontWeight: isFirst ? 400 : 500,
                        color: CARD_COLORS.inkPrimary,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {artist.name}
                    </span>
                  </div>

                  <span
                    style={{
                      fontFamily: CARD_FONTS.mono,
                      fontSize: '23px',
                      color: isFirst ? CARD_COLORS.vermilion : CARD_COLORS.inkSecondary,
                      flexShrink: 0,
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {formatInteger(artist.trackCount, locale)}{' '}
                    {locale === 'es' ? 'pistas' : 'tracks'}
                  </span>
                </div>

                <div
                  style={{
                    marginTop: '12px',
                    height: '6px',
                    width: '100%',
                    backgroundColor: CARD_COLORS.surface,
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${pctWidth}%`,
                      backgroundColor: isFirst ? CARD_COLORS.vermilion : CARD_COLORS.brass,
                      opacity: isFirst ? 1 : 0.72,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top Genres Index */}
      <div
        style={{
          borderTop: `1.5px solid ${CARD_COLORS.hairline}`,
          paddingTop: '28px',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            marginBottom: '18px',
          }}
        >
          <span
            style={{
              fontFamily: CARD_FONTS.mono,
              fontSize: '18px',
              letterSpacing: '0.18em',
              color: CARD_COLORS.inkSecondary,
            }}
          >
            {locale === 'es' ? 'GÉNEROS DOMINANTES' : 'DOMINANT GENRES'}
          </span>
          {archiveCard.untaggedGenresRatio > 0.2 ? (
            <span
              style={{
                fontFamily: CARD_FONTS.mono,
                fontSize: '16px',
                color: CARD_COLORS.inkSecondary,
              }}
            >
              {locale === 'es'
                ? `${formatPercent(archiveCard.untaggedGenresRatio, locale)} sin etiqueta`
                : `${formatPercent(archiveCard.untaggedGenresRatio, locale)} untagged`}
            </span>
          ) : null}
        </div>

        {archiveCard.topGenres.length > 0 ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px' }}>
            {archiveCard.topGenres.map((genre, idx) => (
              <div
                key={genre.name}
                style={{
                  border: `1.5px solid ${idx === 0 ? CARD_COLORS.vermilion : CARD_COLORS.hairline}`,
                  backgroundColor: CARD_COLORS.surface,
                  padding: '12px 22px',
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: '12px',
                }}
              >
                <span
                  style={{
                    fontFamily: CARD_FONTS.sans,
                    fontSize: '23px',
                    color: CARD_COLORS.inkPrimary,
                    textTransform: 'capitalize',
                  }}
                >
                  {genre.name}
                </span>
                <span
                  style={{
                    fontFamily: CARD_FONTS.mono,
                    fontSize: '19px',
                    color: idx === 0 ? CARD_COLORS.vermilion : CARD_COLORS.brass,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {formatPercent(genre.shareOfTaggedTracks, locale)}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p
            style={{
              margin: 0,
              fontFamily: CARD_FONTS.sans,
              fontSize: '23px',
              color: CARD_COLORS.inkSecondary,
            }}
          >
            {locale === 'es'
              ? 'Spotify no etiquetó géneros en este CSV.'
              : 'Spotify did not tag genres in this CSV.'}
          </p>
        )}
      </div>

      {/* Peak Month / AI Note Footer Strip */}
      <div
        style={{
          borderLeft: `4px solid ${CARD_COLORS.brass}`,
          backgroundColor: CARD_COLORS.surface,
          padding: '26px 32px',
        }}
      >
        <p
          style={{
            margin: 0,
            fontFamily: CARD_FONTS.mono,
            fontSize: '17px',
            letterSpacing: '0.16em',
            color: CARD_COLORS.brass,
            textTransform: 'uppercase',
          }}
        >
          {archiveCard.peakMonth
            ? locale === 'es'
              ? `PICO HISTÓRICO · ${formatYearMonthLabel(archiveCard.peakMonth.yearMonth, locale).toUpperCase()} · ${formatInteger(archiveCard.peakMonth.count, locale)} PISTAS`
              : `ARCHIVE PEAK · ${formatYearMonthLabel(archiveCard.peakMonth.yearMonth, locale).toUpperCase()} · ${formatInteger(archiveCard.peakMonth.count, locale)} TRACKS`
            : locale === 'es'
              ? 'NOTA DE ARCHIVO'
              : 'ARCHIVE NOTE'}
        </p>
        <p
          style={{
            margin: '10px 0 0 0',
            fontFamily: CARD_FONTS.sans,
            fontSize: '25px',
            lineHeight: 1.44,
            color: CARD_COLORS.inkPrimary,
          }}
        >
          {aiChapter
            ? aiChapter.topArtistTake
            : archiveCard.topArtists[0]
              ? locale === 'es'
                ? `${archiveCard.topArtists[0].name} lidera tu biblioteca con ${formatInteger(archiveCard.topArtists[0].trackCount, locale)} pistas (${formatPercent(archiveCard.topArtists[0].shareOfTracks, locale)} del total).`
                : `${archiveCard.topArtists[0].name} leads your library with ${formatInteger(archiveCard.topArtists[0].trackCount, locale)} tracks (${formatPercent(archiveCard.topArtists[0].shareOfTracks, locale)} of total).`
              : locale === 'es'
                ? 'Biblioteca procesada íntegramente en tu navegador.'
                : 'Library processed entirely in your browser.'}
        </p>
      </div>
    </ShareCardFrame>
  );
}
