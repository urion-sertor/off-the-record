import { useId, type ReactNode } from 'react';
import type { Locale } from '../../core/stories';
import { CARD_COLORS, CARD_FONTS } from './cardTokens';

interface ShareCardFrameProps {
  indexLabel: string;
  sectionLabel: string;
  isAiMode: boolean;
  locale: Locale;
  accentMood?: 'vermilion' | 'brass';
  children: ReactNode;
}

export function ShareCardFrame({
  indexLabel,
  sectionLabel,
  isAiMode,
  locale,
  accentMood = 'vermilion',
  children,
}: ShareCardFrameProps) {
  const reactId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const gradientId = `card-glow-${reactId}`;
  const editionYear = new Date().getFullYear();
  const modeTag = isAiMode
    ? locale === 'es'
      ? 'MODO IA'
      : 'AI MODE'
    : locale === 'es'
      ? 'MODO BASE'
      : 'BASE MODE';

  const glowColor = accentMood === 'brass' ? CARD_COLORS.brass : CARD_COLORS.vermilion;

  return (
    <div
      style={{
        position: 'relative',
        width: '1080px',
        height: '1920px',
        backgroundColor: CARD_COLORS.canvas,
        color: CARD_COLORS.inkPrimary,
        fontFamily: CARD_FONTS.sans,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '108px 84px 104px 84px',
        boxSizing: 'border-box',
      }}
    >
      {/* Subtle analog studio background atmosphere + concentric vinyl grooves */}
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
        }}
      >
        <defs>
          <radialGradient id={gradientId} cx="85%" cy="14%" r="62%">
            <stop offset="0%" stopColor={glowColor} stopOpacity="0.14" />
            <stop offset="55%" stopColor={glowColor} stopOpacity="0.03" />
            <stop offset="100%" stopColor={CARD_COLORS.canvas} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1080" height="1920" fill={`url(#${gradientId})`} />
        <g fill="none" stroke={CARD_COLORS.hairline} strokeWidth="1.25" opacity="0.5">
          <circle cx="960" cy="220" r="240" />
          <circle cx="960" cy="220" r="340" />
          <circle cx="960" cy="220" r="440" />
          <circle cx="960" cy="220" r="540" />
          <circle cx="960" cy="220" r="640" />
        </g>
        <g fill="none" stroke={CARD_COLORS.hairline} strokeWidth="1" opacity="0.32">
          <circle cx="110" cy="1720" r="260" />
          <circle cx="110" cy="1720" r="360" />
        </g>
      </svg>

      {/* Top Editorial Masthead (inside >= 108px safe top zone) */}
      <div style={{ position: 'relative', zIndex: 1 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingBottom: '26px',
            borderBottom: `1.5px solid ${CARD_COLORS.hairline}`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="10" stroke={CARD_COLORS.vermilion} strokeWidth="1.75" />
              <circle cx="12" cy="12" r="5.5" stroke={CARD_COLORS.vermilion} strokeWidth="1.2" opacity="0.65" />
              <circle cx="12" cy="12" r="2.2" fill={CARD_COLORS.vermilion} />
            </svg>
            <span
              style={{
                fontFamily: CARD_FONTS.mono,
                fontSize: '21px',
                fontWeight: 500,
                letterSpacing: '0.22em',
                color: CARD_COLORS.inkPrimary,
              }}
            >
              OFF THE RECORD
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              fontFamily: CARD_FONTS.mono,
              fontSize: '19px',
              letterSpacing: '0.16em',
              color: CARD_COLORS.inkSecondary,
            }}
          >
            <span style={{ color: CARD_COLORS.brass }}>{indexLabel}</span>
            <span style={{ color: CARD_COLORS.inkMuted }}>·</span>
            <span>{sectionLabel}</span>
          </div>
        </div>
      </div>

      {/* Main Content Body */}
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          paddingTop: '44px',
          paddingBottom: '44px',
          minHeight: 0,
        }}
      >
        {children}
      </div>

      {/* Bottom Colophon Footer (inside >= 104px safe bottom zone) */}
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: '26px',
          borderTop: `1.5px solid ${CARD_COLORS.hairline}`,
          fontFamily: CARD_FONTS.mono,
          fontSize: '18px',
          letterSpacing: '0.16em',
          color: CARD_COLORS.inkSecondary,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <span style={{ color: CARD_COLORS.inkPrimary }}>OFF THE RECORD</span>
          <span style={{ color: CARD_COLORS.inkMuted }}>·</span>
          <span>
            {locale === 'es' ? `EDICIÓN ${editionYear}` : `${editionYear} EDITION`}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <span
            style={{
              color: isAiMode ? CARD_COLORS.vermilion : CARD_COLORS.inkPrimary,
            }}
          >
            {modeTag}
          </span>
          <span style={{ color: CARD_COLORS.inkMuted }}>·</span>
          <span>{locale === 'es' ? 'DATOS VERIFICADOS' : 'VERIFIED DATA'}</span>
        </div>
      </div>
    </div>
  );
}
