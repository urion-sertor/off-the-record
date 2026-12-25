import type { ParsedTrack } from '../parser';
import { classifyValenceEnergyQuadrant } from './musicTheory';
import type { LibraryAnalysis, ProfileRole, ValenceEnergyQuadrant } from './types';

export interface BpmBin {
  label: string;
  min: number;
  max: number | null;
  count: number;
  ratio: number;
}

export interface LoudnessBin {
  label: string;
  min: number | null;
  max: number | null;
  count: number;
  ratio: number;
}

export interface QuadrantTrackPoint {
  trackUri: string;
  trackName: string;
  primaryArtist: string;
  artists: string[];
  valence: number;
  energy: number;
  tempo: number | null;
  popularity: number | null;
  quadrant: ValenceEnergyQuadrant;
}

const BPM_BANDS: ReadonlyArray<{ label: string; min: number; max: number | null }> = [
  { label: '<80', min: 0, max: 80 },
  { label: '80-99', min: 80, max: 100 },
  { label: '100-119', min: 100, max: 120 },
  { label: '120-139', min: 120, max: 140 },
  { label: '140-159', min: 140, max: 160 },
  { label: '160+', min: 160, max: null },
];

export function computeBpmDistribution(tracks: readonly ParsedTrack[]): BpmBin[] {
  const bins: BpmBin[] = BPM_BANDS.map((band) => ({
    label: band.label,
    min: band.min,
    max: band.max,
    count: 0,
    ratio: 0,
  }));

  let validTempoCount = 0;

  for (const track of tracks) {
    const tempo = track.features.tempo;
    if (tempo === null || !Number.isFinite(tempo) || tempo <= 0) {
      continue;
    }

    validTempoCount++;

    for (const bin of bins) {
      const aboveMin = tempo >= bin.min;
      const belowMax = bin.max === null || tempo < bin.max;
      if (aboveMin && belowMax) {
        bin.count++;
        break;
      }
    }
  }

  for (const bin of bins) {
    bin.ratio = validTempoCount > 0 ? bin.count / validTempoCount : 0;
  }

  return bins;
}

const LOUDNESS_BANDS: ReadonlyArray<{ label: string; min: number | null; max: number | null }> = [
  { label: '<-14', min: null, max: -14 },
  { label: '-14..-10', min: -14, max: -10 },
  { label: '-10..-7', min: -10, max: -7 },
  { label: '-7..-5', min: -7, max: -5 },
  { label: '-5..-3', min: -5, max: -3 },
  { label: '>-3', min: -3, max: null },
];

export function computeLoudnessDistribution(tracks: readonly ParsedTrack[]): LoudnessBin[] {
  const bins: LoudnessBin[] = LOUDNESS_BANDS.map((band) => ({
    label: band.label,
    min: band.min,
    max: band.max,
    count: 0,
    ratio: 0,
  }));

  let validLoudnessCount = 0;

  for (const track of tracks) {
    const loudness = track.features.loudness;
    if (loudness === null || !Number.isFinite(loudness)) {
      continue;
    }

    validLoudnessCount++;

    for (const bin of bins) {
      const aboveMin = bin.min === null || loudness >= bin.min;
      const belowMax = bin.max === null || loudness < bin.max;
      if (aboveMin && belowMax) {
        bin.count++;
        break;
      }
    }
  }

  for (const bin of bins) {
    bin.ratio = validLoudnessCount > 0 ? bin.count / validLoudnessCount : 0;
  }

  return bins;
}

export function resolveTracksForRole(
  analysis: LibraryAnalysis,
  role: ProfileRole,
  datasetId?: string,
): readonly ParsedTrack[] {
  if (role === 'global') {
    return analysis.globalTracks;
  }

  if (datasetId) {
    const exact = analysis.datasets.find((dataset) => dataset.id === datasetId);
    if (exact) return exact.tracks;
  }

  const byRole = analysis.datasets.find((dataset) => dataset.role === role);
  if (byRole) return byRole.tracks;

  return analysis.globalTracks;
}

export function extractQuadrantPoints(
  tracks: readonly ParsedTrack[],
  maxPoints = 600,
): { points: QuadrantTrackPoint[]; totalClassified: number; isSampled: boolean } {
  const allPoints: QuadrantTrackPoint[] = [];

  for (const track of tracks) {
    const { valence, energy, tempo } = track.features;
    if (valence === null || energy === null) continue;
    if (!Number.isFinite(valence) || !Number.isFinite(energy)) continue;

    allPoints.push({
      trackUri: track.trackUri,
      trackName: track.trackName,
      primaryArtist: track.primaryArtist,
      artists: [...track.artists],
      valence: Math.max(0, Math.min(1, valence)),
      energy: Math.max(0, Math.min(1, energy)),
      tempo: tempo !== null && tempo > 0 ? tempo : null,
      popularity: track.popularity,
      quadrant: classifyValenceEnergyQuadrant(valence, energy),
    });
  }

  const limit = Math.max(1, maxPoints);
  if (allPoints.length <= limit) {
    return {
      points: allPoints,
      totalClassified: allPoints.length,
      isSampled: false,
    };
  }

  // Deterministic evenly-spaced sampling to keep large SVG scatter plots responsive.
  if (limit === 1) {
    return {
      points: [allPoints[0]!],
      totalClassified: allPoints.length,
      isSampled: true,
    };
  }
  const sampled: QuadrantTrackPoint[] = [];
  const step = (allPoints.length - 1) / (limit - 1);
  for (let i = 0; i < limit; i++) {
    const index = Math.round(i * step);
    const point = allPoints[index];
    if (point) sampled.push(point);
  }

  return {
    points: sampled,
    totalClassified: allPoints.length,
    isSampled: true,
  };
}
