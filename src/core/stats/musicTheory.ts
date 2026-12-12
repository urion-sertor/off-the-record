import type { LocalizedText } from '../parser';
import type { ValenceEnergyQuadrant } from './types';

const PITCH_CLASS_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;

const PITCH_CLASS_NAMES_ES = [
  'Do',
  'Do#',
  'Re',
  'Re#',
  'Mi',
  'Fa',
  'Fa#',
  'Sol',
  'Sol#',
  'La',
  'La#',
  'Si',
] as const;

export const QUADRANT_LABELS: Record<ValenceEnergyQuadrant, LocalizedText> = {
  euphoria: { es: 'Euforia', en: 'Euphoria' },
  tension: { es: 'Tensión', en: 'Tension' },
  calm: { es: 'Calma', en: 'Calm' },
  melancholy: { es: 'Melancolía', en: 'Melancholy' },
};

export function classifyValenceEnergyQuadrant(
  valence: number,
  energy: number,
): ValenceEnergyQuadrant {
  if (valence >= 0.5 && energy >= 0.5) return 'euphoria';
  if (valence < 0.5 && energy >= 0.5) return 'tension';
  if (valence >= 0.5 && energy < 0.5) return 'calm';
  return 'melancholy';
}

export function isValidPitchClass(pitchClass: number | null): pitchClass is number {
  return pitchClass !== null && Number.isInteger(pitchClass) && pitchClass >= 0 && pitchClass <= 11;
}

export function isValidMode(mode: number | null): mode is 0 | 1 {
  return mode === 0 || mode === 1;
}

export function formatPitchClassName(pitchClass: number): string {
  return PITCH_CLASS_NAMES[pitchClass] ?? '?';
}

export function formatKeyModeLabel(
  pitchClass: number,
  mode: number | null,
  locale: 'es' | 'en',
): string {
  if (!isValidPitchClass(pitchClass)) {
    return locale === 'es' ? 'Desconocida' : 'Unknown';
  }
  if (locale === 'es') {
    const note = PITCH_CLASS_NAMES_ES[pitchClass] ?? formatPitchClassName(pitchClass);
    if (mode === 1) return `${note} mayor`;
    if (mode === 0) return `${note} menor`;
    return note;
  }
  const note = formatPitchClassName(pitchClass);
  if (mode === 1) return `${note} Major`;
  if (mode === 0) return `${note} Minor`;
  return note;
}

export function formatShortKeyModeLabel(pitchClass: number, mode: 0 | 1): string {
  const note = formatPitchClassName(pitchClass);
  return mode === 1 ? `${note} maj` : `${note} min`;
}
