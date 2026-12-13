import type { ParsedTrack } from '../parser';
import {
  classifyValenceEnergyQuadrant,
  type QuadrantTrackPoint,
  type ValenceEnergyQuadrant,
} from '../stats';
import type { QuadrantDensityCell, QuadrantDensityGrid } from './types';

export interface QuadrantDensityOptions {
  gridSize?: number;
  xMin?: number;
  xMax?: number;
  yMin?: number;
  yMax?: number;
}

export function computeQuadrantDensityGrid(
  tracks: readonly ParsedTrack[],
  options: QuadrantDensityOptions = {},
): QuadrantDensityGrid {
  const gridSize = Math.max(2, Math.min(20, Math.round(options.gridSize ?? 10)));
  const xMin = options.xMin ?? 0;
  const xMax = options.xMax ?? 1;
  const yMin = options.yMin ?? 0;
  const yMax = options.yMax ?? 1;

  const spanX = Math.max(1e-6, xMax - xMin);
  const spanY = Math.max(1e-6, yMax - yMin);

  const counts = new Int32Array(gridSize * gridSize);
  let totalInBounds = 0;

  for (const track of tracks) {
    const { valence, energy } = track.features;
    if (valence === null || energy === null) continue;
    if (!Number.isFinite(valence) || !Number.isFinite(energy)) continue;

    const v = Math.max(0, Math.min(1, valence));
    const e = Math.max(0, Math.min(1, energy));
    if (v < xMin || v > xMax || e < yMin || e > yMax) continue;

    const col = Math.min(gridSize - 1, Math.max(0, Math.floor(((v - xMin) / spanX) * gridSize)));
    const row = Math.min(gridSize - 1, Math.max(0, Math.floor(((e - yMin) / spanY) * gridSize)));
    const idx = row * gridSize + col;
    counts[idx] = (counts[idx] ?? 0) + 1;
    totalInBounds++;
  }

  let maxCellCount = 0;
  for (let i = 0; i < counts.length; i++) {
    const c = counts[i] ?? 0;
    if (c > maxCellCount) maxCellCount = c;
  }

  const cells: QuadrantDensityCell[] = [];
  const stepX = spanX / gridSize;
  const stepY = spanY / gridSize;

  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      const count = counts[row * gridSize + col] ?? 0;
      if (count <= 0) continue;
      cells.push({
        col,
        row,
        x0: xMin + col * stepX,
        x1: xMin + (col + 1) * stepX,
        y0: yMin + row * stepY,
        y1: yMin + (row + 1) * stepY,
        count,
        intensity: maxCellCount > 0 ? count / maxCellCount : 0,
      });
    }
  }

  return {
    gridSize,
    xMin,
    xMax,
    yMin,
    yMax,
    maxCellCount,
    totalInBounds,
    cells,
  };
}

function sampleEvenly<T>(items: readonly T[], count: number): T[] {
  if (count <= 0 || items.length === 0) return [];
  if (items.length <= count) return [...items];
  if (count === 1) return [items[Math.floor(items.length / 2)]!];

  const sampled: T[] = [];
  const step = (items.length - 1) / (count - 1);
  for (let i = 0; i < count; i++) {
    const item = items[Math.round(i * step)];
    if (item !== undefined) sampled.push(item);
  }
  return sampled;
}

export function extractStratifiedQuadrantPoints(
  tracks: readonly ParsedTrack[],
  maxPoints = 100,
): { points: QuadrantTrackPoint[]; totalClassified: number; isSampled: boolean } {
  const buckets: Record<ValenceEnergyQuadrant, QuadrantTrackPoint[]> = {
    euphoria: [],
    tension: [],
    calm: [],
    melancholy: [],
  };

  let totalClassified = 0;

  for (const track of tracks) {
    const { valence, energy, tempo } = track.features;
    if (valence === null || energy === null) continue;
    if (!Number.isFinite(valence) || !Number.isFinite(energy)) continue;

    const clampedV = Math.max(0, Math.min(1, valence));
    const clampedE = Math.max(0, Math.min(1, energy));
    const quadrant = classifyValenceEnergyQuadrant(clampedV, clampedE);

    buckets[quadrant].push({
      trackUri: track.trackUri,
      trackName: track.trackName,
      primaryArtist: track.primaryArtist,
      artists: [...track.artists],
      valence: clampedV,
      energy: clampedE,
      tempo: tempo !== null && tempo > 0 ? tempo : null,
      popularity: track.popularity,
      quadrant,
    });
    totalClassified++;
  }

  const limit = Math.max(4, maxPoints);
  if (totalClassified <= limit) {
    return {
      points: [
        ...buckets.tension,
        ...buckets.euphoria,
        ...buckets.melancholy,
        ...buckets.calm,
      ],
      totalClassified,
      isSampled: false,
    };
  }

  const order: ValenceEnergyQuadrant[] = ['tension', 'euphoria', 'melancholy', 'calm'];
  const activeQuadrants = order.filter((q) => buckets[q].length > 0);
  const quotas: Record<ValenceEnergyQuadrant, number> = {
    tension: 0,
    euphoria: 0,
    melancholy: 0,
    calm: 0,
  };

  let remaining = limit;
  for (const q of activeQuadrants) {
    quotas[q] = 1;
    remaining--;
  }

  if (remaining > 0) {
    const rawShares = activeQuadrants.map((q) => ({
      q,
      extra: Math.min(
        buckets[q].length - 1,
        Math.floor((buckets[q].length / totalClassified) * remaining),
      ),
    }));
    for (const item of rawShares) {
      quotas[item.q] += item.extra;
      remaining -= item.extra;
    }

    let guard = 0;
    while (remaining > 0 && guard < 16) {
      guard++;
      let progressed = false;
      for (const q of activeQuadrants) {
        if (remaining <= 0) break;
        if (quotas[q] < buckets[q].length) {
          quotas[q]++;
          remaining--;
          progressed = true;
        }
      }
      if (!progressed) break;
    }
  }

  const sampled: QuadrantTrackPoint[] = [];
  for (const q of order) {
    if (quotas[q] <= 0) continue;
    const sortedBucket = [...buckets[q]].sort(
      (a, b) => (b.popularity ?? -1) - (a.popularity ?? -1) || a.trackUri.localeCompare(b.trackUri),
    );
    sampled.push(...sampleEvenly(sortedBucket, quotas[q]));
  }

  return {
    points: sampled,
    totalClassified,
    isSampled: true,
  };
}
