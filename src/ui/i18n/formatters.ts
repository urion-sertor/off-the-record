import type { Locale } from '../../core/stories';

function intlTag(locale: Locale): string {
  return locale === 'es' ? 'es-ES' : 'en-US';
}

export function formatInteger(value: number, locale: Locale): string {
  return new Intl.NumberFormat(intlTag(locale), {
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

export function formatDecimal(value: number, locale: Locale, decimals = 1): string {
  return new Intl.NumberFormat(intlTag(locale), {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatPercent(ratio: number, locale: Locale, decimals = 0): string {
  return new Intl.NumberFormat(intlTag(locale), {
    style: 'percent',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(ratio);
}

export function formatSignedDelta(
  value: number,
  locale: Locale,
  decimals = 1,
  suffix = '',
): string {
  const sign = value > 0 ? '+' : value < 0 ? '−' : '';
  const absFormatted = formatDecimal(Math.abs(value), locale, decimals);
  return `${sign}${absFormatted}${suffix}`;
}

export function formatSignedPercentagePoints(
  ratioDelta: number,
  locale: Locale,
  decimals = 0,
): string {
  const pts = ratioDelta * 100;
  const sign = pts > 0 ? '+' : pts < 0 ? '−' : '';
  const formatted = formatDecimal(Math.abs(pts), locale, decimals);
  return `${sign}${formatted} pp`;
}

export function formatDurationReadable(totalMs: number, locale: Locale): string {
  const totalMinutes = Math.round(totalMs / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) {
    return `${formatInteger(minutes, locale)} min`;
  }
  return locale === 'es'
    ? `${formatInteger(hours, locale)} h ${formatInteger(minutes, locale)} min`
    : `${formatInteger(hours, locale)}h ${formatInteger(minutes, locale)}m`;
}

export function formatYearMonthLabel(yearMonth: string, locale: Locale): string {
  const [yearPart, monthPart] = yearMonth.split('-');
  const year = Number.parseInt(yearPart ?? '', 10);
  const month = Number.parseInt(monthPart ?? '', 10);
  if (!Number.isFinite(year) || !Number.isFinite(month) || month < 1 || month > 12) {
    return yearMonth;
  }

  const date = new Date(Date.UTC(year, month - 1, 15));
  return new Intl.DateTimeFormat(intlTag(locale), {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function formatBpm(value: number | null, locale: Locale): string {
  if (value === null) return '—';
  return `${formatDecimal(value, locale, 1)} BPM`;
}

export function formatDb(value: number | null, locale: Locale): string {
  if (value === null) return '—';
  return `${formatDecimal(value, locale, 1)} dB`;
}

export function formatArtistsList(artists: readonly string[], locale: Locale): string {
  if (artists.length === 0) {
    return locale === 'es' ? 'Artista desconocido' : 'Unknown artist';
  }
  return artists.join(', ');
}
