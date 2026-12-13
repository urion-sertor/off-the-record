import type { ParsedTrack } from '../parser';
import {
  classifyValenceEnergyQuadrant,
  type QuadrantTrackPoint,
  type ValenceEnergyQuadrant,
} from '../stats';
import { buildAlbumKey } from './explorerAlbums';
import type {
  QuadrantArtistBubble,
  QuadrantArtistBubblesResult,
  QuadrantDensityCell,
  QuadrantDensityGrid,
} from './types';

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

export interface QuadrantArtistBubblesOptions {
  maxArtists?: number;
  minTracks?: number;
  quadrantFilter?: ValenceEnergyQuadrant | null;
}

export function computeQuadrantArtistBubbles(
  tracks: readonly ParsedTrack[],
  options: QuadrantArtistBubblesOptions = {},
): QuadrantArtistBubblesResult {
  const maxArtists = Math.max(1, options.maxArtists ?? 35);
  const requestedMinTracks = Math.max(1, options.minTracks ?? 2);
  const quadrantFilter = options.quadrantFilter ?? null;

  const artistMap = new Map<
    string,
    {
      trackCount: number;
      classifiedCount: number;
      valenceSum: number;
      energySum: number;
      tempoSum: number;
      tempoCount: number;
      popSum: number;
      popCount: number;
      loudSum: number;
      loudCount: number;
      albumKeys: Set<string>;
      topTrackName: string | null;
      topTrackPopularity: number | null;
    }
  >();

  for (const track of tracks) {
    const uniqueArtists = new Set(track.artists);
    const { valence, energy, tempo, loudness } = track.features;
    const hasCoords =
      valence !== null &&
      energy !== null &&
      Number.isFinite(valence) &&
      Number.isFinite(energy);
    const clampedV = hasCoords ? Math.max(0, Math.min(1, valence)) : 0;
    const clampedE = hasCoords ? Math.max(0, Math.min(1, energy)) : 0;
    const hasTempo = tempo !== null && Number.isFinite(tempo) && tempo > 0;
    const hasPop = track.popularity !== null && Number.isFinite(track.popularity);
    const hasLoud = loudness !== null && Number.isFinite(loudness);
    const albumKey =
      track.albumName.trim().length > 0
        ? buildAlbumKey(track.albumName, track.releaseDateRaw)
        : null;

    for (const artist of uniqueArtists) {
      if (!artist) continue;
      let entry = artistMap.get(artist);
      if (!entry) {
        entry = {
          trackCount: 0,
          classifiedCount: 0,
          valenceSum: 0,
          energySum: 0,
          tempoSum: 0,
          tempoCount: 0,
          popSum: 0,
          popCount: 0,
          loudSum: 0,
          loudCount: 0,
          albumKeys: new Set<string>(),
          topTrackName: null,
          topTrackPopularity: null,
        };
        artistMap.set(artist, entry);
      }

      entry.trackCount++;
      if (hasCoords) {
        entry.classifiedCount++;
        entry.valenceSum += clampedV;
        entry.energySum += clampedE;
      }
      if (hasTempo) {
        entry.tempoSum += tempo;
        entry.tempoCount++;
      }
      if (hasPop) {
        entry.popSum += track.popularity!;
        entry.popCount++;
      }
      if (hasLoud) {
        entry.loudSum += loudness;
        entry.loudCount++;
      }
      if (albumKey !== null) {
        entry.albumKeys.add(albumKey);
      }

      if (
        entry.topTrackName === null ||
        (hasPop &&
          (entry.topTrackPopularity === null || track.popularity! > entry.topTrackPopularity))
      ) {
        entry.topTrackName = track.trackName;
        entry.topTrackPopularity = hasPop ? track.popularity : entry.topTrackPopularity;
      }
    }
  }

  const allCandidates: QuadrantArtistBubble[] = [];
  for (const [name, info] of artistMap.entries()) {
    if (info.classifiedCount === 0) continue;
    const meanValence = info.valenceSum / info.classifiedCount;
    const meanEnergy = info.energySum / info.classifiedCount;
    const quadrant = classifyValenceEnergyQuadrant(meanValence, meanEnergy);

    if (quadrantFilter !== null && quadrant !== quadrantFilter) {
      continue;
    }

    allCandidates.push({
      name,
      trackCount: info.trackCount,
      classifiedCount: info.classifiedCount,
      valence: meanValence,
      energy: meanEnergy,
      quadrant,
      meanTempo: info.tempoCount > 0 ? info.tempoSum / info.tempoCount : null,
      meanPopularity: info.popCount > 0 ? info.popSum / info.popCount : null,
      meanLoudness: info.loudCount > 0 ? info.loudSum / info.loudCount : null,
      albumCount: info.albumKeys.size,
      topTrackName: info.topTrackName,
      topTrackPopularity: info.topTrackPopularity,
    });
  }

  const multiCandidates = allCandidates.filter((a) => a.classifiedCount >= requestedMinTracks);
  const useFallbackMin = requestedMinTracks > 1 && multiCandidates.length < 4;
  const qualified = useFallbackMin ? allCandidates : multiCandidates;
  const minTracksUsed = useFallbackMin ? 1 : requestedMinTracks;

  qualified.sort(
    (a, b) =>
      b.trackCount - a.trackCount ||
      (b.meanPopularity ?? -1) - (a.meanPopularity ?? -1) ||
      a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }),
  );

  const bubbles = qualified.slice(0, maxArtists);

  return {
    bubbles,
    totalQualified: qualified.length,
    minTracksUsed,
    isCapped: qualified.length > maxArtists,
  };
}
