import type { AiContradictionSpectrum } from '../ai';
import type { LibraryAnalysis, ValenceEnergyQuadrant } from '../stats';
import type { StoryExecution, StoryInsight } from '../stories';
import type { ExplorerNavigationPreset } from './types';

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function getSpotlightScopeId(analysis: LibraryAnalysis, story: StoryExecution): string {
  const role = story.byId.sonic_dna.sourceRole;
  if (role === 'global') return 'global';
  return analysis.datasets.find((dataset) => dataset.role === role)?.id ?? 'global';
}

export function resolveInsightExplorerPreset(
  insight: StoryInsight,
  analysis: LibraryAnalysis,
  story: StoryExecution,
): ExplorerNavigationPreset {
  const spotlightScope = getSpotlightScopeId(analysis, story);

  switch (insight.kind) {
    case 'popularity_split':
      return {
        tab: 'tracks',
        filters: {
          datasetScope: spotlightScope,
          popularityMax: 29,
        },
        sourceLabel: insight.title,
      };

    case 'quadrant_paradox':
      if (insight.id === 'quadrant-paradox-bright-minor') {
        return {
          tab: 'lab',
          filters: {
            datasetScope: spotlightScope,
            mode: 0,
          },
          sourceLabel: insight.title,
        };
      }
      return {
        tab: 'lab',
        filters: {
          datasetScope: spotlightScope,
          quadrant: 'tension',
        },
        sourceLabel: insight.title,
      };

    case 'sonic_signature': {
      const rawQuad = insight.evidence.dominantQuadrant;
      const quadrant: ValenceEnergyQuadrant | null =
        rawQuad === 'euphoria' ||
        rawQuad === 'tension' ||
        rawQuad === 'calm' ||
        rawQuad === 'melancholy'
          ? rawQuad
          : story.byId.sonic_dna.quadrants.dominantQuadrant;
      return {
        tab: 'lab',
        filters: {
          datasetScope: spotlightScope,
          quadrant,
        },
        sourceLabel: insight.title,
      };
    }

    case 'evolution_shift': {
      if (story.byId.the_evolution.mode === 'cross_dataset') {
        const topRisingGenre = story.byId.the_evolution.deltas?.genreShifts.rising[0]?.genre ?? null;
        return {
          tab: topRisingGenre ? 'tracks' : 'rankings',
          filters: {
            datasetScope: spotlightScope,
            genre: topRisingGenre,
          },
          sourceLabel: insight.title,
        };
      }
      const peakDecade =
        [...story.byId.the_evolution.decades].sort((a, b) => b.count - a.count)[0]?.decade ?? null;
      return {
        tab: 'lab',
        filters: {
          datasetScope: spotlightScope,
          decade: peakDecade,
        },
        sourceLabel: insight.title,
      };
    }

    case 'archive_habit':
      if (story.byId.the_archive.savedAlbumsCount > 0) {
        return {
          tab: 'albums',
          filters: { datasetScope: 'global' },
          albumFilterMode: 'saved',
          sourceLabel: insight.title,
        };
      }
      return {
        tab: 'tracks',
        filters: { datasetScope: 'global' },
        sourceLabel: insight.title,
      };

    case 'artist_concentration': {
      const evidenceArtist =
        typeof insight.evidence.topArtist === 'string' && insight.evidence.topArtist.length > 0
          ? insight.evidence.topArtist
          : (story.byId.sonic_dna.profile.topArtists[0]?.name ?? null);
      return {
        tab: 'tracks',
        filters: {
          datasetScope: spotlightScope,
          artist: evidenceArtist,
        },
        sourceLabel: insight.title,
      };
    }
  }
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchesWholePhrase(haystack: string, needle: string): boolean {
  if (needle.length < 3) return false;
  const pattern = new RegExp(`(?:^|[^a-z0-9])${escapeRegExp(needle)}(?:$|[^a-z0-9])`);
  return pattern.test(haystack);
}

export function resolveSpectrumExplorerPreset(
  spectrum: AiContradictionSpectrum,
  analysis: LibraryAnalysis,
  story: StoryExecution,
): ExplorerNavigationPreset {
  const spotlightScope = getSpotlightScopeId(analysis, story);
  const combined = normalizeText(
    `${spectrum.title} ${spectrum.leftPole} ${spectrum.rightPole} ${spectrum.take}`,
  );
  const label = { es: spectrum.title, en: spectrum.title };

  // 1. Direct match against top artists in spotlight or global library
  const candidateArtists = [
    ...story.byId.sonic_dna.profile.topArtists.slice(0, 12),
    ...analysis.global.topArtists.slice(0, 12),
  ];
  for (const artist of candidateArtists) {
    const normArtist = normalizeText(artist.name);
    if (matchesWholePhrase(combined, normArtist)) {
      return {
        tab: 'tracks',
        filters: {
          datasetScope: 'global',
          artist: artist.name,
        },
        sourceLabel: label,
      };
    }
  }

  // 2. Popularity / Underground vs Mainstream split
  if (
    /\b(underground|mainstream|estadio|sotano|basement|arena|popularidad|popularity|hit|oculto|niche)\b/.test(
      combined,
    )
  ) {
    const normLeft = normalizeText(spectrum.leftPole);
    const normRight = normalizeText(spectrum.rightPole);
    const rightIsUnderground = /\b(underground|sotano|basement|oculto|niche)\b/.test(normRight);
    const leftIsMainstream = /\b(mainstream|estadio|arena|hit)\b/.test(normLeft);
    const leanMainstream =
      rightIsUnderground || leftIsMainstream
        ? spectrum.balanceRatio <= 35
        : spectrum.balanceRatio >= 65;
    return {
      tab: 'tracks',
      filters: {
        datasetScope: spotlightScope,
        ...(leanMainstream ? { popularityMin: 70 } : { popularityMax: 29 }),
      },
      sourceLabel: label,
    };
  }

  // 3. Albums habit
  if (
    story.byId.the_archive.savedAlbumsCount > 0 &&
    /\b(album|albumes|disco|discos|lp|single|singles)\b/.test(combined)
  ) {
    return {
      tab: 'albums',
      filters: { datasetScope: 'global' },
      albumFilterMode: 'saved',
      sourceLabel: label,
    };
  }

  // 4. Explicit emotional quadrant mention
  const quadrantMatchers: Array<{ q: ValenceEnergyQuadrant; pattern: RegExp }> = [
    { q: 'tension', pattern: /\b(tension|voltaje|voltage|furia|oscuro|oscura|sombra|shadow)\b/ },
    { q: 'euphoria', pattern: /\b(euforia|euphoria|luminos|fiesta|bright)\b/ },
    { q: 'melancholy', pattern: /\b(melancolia|melancholy|triste|introspec|nostalgi)\b/ },
    { q: 'calm', pattern: /\b(calma|calm|acustic|acoustic|suave|atmosfer)\b/ },
  ];
  for (const { q, pattern } of quadrantMatchers) {
    if (pattern.test(combined)) {
      return {
        tab: 'lab',
        filters: {
          datasetScope: spotlightScope,
          quadrant: q,
        },
        sourceLabel: label,
      };
    }
  }

  // 5. Tonality (Minor / Major)
  if (/\b(menor|minor)\b/.test(combined)) {
    return {
      tab: 'lab',
      filters: {
        datasetScope: spotlightScope,
        mode: 0,
      },
      sourceLabel: label,
    };
  }
  if (/\b(mayor|major)\b/.test(combined)) {
    return {
      tab: 'lab',
      filters: {
        datasetScope: spotlightScope,
        mode: 1,
      },
      sourceLabel: label,
    };
  }

  // 6. Explicit / clean lyrics contrast
  if (/\b(explici|explicit)\b/.test(combined)) {
    return {
      tab: 'tracks',
      filters: {
        datasetScope: spotlightScope,
        explicitOnly: true,
      },
      sourceLabel: label,
    };
  }

  // 7. Rising/fading genres match
  const candidateGenres = [
    ...(story.byId.the_evolution.deltas?.genreShifts.rising ?? []).map((g) => g.genre),
    ...(story.byId.the_evolution.deltas?.genreShifts.fading ?? []).map((g) => g.genre),
    ...analysis.global.topGenres.slice(0, 10).map((g) => g.name),
  ];
  for (const genre of candidateGenres) {
    const normGenre = normalizeText(genre);
    if (matchesWholePhrase(combined, normGenre)) {
      return {
        tab: 'tracks',
        filters: {
          datasetScope: spotlightScope,
          genre,
        },
        sourceLabel: label,
      };
    }
  }

  // 8. Fallback: Acoustic Lab focused on dominant quadrant (or Artists map)
  return {
    tab: 'lab',
    filters: {
      datasetScope: spotlightScope,
      quadrant: story.byId.sonic_dna.quadrants.dominantQuadrant,
    },
    sourceLabel: label,
  };
}
