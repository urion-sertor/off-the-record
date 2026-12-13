import type { DatasetStatsProfile, LibraryAnalysis } from '../stats';
import { buildDeterministicInsights } from './insights';
import { buildStorySummaryPayload } from './summaryPayload';
import type {
  ArchiveChapterData,
  ContrastChapterData,
  EvolutionChapterData,
  Locale,
  ShareCardsChapterData,
  SonicDnaChapterData,
  StoryChapterSpec,
  StoryDefinition,
  StoryExecution,
  SummaryPayloadOptions,
  VerdictChapterData,
} from './types';

const V1_CHAPTERS: readonly StoryChapterSpec[] = [
  {
    id: 'the_archive',
    order: 1,
    code: '01',
    title: { es: 'El Archivo', en: 'The Archive' },
    subtitle: {
      es: 'Volumen deduplicado, álbumes guardados y picos históricos de acumulación',
      en: 'Deduplicated volume, saved albums, and historical accumulation peaks',
    },
    primarySource: 'global',
    contextSource: 'saved_albums',
  },
  {
    id: 'sonic_dna',
    order: 2,
    code: '02',
    title: { es: 'Tu ADN Sonoro', en: 'Your Sonic DNA' },
    subtitle: {
      es: 'Cuadrante Valence vs Energy, pulso en BPM, modo y tonalidades dominantes',
      en: 'Valence vs Energy quadrant, BPM pulse, mode balance, and dominant keys',
    },
    primarySource: 'primary',
    contextSource: 'global',
    fallbackSource: 'global',
  },
  {
    id: 'the_contrast',
    order: 3,
    code: '03',
    title: { es: 'El Contraste', en: 'The Contrast' },
    subtitle: {
      es: 'Underground frente a mainstream, extremos de popularidad y rango real',
      en: 'Underground vs mainstream, popularity extremes, and actual spread',
    },
    primarySource: 'primary',
    contextSource: 'global',
    fallbackSource: 'global',
  },
  {
    id: 'the_evolution',
    order: 4,
    code: '04',
    title: { es: 'La Evolución', en: 'The Evolution' },
    subtitle: {
      es: 'Cruce entre tu histórico de Me gusta y tu rotación actual, o arco por décadas',
      en: 'Cross-check between Liked Songs history and current rotation, or decade arc',
    },
    primarySource: 'primary_vs_liked',
    fallbackSource: 'primary',
  },
  {
    id: 'the_verdict',
    order: 5,
    code: '05',
    title: { es: 'El Veredicto Off The Record', en: 'The Off The Record Verdict' },
    subtitle: {
      es: 'Lectura sin filtros sobre contradicciones, obsesiones y firma psicológica',
      en: 'Unfiltered reading of your contradictions, obsessions, and sonic signature',
    },
    primarySource: 'global',
    contextSource: 'primary',
  },
  {
    id: 'share_cards',
    order: 6,
    code: '06',
    title: { es: 'Tarjetas Compartibles', en: 'Shareable Cards' },
    subtitle: {
      es: 'Láminas editoriales 1080×1920 con cifras verificadas listas para exportar',
      en: 'Verified 1080×1920 editorial cards ready to export as PNG',
    },
    primarySource: 'primary',
    contextSource: 'global',
    fallbackSource: 'global',
  },
];

function resolveSpotlightProfile(analysis: LibraryAnalysis): DatasetStatsProfile {
  return analysis.primary ?? analysis.datasetProfiles[0] ?? analysis.global;
}

function getChapterSpec(id: StoryChapterSpec['id']): StoryChapterSpec {
  const found = V1_CHAPTERS.find((chapter) => chapter.id === id);
  if (!found) {
    throw new Error(`Missing chapter specification for "${id}".`);
  }
  return found;
}

export function resolveStoryAnalysis(
  story: StoryDefinition,
  analysis: LibraryAnalysis,
): StoryExecution {
  const spotlight = resolveSpotlightProfile(analysis);
  const contextGlobal = analysis.datasets.length > 1 ? analysis.global : null;

  const archiveChapter: ArchiveChapterData = {
    id: 'the_archive',
    spec: getChapterSpec('the_archive'),
    sourceRole: 'global',
    totalUniqueTracks: analysis.global.totalTracks,
    totalDurationMs: analysis.global.totalDurationMs,
    savedAlbumsCount: analysis.global.savedAlbumsSummary?.totalAlbums ?? 0,
    topSavedAlbums: analysis.global.savedAlbumsSummary?.albums.slice(0, 5) ?? [],
    timeline: analysis.global.timeline,
    untaggedGenresRatio: analysis.global.untaggedGenresRatio,
    topArtists: analysis.global.topArtists.slice(0, 10),
    topGenres: analysis.global.topGenres.slice(0, 10),
  };

  const sonicDnaChapter: SonicDnaChapterData = {
    id: 'sonic_dna',
    spec: getChapterSpec('sonic_dna'),
    sourceRole: spotlight.role,
    profile: spotlight,
    contextProfile: contextGlobal,
    quadrants: spotlight.quadrants,
    tonality: spotlight.tonality,
    tempo: spotlight.features.tempo,
    loudness: spotlight.features.loudness,
  };

  const popSummary = spotlight.features.popularity;
  const popularitySpread =
    popSummary !== null ? popSummary.max - popSummary.min : null;

  const contrastChapter: ContrastChapterData = {
    id: 'the_contrast',
    spec: getChapterSpec('the_contrast'),
    sourceRole: spotlight.role,
    contextProfile: contextGlobal,
    popularityDistribution: spotlight.popularityDistribution,
    popularitySummary: popSummary,
    popularitySpread,
    undergroundTracks: spotlight.extremes.lowestPopularity.slice(0, 5),
    mainstreamTracks: spotlight.extremes.highestPopularity.slice(0, 5),
  };

  const evolutionChapter: EvolutionChapterData = {
    id: 'the_evolution',
    spec: getChapterSpec('the_evolution'),
    mode: analysis.crossings.evolutionMode,
    primaryProfile: spotlight,
    likedProfile: analysis.likedSongs,
    overlapInLiked: analysis.crossings.primaryInLikedSongs,
    overlapInSavedAlbums: analysis.crossings.primaryInSavedAlbums,
    deltas: analysis.crossings.primaryVsLikedDeltas,
    decades: spotlight.decades,
  };

  const { insights, baseVerdict } = buildDeterministicInsights(analysis, spotlight);

  const verdictChapter: VerdictChapterData = {
    id: 'the_verdict',
    spec: getChapterSpec('the_verdict'),
    insights,
    baseVerdict,
  };

  const shareCardsChapter: ShareCardsChapterData = {
    id: 'share_cards',
    spec: getChapterSpec('share_cards'),
    sonicDnaCard: {
      sourceRole: spotlight.role,
      tempoMean: spotlight.features.tempo?.mean ?? null,
      loudnessMeanDb: spotlight.features.loudness?.mean ?? null,
      dominantKeyMode: spotlight.tonality.dominantKeyMode?.label ?? null,
      majorRatio: spotlight.tonality.mode.majorRatio,
      minorRatio: spotlight.tonality.mode.minorRatio,
      dominantQuadrant: spotlight.quadrants.dominantQuadrant,
    },
    contrastCard: {
      sourceRole: spotlight.role,
      popularitySpread,
      underground: spotlight.extremes.lowestPopularity[0] ?? null,
      mainstream: spotlight.extremes.highestPopularity[0] ?? null,
    },
    verdictCard: {
      archetypeTag: baseVerdict.archetypeTag,
      headline: baseVerdict.headline,
      totalUniqueTracks: analysis.global.totalTracks,
      totalDurationMs: analysis.global.totalDurationMs,
      savedAlbumsCount: archiveChapter.savedAlbumsCount,
      topArtist: spotlight.topArtists[0] ?? null,
    },
    archiveCard: {
      totalUniqueTracks: analysis.global.totalTracks,
      totalDurationMs: analysis.global.totalDurationMs,
      uniqueArtistCount: analysis.global.uniqueArtistCount,
      savedAlbumsCount: archiveChapter.savedAlbumsCount,
      topArtists: analysis.global.topArtists.slice(0, 5),
      topGenres: analysis.global.topGenres.slice(0, 4),
      untaggedGenresRatio: analysis.global.untaggedGenresRatio,
      peakYear: analysis.global.timeline.peakYear,
      peakMonth: analysis.global.timeline.peakMonth,
    },
  };

  return {
    storyId: story.id,
    version: story.version,
    title: story.title,
    tagline: story.tagline,
    tone: story.tone,
    chapters: [
      archiveChapter,
      sonicDnaChapter,
      contrastChapter,
      evolutionChapter,
      verdictChapter,
      shareCardsChapter,
    ],
    byId: {
      the_archive: archiveChapter,
      sonic_dna: sonicDnaChapter,
      the_contrast: contrastChapter,
      the_evolution: evolutionChapter,
      the_verdict: verdictChapter,
      share_cards: shareCardsChapter,
    },
    insights,
    baseVerdict,
  };
}

export const OFF_THE_RECORD_STORY: StoryDefinition = {
  id: 'off-the-record-edition',
  version: '1.0',
  title: {
    es: 'Tu Edición Off The Record',
    en: 'Your Off The Record Edition',
  },
  tagline: {
    es: 'Anatomía acústica y lectura psicológica sin filtros de tu biblioteca musical',
    en: 'Acoustic anatomy and unfiltered psychological reading of your music library',
  },
  tone: {
    id: 'liner-notes-unfiltered',
    name: {
      es: 'Libreto Analógico Sin Filtros',
      en: 'Unfiltered Liner Notes',
    },
    voiceSummary: {
      es: 'Lectura psicológica culta, directa y sin filtros, con ironía sutil sobre contradicciones reales de los datos.',
      en: 'Cultured, direct, unfiltered psychological reading with subtle irony about real contradictions in the data.',
    },
    systemGuidelines: {
      es: 'Escribe en segunda persona con voz de crítica musical culta y directa: sobria, íntima, precisa y con ironía sutil. Cita únicamente cifras, artistas, géneros y pistas presentes en el SummaryPayload sin inventar datos.',
      en: 'Write in second person with a cultured, direct music-critic voice: sober, intimate, precise, and subtly ironic. Cite only metrics, artists, genres, and tracks present in SummaryPayload without inventing numbers.',
    },
  },
  chapters: V1_CHAPTERS,
  resolve(analysis: LibraryAnalysis): StoryExecution {
    return resolveStoryAnalysis(this, analysis);
  },
  buildSummaryPayload(
    analysis: LibraryAnalysis,
    locale: Locale,
    options?: SummaryPayloadOptions,
  ) {
    return buildStorySummaryPayload(this, analysis, locale, options);
  },
};
