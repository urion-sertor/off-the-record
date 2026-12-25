import { describe, expect, it } from 'vitest';
import { parseExportifyCsv, type ParsedDataset } from '../../../src/core/parser';
import {
  analyzeLibrary,
  computeBpmDistribution,
  computeLoudnessDistribution,
  extractQuadrantPoints,
  resolveTracksForRole,
} from '../../../src/core/stats';

const HEADER = [
  'Track URI',
  'ISRC',
  'Track Name',
  'Album Name',
  'Artist Name(s)',
  'Release Date',
  'Duration (ms)',
  'Popularity',
  'Explicit',
  'Added By',
  'Added At',
  'Genres',
  'Record Label',
  'Danceability',
  'Energy',
  'Key',
  'Loudness',
  'Mode',
  'Speechiness',
  'Acousticness',
  'Instrumentalness',
  'Liveness',
  'Valence',
  'Tempo',
  'Time Signature',
].join(',');

function parseRequired(csvText: string, name: string, role: ParsedDataset['role']): ParsedDataset {
  const result = parseExportifyCsv({ csvText, name, role });
  if (!result.ok) {
    throw new Error(`Unexpected parse failure: ${result.error.message.en}`);
  }
  return result.dataset;
}

describe('visualSeries pure stats helpers', () => {
  it('groups positive tempos into musical BPM bands while ignoring null and <= 0 tempos', () => {
    const csv = [
      HEADER,
      'spotify:track:1,I1,Ballad,A,Art1,2020,180000,50,false,,2024-01-01T00:00:00Z,pop,L,0.5,0.4,0,-7,1,0.03,0.4,0,0.1,0.3,72,4',
      'spotify:track:2,I2,Groove,A,Art1,2020,180000,50,false,,2024-01-01T00:00:00Z,pop,L,0.7,0.6,0,-6,1,0.04,0.2,0,0.1,0.6,96,4',
      'spotify:track:3,I3,House,A,Art1,2020,180000,50,false,,2024-01-01T00:00:00Z,pop,L,0.8,0.8,0,-5,1,0.05,0.1,0,0.1,0.7,124,4',
      'spotify:track:4,I4,DnB,A,Art1,2020,180000,50,false,,2024-01-01T00:00:00Z,pop,L,0.6,0.9,0,-4,0,0.06,0.05,0,0.1,0.4,174,4',
      'spotify:track:5,I5,Skit,A,Art1,2020,30000,10,false,,2024-01-01T00:00:00Z,,L,0.5,0.2,0,-12,0,0.9,0.5,0,0.1,0.2,0,4',
      'spotify:track:6,I6,NoTempo,A,Art1,2020,180000,40,false,,2024-01-01T00:00:00Z,,L,0.5,0.5,0,-6,1,0.05,0.2,0,0.1,0.5,,4',
    ].join('\n');

    const dataset = parseRequired(csv, 'tempo.csv', 'primary');
    const bins = computeBpmDistribution(dataset.tracks);

    expect(bins.map((b) => [b.label, b.count])).toEqual([
      ['<80', 1],
      ['80-99', 1],
      ['100-119', 0],
      ['120-139', 1],
      ['140-159', 0],
      ['160+', 1],
    ]);

    const ratioSum = bins.reduce((sum, bin) => sum + bin.ratio, 0);
    expect(ratioSum).toBeCloseTo(1, 5);
    expect(bins[0]?.ratio).toBeCloseTo(0.25, 5);
  });

  it('extracts classified Valence x Energy scatter points and deterministically samples large sets', () => {
    const rows = [HEADER];
    for (let i = 0; i < 12; i++) {
      const valence = i % 2 === 0 ? 0.8 : 0.2;
      const energy = i < 6 ? 0.85 : 0.25;
      rows.push(
        `spotify:track:${i},I${i},Track ${i},Alb,Art ${i},2023,180000,60,false,,2024-01-01T00:00:00Z,pop,L,0.6,${energy},0,-6,1,0.04,0.2,0,0.1,${valence},120,4`,
      );
    }
    // Missing valence should be excluded
    rows.push(
      'spotify:track:missing,Im,Missing,Alb,Art,2023,180000,60,false,,2024-01-01T00:00:00Z,pop,L,0.6,0.5,0,-6,1,0.04,0.2,0,0.1,,120,4',
    );

    const dataset = parseRequired(rows.join('\n'), 'scatter.csv', 'primary');
    const full = extractQuadrantPoints(dataset.tracks, 50);
    expect(full.totalClassified).toBe(12);
    expect(full.isSampled).toBe(false);
    expect(full.points.length).toBe(12);
    expect(full.points[0]?.quadrant).toBe('euphoria');
    expect(full.points[1]?.quadrant).toBe('tension');

    const sampled = extractQuadrantPoints(dataset.tracks, 5);
    expect(sampled.totalClassified).toBe(12);
    expect(sampled.isSampled).toBe(true);
    expect(sampled.points.length).toBe(5);
    expect(sampled.points[0]?.trackUri).toBe('spotify:track:0');
    expect(sampled.points[4]?.trackUri).toBe('spotify:track:11');

    // Edge case: maxPoints = 1 must not divide by zero
    const singlePoint = extractQuadrantPoints(dataset.tracks, 1);
    expect(singlePoint.totalClassified).toBe(12);
    expect(singlePoint.isSampled).toBe(true);
    expect(singlePoint.points).toHaveLength(1);
    expect(singlePoint.points[0]?.trackUri).toBe('spotify:track:0');
  });

  it('resolves exact spotlight tracks for primary and global roles', () => {
    const primaryCsv = [
      HEADER,
      'spotify:track:p1,I1,Top One,A,Art1,2024,180000,80,false,,1970-01-01T00:00:00Z,pop,L,0.7,0.8,0,-5,1,0.05,0.1,0,0.1,0.7,120,4',
    ].join('\n');
    const likedCsv = [
      HEADER,
      'spotify:track:l1,I2,Liked One,B,Art2,2021,200000,50,false,,2023-05-01T00:00:00Z,rock,L,0.5,0.6,2,-7,0,0.04,0.3,0,0.1,0.4,105,4',
    ].join('\n');

    const primary = parseRequired(primaryCsv, 'top.csv', 'primary');
    const liked = parseRequired(likedCsv, 'liked.csv', 'liked_songs');
    const res = analyzeLibrary([primary, liked]);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(resolveTracksForRole(res.analysis, 'primary', primary.id)).toHaveLength(1);
    expect(resolveTracksForRole(res.analysis, 'primary', primary.id)[0]?.trackName).toBe('Top One');
    expect(resolveTracksForRole(res.analysis, 'global')).toHaveLength(2);
  });

  it('groups mastering loudness (dB) into clean studio bins while excluding null values', () => {
    const csv = [
      HEADER,
      'spotify:track:1,I1,Orchestral,A,Art1,2020,180000,50,false,,2024-01-01T00:00:00Z,pop,L,0.5,0.4,0,-16.4,1,0.03,0.4,0,0.1,0.3,90,4',
      'spotify:track:2,I2,Warm,A,Art1,2020,180000,50,false,,2024-01-01T00:00:00Z,pop,L,0.7,0.6,0,-11.5,1,0.04,0.2,0,0.1,0.6,100,4',
      'spotify:track:3,I3,Balanced,A,Art1,2020,180000,50,false,,2024-01-01T00:00:00Z,pop,L,0.8,0.8,0,-8.1,1,0.05,0.1,0,0.1,0.7,120,4',
      'spotify:track:4,I4,Punchy,A,Art1,2020,180000,50,false,,2024-01-01T00:00:00Z,pop,L,0.6,0.9,0,-6.0,0,0.06,0.05,0,0.1,0.4,125,4',
      'spotify:track:5,I5,Loud,A,Art1,2020,180000,50,false,,2024-01-01T00:00:00Z,pop,L,0.6,0.9,0,-4.2,0,0.06,0.05,0,0.1,0.4,130,4',
      'spotify:track:6,I6,Brickwall,A,Art1,2020,180000,50,false,,2024-01-01T00:00:00Z,pop,L,0.6,0.95,0,-2.1,0,0.06,0.05,0,0.1,0.4,140,4',
      'spotify:track:7,I7,MissingDb,A,Art1,2020,180000,50,false,,2024-01-01T00:00:00Z,pop,L,0.6,0.5,0,,1,0.04,0.2,0,0.1,0.5,110,4',
    ].join('\n');

    const dataset = parseRequired(csv, 'loudness.csv', 'primary');
    const bins = computeLoudnessDistribution(dataset.tracks);

    expect(bins.map((b) => [b.label, b.count])).toEqual([
      ['<-14', 1],
      ['-14..-10', 1],
      ['-10..-7', 1],
      ['-7..-5', 1],
      ['-5..-3', 1],
      ['>-3', 1],
    ]);

    const ratioSum = bins.reduce((sum, bin) => sum + bin.ratio, 0);
    expect(ratioSum).toBeCloseTo(1, 5);
    expect(computeLoudnessDistribution([]).every((b) => b.count === 0 && b.ratio === 0)).toBe(true);
  });
});
