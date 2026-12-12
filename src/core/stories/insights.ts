import type { LocalizedText } from '../parser';
import { QUADRANT_LABELS, roundTo, type DatasetStatsProfile, type LibraryAnalysis } from '../stats';
import type { BaseVerdictSynthesis, StoryInsight } from './types';

function formatPct(ratio: number): number {
  return Math.round(ratio * 100);
}

function detectPopularitySplit(spotlight: DatasetStatsProfile): StoryInsight | null {
  const minTrack = spotlight.extremes.lowestPopularity[0];
  const maxTrack = spotlight.extremes.highestPopularity[0];
  if (!minTrack || !maxTrack) return null;

  const spread = maxTrack.value - minTrack.value;
  if (spread < 35) return null;

  const minArtist = minTrack.primaryArtist || minTrack.artists[0] || 'Unknown';
  const maxArtist = maxTrack.primaryArtist || maxTrack.artists[0] || 'Unknown';

  return {
    id: 'popularity-split',
    kind: 'popularity_split',
    chapterId: 'the_contrast',
    severity: spread >= 55 ? 'contradiction' : 'highlight',
    title: {
      es: `Brecha de popularidad de ${spread} puntos`,
      en: `${spread}-point popularity split`,
    },
    detail: {
      es: `Convives entre "${minTrack.trackName}" de ${minArtist} (${minTrack.value}/100) y "${maxTrack.trackName}" de ${maxArtist} (${maxTrack.value}/100).`,
      en: `You jump between "${minTrack.trackName}" by ${minArtist} (${minTrack.value}/100) and "${maxTrack.trackName}" by ${maxArtist} (${maxTrack.value}/100).`,
    },
    evidence: {
      minPopularity: minTrack.value,
      maxPopularity: maxTrack.value,
      spread,
      undergroundTrack: minTrack.trackName,
      mainstreamTrack: maxTrack.trackName,
    },
  };
}

function detectQuadrantParadox(spotlight: DatasetStatsProfile): StoryInsight | null {
  const energyMean = spotlight.features.energy?.mean;
  const valenceMean = spotlight.features.valence?.mean;
  const { tension, euphoria, melancholy, calm } = spotlight.quadrants.ratios;
  const minorRatio = spotlight.tonality.mode.minorRatio;

  if (energyMean !== undefined && valenceMean !== undefined) {
    if (tension >= 0.3 || (energyMean >= 0.6 && valenceMean <= 0.45)) {
      const tensionPct = formatPct(tension);
      const energyPct = formatPct(energyMean);
      const valencePct = formatPct(valenceMean);
      return {
        id: 'quadrant-paradox-tension',
        kind: 'quadrant_paradox',
        chapterId: 'sonic_dna',
        severity: 'contradiction',
        title: {
          es: 'Alta energía con pulso sombrío',
          en: 'High energy, dark undertone',
        },
        detail: {
          es: `Un ${tensionPct}% de tu repertorio cae en Tensión (energía media ${energyPct}%, valencia ${valencePct}%): ritmo de pista con trasfondo emocional contenido.`,
          en: `${tensionPct}% of your rotation sits in Tension (avg energy ${energyPct}%, valence ${valencePct}%): club momentum with an introspective edge.`,
        },
        evidence: {
          tensionSharePct: tensionPct,
          energyMean: roundTo(energyMean, 3),
          valenceMean: roundTo(valenceMean, 3),
        },
      };
    }

    if (valenceMean >= 0.55 && minorRatio >= 0.55) {
      const minorPct = formatPct(minorRatio);
      const valencePct = formatPct(valenceMean);
      return {
        id: 'quadrant-paradox-bright-minor',
        kind: 'quadrant_paradox',
        chapterId: 'sonic_dna',
        severity: 'contradiction',
        title: {
          es: 'Euforia escrita en modo menor',
          en: 'Euphoria written in minor keys',
        },
        detail: {
          es: `Aunque la valencia media es luminosa (${valencePct}%), el ${minorPct}% de tus temas están en tonalidad menor.`,
          en: `Despite a bright mean valence (${valencePct}%), ${minorPct}% of your tracks are rooted in minor keys.`,
        },
        evidence: {
          minorSharePct: minorPct,
          valenceMean: roundTo(valenceMean, 3),
        },
      };
    }
  }

  const dominant = spotlight.quadrants.dominantQuadrant;
  if (!dominant) return null;

  const domSharePct = formatPct(spotlight.quadrants.ratios[dominant]);
  const label = QUADRANT_LABELS[dominant];
  const tempoMean = spotlight.features.tempo?.mean;

  return {
    id: `sonic-signature-${dominant}`,
    kind: 'sonic_signature',
    chapterId: 'sonic_dna',
    severity: 'highlight',
    title: {
      es: `Centro de gravedad: ${label.es}`,
      en: `Center of gravity: ${label.en}`,
    },
    detail: {
      es: `El cuadrante ${label.es} concentra el ${domSharePct}% de tus pistas analizadas${tempoMean ? ` a ${Math.round(tempoMean)} BPM de media` : ''} (calma ${formatPct(calm)}%, euforia ${formatPct(euphoria)}%, melancolía ${formatPct(melancholy)}%).`,
      en: `${label.en} anchors ${domSharePct}% of your analyzed tracks${tempoMean ? ` at ${Math.round(tempoMean)} BPM average` : ''} (calm ${formatPct(calm)}%, euphoria ${formatPct(euphoria)}%, melancholy ${formatPct(melancholy)}%).`,
    },
    evidence: {
      dominantQuadrant: dominant,
      dominantSharePct: domSharePct,
      tempoMean: tempoMean ? roundTo(tempoMean, 1) : 0,
    },
  };
}

function detectEvolutionShift(analysis: LibraryAnalysis): StoryInsight | null {
  const { crossings, primary } = analysis;
  if (crossings.evolutionMode === 'cross_dataset' && crossings.primaryVsLikedDeltas && crossings.primaryInLikedSongs) {
    const overlapPct = formatPct(crossings.primaryInLikedSongs.overlapRatioOfPrimary);
    const yearDelta = crossings.primaryVsLikedDeltas.releaseYearMedianDelta;
    const valenceDelta = crossings.primaryVsLikedDeltas.valenceMeanDelta;

    const directionEs =
      yearDelta !== null && yearDelta > 0
        ? `${roundTo(yearDelta, 1)} años más reciente`
        : yearDelta !== null && yearDelta < 0
          ? `${roundTo(Math.abs(yearDelta), 1)} años más nostálgico`
          : 'en la misma época';
    const directionEn =
      yearDelta !== null && yearDelta > 0
        ? `${roundTo(yearDelta, 1)} years newer`
        : yearDelta !== null && yearDelta < 0
          ? `${roundTo(Math.abs(yearDelta), 1)} years older`
          : 'in the same era';

    return {
      id: 'evolution-cross-dataset',
      kind: 'evolution_shift',
      chapterId: 'the_evolution',
      severity: overlapPct < 35 ? 'contradiction' : 'highlight',
      title: {
        es:
          overlapPct < 35
            ? `Solo un ${overlapPct}% de tu Top vive en tus Liked Songs`
            : `Núcleo fiel: ${overlapPct}% de tu Top ya estaba en Liked Songs`,
        en:
          overlapPct < 35
            ? `Only ${overlapPct}% of your Top lives in Liked Songs`
            : `Loyal core: ${overlapPct}% of your Top is already in Liked Songs`,
      },
      detail: {
        es: `Tu selección actual es ${directionEs} que tu histórico de Liked Songs${valenceDelta !== null ? ` (delta de valencia ${valenceDelta >= 0 ? '+' : ''}${roundTo(valenceDelta, 2)})` : ''}.`,
        en: `Your current spotlight is ${directionEn} than your Liked Songs history${valenceDelta !== null ? ` (valence delta ${valenceDelta >= 0 ? '+' : ''}${roundTo(valenceDelta, 2)})` : ''}.`,
      },
      evidence: {
        overlapPct,
        releaseYearMedianDelta: yearDelta !== null ? roundTo(yearDelta, 1) : 0,
        valenceMeanDelta: valenceDelta !== null ? roundTo(valenceDelta, 3) : 0,
      },
    };
  }

  const target = primary ?? analysis.global;
  if (target.decades.length >= 2) {
    const first = target.decades[0];
    const last = target.decades[target.decades.length - 1];
    if (first && last) {
      return {
        id: 'evolution-decades-span',
        kind: 'evolution_shift',
        chapterId: 'the_evolution',
        severity: 'highlight',
        title: {
          es: `Arco temporal de ${first.label} a ${last.label}`,
          en: `Timeline spanning ${first.label} to ${last.label}`,
        },
        detail: {
          es: `Sin archivo histórico separado, tu lista recorre ${target.decades.length} décadas distintas entre ${first.label} (${first.count} temas) y ${last.label} (${last.count} temas).`,
          en: `Analyzed as a single playlist, your rotation spans ${target.decades.length} decades from ${first.label} (${first.count} tracks) to ${last.label} (${last.count} tracks).`,
        },
        evidence: {
          decadesCount: target.decades.length,
          earliestDecade: first.decade,
          latestDecade: last.decade,
        },
      };
    }
  }

  return null;
}

function detectArchiveHabit(analysis: LibraryAnalysis): StoryInsight | null {
  const { global } = analysis;
  if (global.savedAlbumsSummary && global.savedAlbumsSummary.totalAlbums > 0) {
    const topArtist = global.savedAlbumsSummary.topArtistsBySavedAlbums[0];
    return {
      id: 'archive-saved-albums',
      kind: 'archive_habit',
      chapterId: 'the_archive',
      severity: 'notice',
      title: {
        es: `${global.savedAlbumsSummary.totalAlbums} discos completos guardados`,
        en: `${global.savedAlbumsSummary.totalAlbums} full albums archived`,
      },
      detail: {
        es: topArtist
          ? `Mantienes escucha de álbum completo (${global.savedAlbumsSummary.totalAlbumTracks} cortes); lidera ${topArtist.artist} con ${topArtist.albumCount} disco(s).`
          : `Mantienes ${global.savedAlbumsSummary.totalAlbumTracks} pistas organizadas en álbumes completos.`,
        en: topArtist
          ? `You still archive full-album listening (${global.savedAlbumsSummary.totalAlbumTracks} cuts), led by ${topArtist.artist} (${topArtist.albumCount} album(s)).`
          : `You maintain ${global.savedAlbumsSummary.totalAlbumTracks} tracks organized as complete albums.`,
      },
      evidence: {
        savedAlbumsCount: global.savedAlbumsSummary.totalAlbums,
        totalAlbumTracks: global.savedAlbumsSummary.totalAlbumTracks,
      },
    };
  }

  if (global.timeline.hasValidTimeline && global.timeline.peakMonth) {
    return {
      id: 'archive-peak-month',
      kind: 'archive_habit',
      chapterId: 'the_archive',
      severity: 'notice',
      title: {
        es: `Pico de guardado en ${global.timeline.peakMonth.yearMonth}`,
        en: `Saving peak in ${global.timeline.peakMonth.yearMonth}`,
      },
      detail: {
        es: `Tu mayor oleada de acumulación registró ${global.timeline.peakMonth.count} pistas guardadas en un solo mes.`,
        en: `Your sharpest accumulation spike logged ${global.timeline.peakMonth.count} saved tracks in a single month.`,
      },
      evidence: {
        peakMonth: global.timeline.peakMonth.yearMonth,
        peakMonthCount: global.timeline.peakMonth.count,
      },
    };
  }

  return null;
}

function detectArtistConcentration(spotlight: DatasetStatsProfile): StoryInsight | null {
  const topArtist = spotlight.topArtists[0];
  if (!topArtist || spotlight.totalTracks === 0) return null;

  const pct = formatPct(topArtist.shareOfTracks);
  return {
    id: 'artist-concentration',
    kind: 'artist_concentration',
    chapterId: 'the_archive',
    severity: pct >= 12 ? 'highlight' : 'notice',
    title: {
      es: `${topArtist.name} firma el ${pct}% de tu foco actual`,
      en: `${topArtist.name} signs ${pct}% of your current spotlight`,
    },
    detail: {
      es: `Aparece en ${topArtist.trackCount} de ${spotlight.totalTracks} pistas frente a ${spotlight.uniqueArtistCount} artistas distintos.`,
      en: `Appears on ${topArtist.trackCount} of ${spotlight.totalTracks} tracks across ${spotlight.uniqueArtistCount} unique artists.`,
    },
    evidence: {
      topArtist: topArtist.name,
      trackCount: topArtist.trackCount,
      sharePct: pct,
    },
  };
}

function deriveArchetypeTag(spotlight: DatasetStatsProfile): LocalizedText {
  const dominant = spotlight.quadrants.dominantQuadrant;
  const popMedian = spotlight.features.popularity?.median ?? 50;
  const isUndergroundLeaning = popMedian < 45;

  if (dominant === 'tension') {
    return isUndergroundLeaning
      ? { es: 'Nocturno de culto', en: 'Underground kinetic' }
      : { es: 'Pulso de alto voltaje', en: 'High-voltage realist' };
  }
  if (dominant === 'euphoria') {
    return isUndergroundLeaning
      ? { es: 'Curador eufórico', en: 'Crate-digging optimist' }
      : { es: 'Selector cinético', en: 'Mainstage kinetic' };
  }
  if (dominant === 'calm') {
    return { es: 'Arquitecto de atmósfera', en: 'Atmosphere archivist' };
  }
  if (dominant === 'melancholy') {
    return { es: 'Cronista introspectivo', en: 'Introspective archivist' };
  }
  return { es: 'Oyente híbrido', en: 'Hybrid listener' };
}

export function buildDeterministicInsights(
  analysis: LibraryAnalysis,
  spotlight: DatasetStatsProfile,
): { insights: StoryInsight[]; baseVerdict: BaseVerdictSynthesis } {
  const candidates = [
    detectPopularitySplit(spotlight),
    detectQuadrantParadox(spotlight),
    detectEvolutionShift(analysis),
    detectArchiveHabit(analysis),
    detectArtistConcentration(spotlight),
  ].filter((item): item is StoryInsight => item !== null);

  const archetypeTag = deriveArchetypeTag(spotlight);
  const tempoMean = spotlight.features.tempo?.mean;
  const loudnessMean = spotlight.features.loudness?.mean;
  const minorPct = formatPct(spotlight.tonality.mode.minorRatio);
  const topArtist = spotlight.topArtists[0];

  const headline: LocalizedText = {
    es: `${archetypeTag.es}: ${analysis.global.totalTracks} pistas únicas bajo lectura técnica`,
    en: `${archetypeTag.en}: ${analysis.global.totalTracks} unique tracks under technical review`,
  };

  const summary: LocalizedText = {
    es: `Tu núcleo sonoro se mueve en ${tempoMean ? `${Math.round(tempoMean)} BPM` : 'tempo variable'}${loudnessMean !== undefined ? ` a ${roundTo(loudnessMean, 1)} dB` : ''}, con un ${minorPct}% en modo menor${topArtist ? ` y ${topArtist.name} como eje principal` : ''}.`,
    en: `Your sonic core runs at ${tempoMean ? `${Math.round(tempoMean)} BPM` : 'varied tempo'}${loudnessMean !== undefined ? ` and ${roundTo(loudnessMean, 1)} dB` : ''}, leaning ${minorPct}% minor${topArtist ? ` with ${topArtist.name} leading the rotation` : ''}.`,
  };

  const observations: LocalizedText[] = candidates.slice(0, 4).map((insight) => insight.detail);
  if (observations.length === 0) {
    observations.push({
      es: `Biblioteca cargada con ${analysis.global.totalTracks} pistas deduplicadas listas para explorar.`,
      en: `Library loaded with ${analysis.global.totalTracks} deduplicated tracks ready for exploration.`,
    });
  }

  return {
    insights: candidates,
    baseVerdict: {
      headline,
      summary,
      observations,
      archetypeTag,
    },
  };
}
