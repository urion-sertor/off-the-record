import { getFontEmbedCSS, toPng } from 'html-to-image';

export const SHARE_CARD_WIDTH = 1080;
export const SHARE_CARD_HEIGHT = 1920;

let cachedFontEmbedCss: string | null = null;

const REQUIRED_FONT_SPECS = [
  '400 48px "Fraunces"',
  'italic 400 48px "Fraunces"',
  '500 48px "Fraunces"',
  '600 48px "Fraunces"',
  '400 28px "Plus Jakarta Sans"',
  '500 28px "Plus Jakarta Sans"',
  '600 28px "Plus Jakarta Sans"',
  '400 24px "JetBrains Mono"',
  '500 24px "JetBrains Mono"',
] as const;

export async function ensureCardFontsReady(): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) {
    return;
  }

  await document.fonts.ready;
  await Promise.allSettled(REQUIRED_FONT_SPECS.map((spec) => document.fonts.load(spec)));
  await document.fonts.ready;
}

function waitForPaintFrames(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });
}

export function sanitizePngFileSlug(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function renderCardElementToPngDataUrl(element: HTMLElement): Promise<string> {
  await ensureCardFontsReady();
  await waitForPaintFrames();

  if (cachedFontEmbedCss === null) {
    cachedFontEmbedCss = await getFontEmbedCSS(element, {
      preferredFontFormat: 'woff2',
    });
  }

  const options = {
    width: SHARE_CARD_WIDTH,
    height: SHARE_CARD_HEIGHT,
    canvasWidth: SHARE_CARD_WIDTH,
    canvasHeight: SHARE_CARD_HEIGHT,
    pixelRatio: 1,
    skipAutoScale: true,
    cacheBust: false,
    preferredFontFormat: 'woff2' as const,
    fontEmbedCSS: cachedFontEmbedCss,
    backgroundColor: '#0D0C0B',
    style: {
      transform: 'none',
      transformOrigin: 'top left',
      margin: '0',
    },
  };

  return toPng(element, options);
}

export function triggerPngDownload(dataUrl: string, filename: string): void {
  const safeName = filename.endsWith('.png') ? filename : `${filename}.png`;
  const link = document.createElement('a');
  link.download = safeName;
  link.href = dataUrl;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function exportCardElementAsPng(
  element: HTMLElement,
  filename: string,
): Promise<string> {
  const dataUrl = await renderCardElementToPngDataUrl(element);
  triggerPngDownload(dataUrl, filename);
  return dataUrl;
}
