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

  const minArtistRaw = minTrack.primaryArtist || minTrack.artists[0] || '';
  const maxArtistRaw = maxTrack.primaryArtist || maxTrack.artists[0] || '';
  const minArtistEs = minArtistRaw || 'artista desconocido';
  const maxArtistEs = maxArtistRaw || 'artista desconocido';
  const minArtistEn = minArtistRaw || 'Unknown';
  const maxArtistEn = maxArtistRaw || 'Unknown';

  return {
    id: 'popularity-split',
    kind: 'popularity_split',
    chapterId: 'the_contrast',
    severity: spread >= 55 ? 'contradiction' : 'highlight',
    title: {
      es:
        spread >= 60
          ? `Un abismo de ${spread} puntos entre el sótano y el estadio`
          : `Rango cultural amplio (${spread} puntos)`,
      en:
        spread >= 60
          ? `A ${spread}-point gap between basement cuts and stadium hits`
          : `Wide cultural range (${spread} points)`,
    },
    detail: {
      es: `En la misma lista conviven "${minTrack.trackName}" de ${minArtistEs} (${minTrack.value}/100) y "${maxTrack.trackName}" de ${maxArtistEs} (${maxTrack.value}/100). No escuchas por estatus: escuchas por impulso.`,
      en: `"${minTrack.trackName}" by ${minArtistEn} (${minTrack.value}/100) shares the same room as "${maxTrack.trackName}" by ${maxArtistEn} (${maxTrack.value}/100). You do not listen for clout—you follow the hook.`,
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
          es: 'Ritmo de pista, corazón en sombra',
          en: 'Club momentum, shadowed undertone',
        },
        detail: {
          es: `Un ${tensionPct} % de tu rotación cae en Tensión: buscas la descarga física de la energía alta (${energyPct} %), pero esquivas la alegría fácil (${valencePct} % de luminosidad).`,
          en: `${tensionPct}% of your rotation lands in Tension: you chase the physical rush of high energy (${energyPct}%), while keeping bright escapism at arm's length (${valencePct}% valence).`,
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
          es: `Tus canciones suenan luminosas en superficie (${valencePct} % de valencia), pero el ${minorPct} % está construido en tonalidades menores: baile con resaca emocional.`,
          en: `Your songs feel bright on the surface (${valencePct}% valence), yet ${minorPct}% are built in minor keys: dancing with an emotional edge.`,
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

  const moodSentence: Record<typeof dominant, LocalizedText> = {
    euphoria: {
      es: `El ${domSharePct} % de tu rotación vive en Euforia: prefieres música que empuja hacia arriba, directa y luminosa.`,
      en: `${domSharePct}% of your rotation lives in Euphoria: you gravitate toward music that lifts the room immediately.`,
    },
    tension: {
      es: `El ${domSharePct} % de tu música se concentra en Tensión: intensidad alta y filo oscuro por encima de la calma.`,
      en: `${domSharePct}% of your music clusters in Tension: high intensity and a darker edge over easy comfort.`,
    },
    calm: {
      es: `El ${domSharePct} % de tus canciones habitan en Calma (${formatPct(melancholy)} % en Melancolía): buscas calidez sin estridencias.`,
      en: `${domSharePct}% of your songs settle into Calm (${formatPct(melancholy)}% in Melancholy): warmth without noise.`,
    },
    melancholy: {
      es: `El ${domSharePct} % de tu repertorio gravita hacia Melancolía (${formatPct(euphoria)} % en Euforia, ${formatPct(calm)} % en Calma): escuchas hacia dentro.`,
      en: `${domSharePct}% of your catalog leans into Melancholy (${formatPct(euphoria)}% Euphoria, ${formatPct(calm)}% Calm): inward listening first.`,
    },
  };

  return {
    id: `sonic-signature-${dominant}`,
    kind: 'sonic_signature',
    chapterId: 'sonic_dna',
    severity: 'highlight',
    title: {
      es: `Tu centro emocional está en ${label.es}`,
      en: `Your emotional center sits in ${label.en}`,
    },
    detail: moodSentence[dominant],
    evidence: {
      dominantQuadrant: dominant,
      dominantSharePct: domSharePct,
      tempoMean: tempoMean ? roundTo(tempoMean, 1) : 0,
    },
  };
}

function detectEvolutionShift(analysis: LibraryAnalysis): StoryInsight | null {
  const { crossings, primary } = analysis;
  if (
    crossings.evolutionMode === 'cross_dataset' &&
    crossings.primaryVsLikedDeltas &&
    crossings.primaryInLikedSongs
  ) {
    const overlapPct = formatPct(crossings.primaryInLikedSongs.overlapRatioOfPrimary);
    const yearDelta = crossings.primaryVsLikedDeltas.releaseYearMedianDelta;
    const valenceDelta = crossings.primaryVsLikedDeltas.valenceMeanDelta;

    const eraPhraseEs =
      yearDelta !== null && yearDelta >= 1.5
        ? `suenas ${roundTo(yearDelta, 1)} años más pegado al presente`
        : yearDelta !== null && yearDelta <= -1.5
          ? `miras ${roundTo(Math.abs(yearDelta), 1)} años más atrás que tu archivo`
          : 'te mueves en la misma época de siempre';
    const eraPhraseEn =
      yearDelta !== null && yearDelta >= 1.5
        ? `you lean ${roundTo(yearDelta, 1)} years closer to the present`
        : yearDelta !== null && yearDelta <= -1.5
          ? `you reach ${roundTo(Math.abs(yearDelta), 1)} years further back than your archive`
          : 'you stay anchored in the same era';

    return {
      id: 'evolution-cross-dataset',
      kind: 'evolution_shift',
      chapterId: 'the_evolution',
      severity: overlapPct < 35 ? 'contradiction' : 'highlight',
      title: {
        es:
          overlapPct < 35
            ? `Estás mudando de piel: solo un ${overlapPct} % viene de tus Me gusta`
            : `Fidelidad a tu refugio: el ${overlapPct} % ya estaba en tus Me gusta`,
        en:
          overlapPct < 35
            ? `Changing skin: only ${overlapPct}% came from your Liked Songs`
            : `Loyal to your core: ${overlapPct}% already lived in Liked Songs`,
      },
      detail: {
        es:
          overlapPct < 35
            ? `Tu rotación actual rompe con tu archivo histórico y ${eraPhraseEs}.`
            : `Sigues volviendo a tu núcleo de siempre, aunque hoy ${eraPhraseEs}.`,
        en:
          overlapPct < 35
            ? `Your current rotation breaks away from your archive, and ${eraPhraseEn}.`
            : `You keep returning to familiar ground, while ${eraPhraseEn}.`,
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
          es: `Un puente de ${target.decades.length} décadas: de los ${first.label} a los ${last.label}`,
          en: `A ${target.decades.length}-decade bridge from the ${first.label} to the ${last.label}`,
        },
        detail: {
          es: `Tu lista no vive encerrada en un solo año: viaja desde ${first.label} hasta ${last.label} sin pedir permiso entre épocas.`,
          en: `Your playlist refuses to stay locked in one year, moving freely from the ${first.label} straight into the ${last.label}.`,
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
        es: `${global.savedAlbumsSummary.totalAlbums} discos enteros en la era del single`,
        en: `${global.savedAlbumsSummary.totalAlbums} full albums in the age of singles`,
      },
      detail: {
        es: topArtist
          ? `Sigues creyendo en el formato álbum, con ${topArtist.artist} liderando tu estantería (${topArtist.albumCount} ${topArtist.albumCount === 1 ? 'disco' : 'discos'}).`
          : `Conservas el hábito de escuchar obras completas de principio a fin.`,
        en: topArtist
          ? `You still believe in full records, with ${topArtist.artist} anchoring your shelf (${topArtist.albumCount} ${topArtist.albumCount === 1 ? 'album' : 'albums'}).`
          : `You still keep the habit of listening to records from front to back.`,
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
        es: `Tu mayor fiebre musical fue en ${global.timeline.peakMonth.yearMonth}`,
        en: `Your biggest saving streak hit in ${global.timeline.peakMonth.yearMonth}`,
      },
      detail: {
        es: `En un solo mes guardaste ${global.timeline.peakMonth.count} canciones: el pico más intenso de toda tu colección.`,
        en: `You saved ${global.timeline.peakMonth.count} tracks in a single month—the sharpest surge across your entire collection.`,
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
      es:
        pct >= 12
          ? `Obsesión declarada: ${topArtist.name} firma el ${pct} % de tu foco`
          : `${topArtist.name} marca el pulso de tu rotación`,
      en:
        pct >= 12
          ? `Declared obsession: ${topArtist.name} owns ${pct}% of your rotation`
          : `${topArtist.name} sets the anchor of your rotation`,
    },
    detail: {
      es: `Entre ${spotlight.uniqueArtistCount} artistas distintos, ${topArtist.name} se repite en ${topArtist.trackCount} canciones de tu selección principal.`,
      en: `Out of ${spotlight.uniqueArtistCount} different artists, ${topArtist.name} shows up across ${topArtist.trackCount} tracks in your spotlight.`,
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

function buildEditorialHeadline(
  spotlight: DatasetStatsProfile,
  archetypeTag: LocalizedText,
  analysis: LibraryAnalysis,
): LocalizedText {
  const dominant = spotlight.quadrants.dominantQuadrant;
  const spread =
    spotlight.features.popularity !== null
      ? spotlight.features.popularity.max - spotlight.features.popularity.min
      : 0;
  const overlap = analysis.crossings.primaryInLikedSongs?.overlapRatioOfPrimary ?? null;

  if (dominant === 'tension' && spread >= 55) {
    return {
      es: 'Energía nocturna sin lealtad a las listas de éxitos.',
      en: 'Late-night voltage with zero loyalty to the charts.',
    };
  }
  if (dominant === 'euphoria' && overlap !== null && overlap < 0.35) {
    return {
      es: 'Euforia en movimiento: te aburres rápido de tu propio pasado.',
      en: 'Restless euphoria: you outgrow your own past fast.',
    };
  }
  if (dominant === 'melancholy') {
    return {
      es: 'Escuchas hacia dentro, incluso cuando el resto sube el volumen.',
      en: 'You listen inward, even when everyone else turns it up.',
    };
  }
  if (dominant === 'calm') {
    return {
      es: 'Prefieres la atmósfera sostenida al golpe de efecto.',
      en: 'You choose sustained atmosphere over cheap adrenaline.',
    };
  }
  if (dominant === 'euphoria') {
    return {
      es: 'Música pensada para encender la sala antes de pedir permiso.',
      en: 'Music built to light up the room without asking twice.',
    };
  }
  if (dominant === 'tension') {
    return {
      es: 'Intensidad frontal con trasfondo oscuro: bailas con el ceño fruncido.',
      en: 'Front-row intensity with a dark streak: dancing through the tension.',
    };
  }
  return {
    es: `${archetypeTag.es}: un gusto difícil de encerrar en una sola etiqueta.`,
    en: `${archetypeTag.en}: a taste that refuses to stay inside one lane.`,
  };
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
  const headline = buildEditorialHeadline(spotlight, archetypeTag, analysis);
  const dominant = spotlight.quadrants.dominantQuadrant;
  const topArtist = spotlight.topArtists[0];
  const minorPct = formatPct(spotlight.tonality.mode.minorRatio);
  const domLabel = dominant ? QUADRANT_LABELS[dominant] : null;

  const summary: LocalizedText = {
    es: [
      domLabel
        ? `Tu brújula emocional apunta sobre todo hacia ${domLabel.es}`
        : `Tu oído cruza registros muy distintos`,
      minorPct >= 56
        ? `, con una inclinación clara por el modo menor (${minorPct} %)`
        : minorPct <= 42 && spotlight.tonality.mode.knownCount > 0
          ? `, con predominio del modo mayor (${100 - minorPct} %)`
          : '',
      topArtist ? ` y con ${topArtist.name} como eje imposible de ignorar.` : '.',
    ].join(''),
    en: [
      domLabel
        ? `Your emotional compass points straight toward ${domLabel.en}`
        : `Your ear moves across very different moods`,
      minorPct >= 56
        ? `, leaning noticeably into minor keys (${minorPct}%)`
        : minorPct <= 42 && spotlight.tonality.mode.knownCount > 0
          ? `, favoring bright major keys (${100 - minorPct}%)`
          : '',
      topArtist ? `, with ${topArtist.name} impossible to miss at the center.` : '.',
    ].join(''),
  };

  const observations: LocalizedText[] = candidates.slice(0, 4).map((insight) => insight.detail);
  if (observations.length === 0) {
    observations.push({
      es: `Tu colección reúne ${analysis.global.totalTracks} canciones con personalidad propia listas para ser exploradas.`,
      en: `Your collection gathers ${analysis.global.totalTracks} tracks with a signature all their own.`,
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
