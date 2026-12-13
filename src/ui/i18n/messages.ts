import type { DatasetRole } from '../../core/parser';
import type { ProfileRole } from '../../core/stats';
import type { Locale, StoryChapterId, StoryInsight } from '../../core/stories';

export interface UiMessages {
  meta: {
    brand: string;
    skipToContent: string;
  };
  nav: {
    languageAria: string;
    editFiles: string;
    filesCount: (count: number) => string;
    chaptersAria: string;
    backToTop: string;
    viewsAria: string;
    viewStory: string;
    viewExplorer: string;
    viewCards: string;
  };
  roles: Record<DatasetRole, string>;
  profileRoles: Record<ProfileRole, string>;
  landing: {
    eyebrow: string;
    headline: string;
    subtitle: string;
    privacyNote: string;
    guideTitle: string;
    guideOpenExportify: string;
    guideSteps: ReadonlyArray<{
      number: string;
      title: string;
      description: string;
    }>;
    demoEyebrow: string;
    demoCta: string;
    demoSubtitle: string;
    demoLoading: string;
    orUploadDivider: string;
    primarySlotTitle: string;
    primarySlotBadge: string;
    primarySlotHint: string;
    optionalSectionTitle: string;
    likedSlotTitle: string;
    likedSlotHint: string;
    albumsSlotTitle: string;
    albumsSlotHint: string;
    extraSlotTitle: string;
    extraSlotHint: string;
    dropzoneCta: string;
    dropzoneReplace: string;
    dropzoneAddMore: string;
    dropzoneActive: string;
    roleSelectAria: string;
    removeDatasetAria: string;
    clearAll: string;
    openStoryCta: string;
    openExplorerCta: string;
    openStorySummary: (files: number, uniqueTracks: string) => string;
    primaryMissingTitle: string;
    primaryMissingBody: string;
    promoteToPrimaryCta: (name: string) => string;
    loadedCoverage: (tracks: string, analyzed: string) => string;
    savedAlbumsMeta: (count: string) => string;
    warningsBadge: (count: number) => string;
    dismissErrorAria: string;
    readingFiles: string;
    demoNetworkError: string;
    noFilesYetNote: string;
  };
  story: {
    coverEyebrow: string;
    coverTracks: (tracks: string) => string;
    coverAlbums: (albums: string) => string;
    coverStartReading: string;
    chapterCounter: (order: number, total: number) => string;
    dossierModeLabel: string;
    expressModeLabel: string;
    launchExpressCta: string;
    backToDossierCta: string;
    checkInExplorerCta: string;
    openCardsTabCta: string;
    openArtistMapCta: string;
    openLabCta: string;
    openSavedAlbumsCta: string;
    exploreUndergroundCta: string;
    exploreMainstreamCta: string;
    dossierSections: {
      verdict: string;
      contradictions: string;
      contrast: string;
      pulse_evolution: string;
    };
    pulseArchiveTitle: string;
  };
  chapter1: {
    timelineTitle: string;
    timelineSubtitle: string;
    byYearTab: string;
    byMonthTab: string;
    timelineTracksTooltip: string;
    timelineWrappedAside: string;
    topVoicesTitle: string;
    savedAlbumsTitle: string;
    tracksUnit: (count: number) => string;
    albumCutsUnit: (count: number) => string;
    leadScale: (tracks: string, artists: string, topArtist: string | null) => string;
    leadAlbums: (albums: string, topAlbumArtist: string | null) => string;
    leadPeak: (monthLabel: string, count: string) => string;
  };
  chapter2: {
    quadrantTitle: string;
    quadrantSubtitle: string;
    quadrantXAxis: string;
    quadrantYAxis: string;
    quadrantLegendSpotlight: string;
    quadrantLegendMean: string;
    quadrantLegendGlobalMean: string;
    quadrantInspectPrompt: string;
    quadrantClearSelection: string;
    quadrantSampledNote: (shown: string, total: string) => string;
    leadTensionParadox: (tensionPct: string, energyPct: string, valencePct: string) => string;
    leadBrightMinor: (valencePct: string, minorPct: string) => string;
    leadDominant: (quadrantLabel: string, pct: string) => string;
    studioMinorBias: (minorPct: string) => string;
    studioMajorBias: (majorPct: string) => string;
    studioLoudMaster: (db: string) => string;
    studioDynamicMaster: (db: string) => string;
    studioFastPulse: (bpm: string) => string;
    studioSlowPulse: (bpm: string) => string;
  };
  chapter3: {
    leadSpread: (
      minTrack: string,
      minArtist: string,
      minScore: string,
      maxTrack: string,
      maxArtist: string,
      maxScore: string,
      spread: string,
    ) => string;
    leadLeanUnderground: (pct: string) => string;
    leadLeanMainstream: (pct: string) => string;
    leadLeanBalanced: (undergroundPct: string, mainstreamPct: string) => string;
    duelUndergroundLabel: string;
    duelMainstreamLabel: string;
    restUndergroundTitle: string;
    restMainstreamTitle: string;
    popularityUnit: string;
  };
  chapter4: {
    loyaltyLow: (pct: string) => string;
    loyaltyMid: (pct: string) => string;
    loyaltyHigh: (pct: string) => string;
    loyaltyAlbumsAddon: (pct: string) => string;
    shiftNewerEra: (years: string) => string;
    shiftOlderEra: (years: string) => string;
    shiftBrighter: (pts: string) => string;
    shiftDarker: (pts: string) => string;
    shiftMoreEnergy: (pts: string) => string;
    shiftCalmer: (pts: string) => string;
    shiftFaster: (bpm: string) => string;
    shiftSlower: (bpm: string) => string;
    shiftMoreExplicit: (pts: string) => string;
    shiftLessExplicit: (pts: string) => string;
    shiftStableSummary: string;
    comparisonChartTitle: string;
    comparisonChartSubtitle: string;
    legendHistoric: string;
    legendCurrent: string;
    traitValence: string;
    traitEnergy: string;
    traitDanceability: string;
    traitAcousticness: string;
    traitExplicit: string;
    genreShiftsTitle: string;
    risingGenresTitle: string;
    fadingGenresTitle: string;
    decadesLead: (count: number, firstLabel: string, lastLabel: string, topDecade: string) => string;
    decadesSingleLead: (decadeLabel: string) => string;
    decadesAside: string;
    decadesChartTitle: string;
    decadesChartSubtitle: string;
    decadesTrackCountLabel: string;
    decadesMetricValence: string;
    decadesMetricEnergy: string;
    noDecadesData: string;
  };
  chapter5: {
    archetypeEyebrow: (tag: string) => string;
    findingsTitle: string;
    severityLabels: Record<StoryInsight['severity'], string>;
    colophonPrivacy: string;
    colophonEditCta: string;
    colophonTopCta: string;
  };
  shortChapters: Record<StoryChapterId, string>;
  cards: {
    stageHeadline: string;
    chapterIntro: string;
    formatSpec: string;
    upgradeAiConnect: string;
    upgradeAiGenerate: string;
    downloadOneCta: string;
    downloadingOne: string;
    downloadedFeedback: string;
    downloadAllCta: string;
    downloadingPack: (current: number, total: number) => string;
    exportError: string;
    inspectHint: string;
    inspectCardAria: string;
    openExplorerCta: string;
  };
  explorer: {
    eyebrow: string;
    title: string;
    tabsAria: string;
    tabTracks: string;
    tabAlbums: string;
    tabLab: string;
    tabRankings: string;
    fromStoryPrefix: string;
    backToStoryCta: string;
    albumsFilterAria: string;
    albumsFilterAll: string;
    albumsFilterMulti: string;
    albumsFilterSaved: string;
    albumsSortLabel: string;
    albumsSortTracks: string;
    albumsSortPop: string;
    albumsSortYear: string;
    albumsSortName: string;
    albumsSortArtist: string;
    albumsSortBpm: string;
    albumsSavedBadge: string;
    albumsEmptyTitle: string;
    albumsEmptySavedBody: string;
    albumsEmptyMultiBody: string;
    albumsEmptyBody: string;
    albumsViewAllCta: string;
    albumDrawerCloseAria: string;
    albumDrawerEyebrow: string;
    albumDrawerDnaTitle: string;
    albumDrawerTracklistTitle: string;
    albumDrawerFilterByAlbum: string;
    albumDrawerFilterByArtist: string;
    albumDrawerMatchesFilterBadge: string;
    albumDrawerPartialFilterNote: (matching: string, total: string) => string;
    albumOpenAria: (albumName: string) => string;
    quadrantModeAria: string;
    quadrantModeTracks: string;
    quadrantModeArtists: string;
    quadrantArtistInspectorTitle: string;
    quadrantArtistInspectPrompt: string;
    quadrantArtistFilterCta: (artist: string) => string;
    quadrantArtistTracksLabel: string;
    quadrantArtistAlbumsLabel: string;
    quadrantArtistTopTrackLabel: string;
    quadrantArtistsFooter: (shown: string, total: string, minTracks: number) => string;
    quadrantArtistsZoomFooter: (quadrantLabel: string, shown: string) => string;
    quadrantArtistsEmpty: string;
    filtersSectionAria: string;
    filterDataset: string;
    scopeGlobalOption: (tracks: string) => string;
    searchPlaceholder: string;
    clearSearchAria: string;
    tracksCountSuffix: string;
    artistsCountSuffix: string;
    albumsCountSuffix: string;
    filtersToggleLabel: string;
    clearFiltersCta: string;
    filterAll: string;
    filterArtist: string;
    filterGenre: string;
    filterDecade: string;
    filterKeyMode: string;
    filterKey: string;
    filterKeyShort: string;
    filterMode: string;
    filterModeShort: string;
    modeMajor: string;
    modeMinor: string;
    filterQuadrant: string;
    filterPopularity: string;
    filterExplicitOnly: string;
    bpmMinAria: string;
    bpmMaxAria: string;
    popMinAria: string;
    popMaxAria: string;
    capsuleAiLabel: string;
    capsuleBaseLabel: string;
    capsuleAiScopeGlobalNote: string;
    capsuleAiScopeFull: string;
    capsuleBaseLiveCount: (count: string) => string;
    emptyTitle: string;
    emptyBody: string;
    mobileSortLabel: string;
    toggleSortDirAria: string;
    colTrack: string;
    colYear: string;
    colKey: string;
    colPopularity: string;
    colDuration: string;
    prevPage: string;
    nextPage: string;
    sheetAudioFeaturesTitle: string;
    sheetMetadataTitle: string;
    sheetAlbum: string;
    sheetRelease: string;
    sheetAddedAt: string;
    sheetAddedAtUnknown: string;
    sheetLabel: string;
    sheetFilterByArtistGenre: string;
    sheetPresentIn: string;
    featureLabels: {
      danceability: string;
      energy: string;
      valence: string;
      acousticness: string;
      instrumentalness: string;
      speechiness: string;
      liveness: string;
      loudness: string;
      timeSignature: string;
    };
    drillDownHint: string;
    labQuadrantEyebrow: string;
    labQuadrantTitle: string;
    labTonalityEyebrow: string;
    labTonalityTitle: string;
    modeBalanceTitle: string;
    topKeysTitle: string;
    timeSignaturesTitle: string;
    labTempoEyebrow: string;
    labTempoTitle: string;
    bpmHistogramTitle: string;
    loudnessHistogramTitle: string;
    loudnessScaleHint: string;
    meanLabel: string;
    medianLabel: string;
    labPopularityEyebrow: string;
    labPopularityTitle: string;
    popularityHistogramTitle: string;
    decadesHistogramTitle: string;
    rankingsArtistsTitle: string;
    rankingsGenresTitle: string;
    rankingsAlbumsTitle: string;
    uniqueLabel: string;
    untaggedGenresNotice: (pct: string, count: string) => string;
    noGenresAvailable: string;
    noSavedAlbumsNote: string;
    showMoreCta: (remaining: string) => string;
  };
  byok: {
    headerModeBase: string;
    headerKeyReady: string;
    headerModeAi: string;
    headerLoading: string;
    headerAria: string;
    modalEyebrow: string;
    modalTitle: string;
    modalSubtitle: string;
    closeModalAria: string;
    providerLabel: string;
    compatiblePresetLabel: string;
    baseUrlLabel: string;
    baseUrlPlaceholder: string;
    customCspNotice: string;
    modelPresetsLabel: string;
    modelInputLabel: string;
    modelInputPlaceholder: string;
    apiKeyLabel: string;
    apiKeyOptionalBadge: string;
    getKeyLink: string;
    showKeyAria: string;
    hideKeyAria: string;
    rememberCheckboxLabel: string;
    storageHintSession: string;
    storageHintLocal: string;
    clearKeyCta: string;
    clearedFeedback: string;
    privacyInspectorToggle: string;
    privacyInspectorNoData: string;
    privacyBadgeLine: (kb: string, datasets: number) => string;
    privacyChecksLine: string;
    saveAndGenerateCta: string;
    saveOnlyCta: string;
    cancelCta: string;
    validationMissingKey: string;
    validationMissingModel: string;
    validationInvalidUrl: string;
    storyBarEyebrowBase: string;
    storyBarEyebrowReady: string;
    storyBarEyebrowAi: (providerLabel: string, model: string) => string;
    storyBarInviteBase: string;
    storyBarReadyHint: (model: string) => string;
    storyBarStaleLocale: (cachedLocale: Locale) => string;
    storyBarStaleDatasets: string;
    connectByokCta: string;
    generateAiCta: string;
    regenerateAiCta: string;
    configureCta: string;
    toggleAiLabel: string;
    toggleBaseLabel: string;
    toggleAria: string;
    loadingStatus: (model: string) => string;
    cancelRequestCta: string;
    errorRetryCta: string;
    errorAdjustKeyCta: string;
    errorKeepBaseCta: string;
    aiNoteEyebrow: string;
    verdictAiEyebrow: (archetype: string) => string;
    verdictAiFindingsTitle: string;
    verdictBaseUnlockTitle: string;
    verdictBaseUnlockBody: string;
    colophonAiActive: (providerLabel: string, model: string) => string;
  };
}

export const UI_MESSAGES: Record<Locale, UiMessages> = {
  es: {
    meta: {
      brand: 'OFF THE RECORD',
      skipToContent: 'Ir al contenido',
    },
    nav: {
      languageAria: 'Selector de idioma',
      editFiles: 'Archivos',
      filesCount: (count) => `${count} CSV`,
      chaptersAria: 'Navegación de capítulos',
      backToTop: 'Volver arriba',
      viewsAria: 'Vistas principales',
      viewStory: 'Historia',
      viewExplorer: 'Explorador',
      viewCards: 'Tarjetas',
    },
    roles: {
      primary: 'Playlist principal',
      liked_songs: 'Liked Songs',
      saved_albums: 'Saved Albums',
      extra_playlist: 'Playlist extra',
    },
    profileRoles: {
      global: 'Biblioteca global',
      primary: 'Playlist principal',
      liked_songs: 'Liked Songs',
      saved_albums: 'Saved Albums',
      extra_playlist: 'Playlist extra',
    },
    landing: {
      eyebrow: 'EDICIÓN LOCAL · 100 % EN TU NAVEGADOR',
      headline: 'Tu historia musical, medida al milímetro y sin filtros.',
      subtitle:
        'Importa tus CSV de Exportify para diseccionar tu ADN acústico, tus contradicciones entre underground y mainstream y cómo ha mutado tu oído con el tiempo.',
      privacyNote:
        'Privacidad estricta: tus archivos se leen en memoria dentro del navegador y nunca se envían a ningún servidor.',
      guideTitle: 'Cómo exportar tus datos en 3 pasos',
      guideOpenExportify: 'Abrir Exportify',
      guideSteps: [
        {
          number: '01',
          title: 'Conecta Spotify en Exportify',
          description:
            'Accede a exportify.net con tu cuenta de Spotify. Es gratuito y genera archivos CSV al instante.',
        },
        {
          number: '02',
          title: 'Descarga tu lista principal y opcionales',
          description:
            'Exporta tu Top anual o playlist favorita (obligatoria). Si añades Liked Songs y Saved Albums, desbloqueas los picos históricos y el cruce evolutivo.',
        },
        {
          number: '03',
          title: 'Suelta tus CSV aquí',
          description:
            'El motor limpia duplicados, fechas 1970 de Wrapped y métricas vacías antes de construir tu edición.',
        },
      ],
      demoEyebrow: 'DEMO · 1 CLIC',
      demoCta: 'Probar con biblioteca de ejemplo',
      demoSubtitle:
        'Carga 3 CSV anonimizados (Top + Liked Songs + Saved Albums) y abre la historia al instante.',
      demoLoading: 'Leyendo biblioteca de ejemplo...',
      orUploadDivider: 'o sube tus propios CSV de Exportify',
      primarySlotTitle: 'Playlist principal',
      primarySlotBadge: 'OBLIGATORIO',
      primarySlotHint: 'Tu Top del año o la playlist que mejor representa tu rotación actual.',
      optionalSectionTitle: 'Archivos opcionales (enriquecen la historia)',
      likedSlotTitle: 'Liked Songs',
      likedSlotHint:
        'Activa el cruce histórico en La Evolución y los picos temporales en El Archivo.',
      albumsSlotTitle: 'Saved Albums',
      albumsSlotHint:
        'Agrupa discos completos y calcula cuántos cortes de tu Top vienen de tus álbumes.',
      extraSlotTitle: 'Playlists extra',
      extraSlotHint:
        'Añade tantas listas como quieras para ampliar tu archivo global deduplicado.',
      dropzoneCta: 'Arrastra un CSV o haz clic',
      dropzoneReplace: 'Reemplazar CSV',
      dropzoneAddMore: 'Añadir CSV(s)',
      dropzoneActive: 'Suelta el archivo aquí',
      roleSelectAria: 'Cambiar rol del archivo',
      removeDatasetAria: 'Eliminar archivo',
      clearAll: 'Limpiar todo',
      openStoryCta: 'Abrir tu historia',
      openExplorerCta: 'Ir al Explorador',
      openStorySummary: (files, uniqueTracks) =>
        `${files} ${files === 1 ? 'archivo' : 'archivos'} · ${uniqueTracks} pistas únicas`,
      primaryMissingTitle: 'Falta asignar una playlist principal',
      primaryMissingBody:
        'Para abrir los capítulos centrados en tu foco actual necesitas un archivo con rol Principal. Puedes subir otro CSV o promocionar el que ya tienes cargado.',
      promoteToPrimaryCta: (name) => `Usar "${name}" como Principal y abrir historia`,
      loadedCoverage: (tracks, analyzed) => `${tracks} pistas · ${analyzed} con audio completo`,
      savedAlbumsMeta: (count) => `${count} álbumes agrupados`,
      warningsBadge: (count) => `${count} ${count === 1 ? 'aviso' : 'avisos'}`,
      dismissErrorAria: 'Cerrar aviso de error',
      readingFiles: 'Procesando archivos CSV...',
      demoNetworkError:
        'No se pudo cargar la biblioteca de ejemplo desde /demo/. Comprueba tu conexión e inténtalo de nuevo.',
      noFilesYetNote:
        'Ningún archivo cargado todavía. Empieza con la demo en 1 clic o suelta tu CSV principal.',
    },
    story: {
      coverEyebrow: 'EDICIÓN OFF THE RECORD',
      coverTracks: (tracks) => `${tracks} canciones`,
      coverAlbums: (albums) => `${albums} discos completos`,
      coverStartReading: 'Empezar lectura',
      chapterCounter: (order, total) => `0${order} / 0${total}`,
      dossierModeLabel: 'Dossier',
      expressModeLabel: 'Express',
      launchExpressCta: 'Modo Express (5 escenas)',
      backToDossierCta: 'Ver Dossier completo',
      checkInExplorerCta: 'Comprobar en Explorador',
      openCardsTabCta: 'Exportar tarjetas PNG',
      openArtistMapCta: 'Mapa de artistas',
      openLabCta: 'Abrir Laboratorio',
      openSavedAlbumsCta: 'Ver discos guardados',
      exploreUndergroundCta: 'Ver underground (<30)',
      exploreMainstreamCta: 'Ver mainstream (70+)',
      dossierSections: {
        verdict: 'Veredicto',
        contradictions: 'Contradicciones',
        contrast: 'Contraste',
        pulse_evolution: 'Pulso y Evolución',
      },
      pulseArchiveTitle: 'Pulso acústico y archivo',
    },
    chapter1: {
      timelineTitle: 'Cuándo entró tu música',
      timelineSubtitle: 'Picos de acumulación a lo largo del tiempo.',
      byYearTab: 'Por año',
      byMonthTab: 'Por mes',
      timelineTracksTooltip: 'Canciones guardadas',
      timelineWrappedAside:
        'Spotify no incluye fechas de guardado en listas Wrapped. Si añades tus Liked Songs, aquí aparecerán tus picos históricos.',
      topVoicesTitle: 'Las voces que más se repiten',
      savedAlbumsTitle: 'Discos completos en tu estantería',
      tracksUnit: (count) => `${count} ${count === 1 ? 'canción' : 'canciones'}`,
      albumCutsUnit: (count) => `${count} cortes`,
      leadScale: (tracks, artists, topArtist) =>
        topArtist
          ? `Tu archivo reúne ${tracks} canciones entre ${artists} artistas distintos, con ${topArtist} tirando del hilo con más insistencia que nadie.`
          : `Tu archivo reúne ${tracks} canciones repartidas entre ${artists} artistas distintos.`,
      leadAlbums: (albums, topAlbumArtist) =>
        topAlbumArtist
          ? `En plena era del single, todavía guardas ${albums} discos completos — con ${topAlbumArtist} al frente de tu estantería.`
          : `En plena era del single, todavía mantienes ${albums} discos completos en tu colección.`,
      leadPeak: (monthLabel, count) =>
        `Tu mayor fiebre de descubrimiento llegó en ${monthLabel}, cuando guardaste ${count} canciones en un solo mes.`,
    },
    chapter2: {
      quadrantTitle: 'Mapa emocional: Valence × Energy',
      quadrantSubtitle: 'Cada punto es una canción de tu rotación. Pulsa o pasa el cursor para descubrir cuál es.',
      quadrantXAxis: 'Valence (sombra → luz)',
      quadrantYAxis: 'Energy (calma → intensidad)',
      quadrantLegendSpotlight: 'Tu rotación',
      quadrantLegendMean: 'Centro medio',
      quadrantLegendGlobalMean: 'Media del archivo',
      quadrantInspectPrompt: 'Pulsa o pasa el cursor sobre cualquier punto para identificar la canción.',
      quadrantClearSelection: 'Limpiar selección',
      quadrantSampledNote: (shown, total) =>
        `Muestra representativa de ${shown} sobre ${total} canciones.`,
      leadTensionParadox: (tensionPct, energyPct, valencePct) =>
        `Un ${tensionPct} de tu música vive en Tensión: buscas el golpe físico de la energía alta (${energyPct}), pero desconfías de la alegría fácil (${valencePct} de valencia).`,
      leadBrightMinor: (valencePct, minorPct) =>
        `Aunque tus canciones suenan abiertas y luminosas (${valencePct} de valencia), el ${minorPct} está escrito en tonalidad menor: baile con resaca emocional.`,
      leadDominant: (quadrantLabel, pct) =>
        `Tu centro de gravedad cae en ${quadrantLabel}, que concentra el ${pct} de tu rotación actual.`,
      studioMinorBias: (minorPct) =>
        `Además, el ${minorPct} respira en modo menor: prefieres el matiz nostálgico o tenso frente al optimismo plano.`,
      studioMajorBias: (majorPct) =>
        `Además, un ${majorPct} se apoya en modo mayor: melodías claras y directas por encima de la penumbra.`,
      studioLoudMaster: (db) =>
        `Suenas a un volumen medio alto (${db}): producciones frontales, pensadas para llenar el espacio sin pedir silencio.`,
      studioDynamicMaster: (db) =>
        `Con una presión sonora contenida (${db}), dejas aire y dinámica real entre instrumentos.`,
      studioFastPulse: (bpm) => `El pulso medio corre rápido (${bpm}), tirando siempre hacia delante.`,
      studioSlowPulse: (bpm) => `El pulso medio baja las revoluciones (${bpm}), con espacio para quedarse en cada compás.`,
    },
    chapter3: {
      leadSpread: (minTrack, minArtist, minScore, maxTrack, maxArtist, maxScore, spread) =>
        `Entre "${minTrack}" de ${minArtist} (${minScore}/100) y "${maxTrack}" de ${maxArtist} (${maxScore}/100) hay una brecha de ${spread} puntos. Dos mundos opuestos conviviendo en el mismo oído.`,
      leadLeanUnderground: (pct) =>
        `Un ${pct} de tu rotación vive lejos del radar comercial: prefieres excavar antes que seguir las listas.`,
      leadLeanMainstream: (pct) =>
        `El ${pct} de tus canciones son hits de primer nivel: te atraen los estribillos masivos sin complejo, aunque siempre cueles alguna rareza.`,
      leadLeanBalanced: (undergroundPct, mainstreamPct) =>
        `Te mueves en territorio intermedio (${undergroundPct} underground frente a ${mainstreamPct} mainstream), saltando de cortes ocultos a estadios sin pedir permiso.`,
      duelUndergroundLabel: 'EL CORTE MÁS OCULTO',
      duelMainstreamLabel: 'EL HIT MÁS MASIVO',
      restUndergroundTitle: 'Otros cortes lejos del radar',
      restMainstreamTitle: 'Otros gigantes de tu rotación',
      popularityUnit: '/100',
    },
    chapter4: {
      loyaltyLow: (pct) =>
        `Solo el ${pct} de tu rotación actual ya estaba en tus Me gusta. Estás mudando de piel: escuchas más hacia lo nuevo que hacia tu archivo.`,
      loyaltyMid: (pct) =>
        `Un ${pct} de tu rotación actual ya vivía en tus Me gusta: mezclas a partes parecidas el regreso a tu refugio y la búsqueda de aire nuevo.`,
      loyaltyHigh: (pct) =>
        `El ${pct} de tu rotación actual ya pertenecía a tus Me gusta. Cuando algo te convence de verdad, se queda contigo durante años.`,
      loyaltyAlbumsAddon: (pct) =>
        `Además, un ${pct} de estos temas proviene directamente de discos que guardaste completos.`,
      shiftNewerEra: (years) => `te acercas ${years} años más al presente`,
      shiftOlderEra: (years) => `miras ${years} años más atrás que tu histórico`,
      shiftBrighter: (pts) => `suenas más luminoso (${pts})`,
      shiftDarker: (pts) => `te has vuelto más sombrío (${pts})`,
      shiftMoreEnergy: (pts) => `has subido la intensidad (${pts})`,
      shiftCalmer: (pts) => `has bajado las pulsaciones (${pts})`,
      shiftFaster: (bpm) => `aceleras el pulso (${bpm})`,
      shiftSlower: (bpm) => `frenas el tempo (${bpm})`,
      shiftMoreExplicit: (pts) => `entra más contenido explícito (${pts})`,
      shiftLessExplicit: (pts) => `baja el contenido explícito (${pts})`,
      shiftStableSummary:
        'En lo estrictamente sonoro mantienes una línea sorprendentemente fiel: tu temperatura musical apenas se ha movido respecto a tu archivo.',
      comparisonChartTitle: 'Tu archivo frente a tu momento actual',
      comparisonChartSubtitle: 'Histórico de Me gusta (latón) comparado con tu rotación principal (bermellón).',
      legendHistoric: 'Histórico (Me gusta)',
      legendCurrent: 'Ahora (Principal)',
      traitValence: 'Luminosidad',
      traitEnergy: 'Energía',
      traitDanceability: 'Ritmo',
      traitAcousticness: 'Acústico',
      traitExplicit: 'Explícito',
      genreShiftsTitle: 'Qué gana terreno y qué pierde peso',
      risingGenresTitle: 'En ascenso',
      fadingGenresTitle: 'En retirada',
      decadesLead: (count, firstLabel, lastLabel, topDecade) =>
        `Tu lista cruza ${count} décadas distintas, desde los ${firstLabel} hasta los ${lastLabel}, con el grueso de tu rotación concentrado en los ${topDecade}.`,
      decadesSingleLead: (decadeLabel) =>
        `Toda tu selección orbita alrededor de una sola época: los ${decadeLabel}.`,
      decadesAside:
        'Si añades tu archivo Liked Songs, este capítulo comparará tu histórico completo contra lo que escuchas ahora.',
      decadesChartTitle: 'Tu viaje por décadas',
      decadesChartSubtitle: 'Volumen de canciones frente a su evolución de tono y energía.',
      decadesTrackCountLabel: 'Canciones',
      decadesMetricValence: 'Luminosidad',
      decadesMetricEnergy: 'Energía',
      noDecadesData: 'No hay suficientes años de lanzamiento para trazar una línea por décadas.',
    },
    chapter5: {
      archetypeEyebrow: (tag) => `ARQUETIPO · ${tag.toUpperCase()}`,
      findingsTitle: 'Lo que dicen tus datos sin adornos',
      severityLabels: {
        contradiction: 'Contradicción',
        highlight: 'Rasgo clave',
        notice: 'Hábito',
      },
      colophonPrivacy: 'Calculado íntegramente en tu navegador · Tus archivos nunca salieron de aquí',
      colophonEditCta: 'Cambiar o añadir archivos',
      colophonTopCta: 'Volver al principio',
    },
    shortChapters: {
      the_archive: 'Archivo',
      sonic_dna: 'ADN',
      the_contrast: 'Contraste',
      the_evolution: 'Evolución',
      the_verdict: 'Veredicto',
      share_cards: 'Tarjetas',
    },
    cards: {
      stageHeadline: 'Láminas editoriales listas para compartir',
      chapterIntro:
        'Cuatro tarjetas verticales 1080×1920 con zonas seguras para Stories y cifras verificadas. Se exportan en alta resolución directamente desde tu navegador.',
      formatSpec: '9:16 VERTICAL · 1080 × 1920 PX · PNG',
      upgradeAiConnect: 'Añadir citas IA (BYOK)',
      upgradeAiGenerate: 'Generar citas IA',
      downloadOneCta: 'Descargar PNG',
      downloadingOne: 'Renderizando...',
      downloadedFeedback: 'Descargada',
      downloadAllCta: 'Descargar las 4 (pack)',
      downloadingPack: (current, total) => `Exportando ${current}/${total}...`,
      exportError:
        'No se pudo generar el PNG en este navegador. Inténtalo de nuevo o revisa los permisos de descarga.',
      inspectHint: 'Ampliar',
      inspectCardAria: 'Ampliar previsualización de tarjeta',
      openExplorerCta: 'Bucear en el Modo Explorador',
    },
    explorer: {
      eyebrow: 'MODO EXPLORADOR · LABORATORIO DE DATOS',
      title: 'Inspecciona cada pista, tonalidad y cifra',
      tabsAria: 'Secciones del Explorador',
      tabTracks: 'Pistas',
      tabAlbums: 'Álbumes',
      tabLab: 'Laboratorio Acústico',
      tabRankings: 'Rankings',
      fromStoryPrefix: 'Desde Story',
      backToStoryCta: 'Volver a Story',
      albumsFilterAria: 'Filtros rápidos de álbumes',
      albumsFilterAll: 'Todos',
      albumsFilterMulti: '≥ 3 pistas',
      albumsFilterSaved: 'Guardados',
      albumsSortLabel: 'Ordenar álbumes',
      albumsSortTracks: 'Más pistas',
      albumsSortPop: 'Popularidad',
      albumsSortYear: 'Año',
      albumsSortName: 'Álbum (A–Z)',
      albumsSortArtist: 'Artista',
      albumsSortBpm: 'BPM medio',
      albumsSavedBadge: 'Guardado',
      albumsEmptyTitle: 'No hay álbumes en esta vista',
      albumsEmptySavedBody:
        'Sube tu archivo Saved Albums desde Archivos para ver aquí tus discos completos guardados.',
      albumsEmptyMultiBody:
        'Ningún álbum alcanza 3 o más pistas con los filtros activos. Cambia a "Todos" o limpia filtros.',
      albumsEmptyBody:
        'Prueba a ajustar la búsqueda o limpiar alguno de los filtros activos.',
      albumsViewAllCta: 'Abrir pestaña Álbumes',
      albumDrawerCloseAria: 'Cerrar ficha de álbum',
      albumDrawerEyebrow: 'FICHA DE ÁLBUM · ADN ACÚSTICO',
      albumDrawerDnaTitle: 'ADN ACÚSTICO DEL DISCO',
      albumDrawerTracklistTitle: 'PISTAS EN TU BIBLIOTECA',
      albumDrawerFilterByAlbum: 'Ver pistas en tabla',
      albumDrawerFilterByArtist: 'Filtrar artista',
      albumDrawerMatchesFilterBadge: 'En filtro',
      albumDrawerPartialFilterNote: (matching, total) =>
        `Mostrando las ${total} pistas del disco en este scope (${matching} coinciden con los filtros activos).`,
      albumOpenAria: (albumName) => `Abrir ficha del álbum ${albumName}`,
      quadrantModeAria: 'Modo del cuadrante emocional',
      quadrantModeTracks: 'Pistas',
      quadrantModeArtists: 'Artistas',
      quadrantArtistInspectorTitle: 'INSPECTOR DE ARTISTA',
      quadrantArtistInspectPrompt:
        'Pasa el ratón o pulsa una burbuja para ver la media acústica del artista y saltar a sus canciones.',
      quadrantArtistFilterCta: (artist) => `Filtrar por ${artist}`,
      quadrantArtistTracksLabel: 'Pistas',
      quadrantArtistAlbumsLabel: 'Álbumes',
      quadrantArtistTopTrackLabel: 'Tema destacado',
      quadrantArtistsFooter: (shown, total, minTracks) =>
        `Proyectando ${shown} de ${total} artistas en su media acústica (≥ ${minTracks} ${minTracks === 1 ? 'pista' : 'pistas'}). Tamaño = nº de canciones · Doble clic filtra al instante.`,
      quadrantArtistsZoomFooter: (quadrantLabel, shown) =>
        `Zoom ×4 en ${quadrantLabel} · ${shown} artistas cuya media real cae en este cuadrante.`,
      quadrantArtistsEmpty:
        'No hay artistas con centro acústico dentro de esta selección o cuadrante.',
      filtersSectionAria: 'Filtros del Explorador',
      filterDataset: 'Dataset de origen',
      scopeGlobalOption: (tracks) => `Biblioteca global (${tracks})`,
      searchPlaceholder: 'Buscar pista, artista, álbum, género o sello...',
      clearSearchAria: 'Limpiar búsqueda',
      tracksCountSuffix: 'pistas',
      artistsCountSuffix: 'artistas',
      albumsCountSuffix: 'álbumes',
      filtersToggleLabel: 'Filtros',
      clearFiltersCta: 'Limpiar',
      filterAll: 'Todos',
      filterArtist: 'Artista',
      filterGenre: 'Género',
      filterDecade: 'Década',
      filterKeyMode: 'Tonalidad / Modo',
      filterKey: 'Tonalidad',
      filterKeyShort: 'Nota',
      filterMode: 'Modo',
      filterModeShort: 'Modo',
      modeMajor: 'Mayor',
      modeMinor: 'Menor',
      filterQuadrant: 'Cuadrante',
      filterPopularity: 'Popularidad',
      filterExplicitOnly: 'Explícitas',
      bpmMinAria: 'BPM mínimo',
      bpmMaxAria: 'BPM máximo',
      popMinAria: 'Popularidad mínima',
      popMaxAria: 'Popularidad máxima',
      capsuleAiLabel: 'CÁPSULA IA · OFF THE RECORD',
      capsuleBaseLabel: 'LECTURA TÉCNICA · MODO BASE',
      capsuleAiScopeGlobalNote: 'Lectura IA · Biblioteca completa',
      capsuleAiScopeFull: 'Lectura IA · Biblioteca completa',
      capsuleBaseLiveCount: (count) => `En vivo · ${count} pistas`,
      emptyTitle: 'Sin pistas que coincidan con estos filtros',
      emptyBody:
        'Prueba a relajar el rango de BPM, popularidad o limpiar alguno de los filtros activos.',
      mobileSortLabel: 'Ordenar por',
      toggleSortDirAria: 'Invertir ordenación',
      colTrack: 'Pista / Artista',
      colYear: 'Año',
      colKey: 'Tono',
      colPopularity: 'Pop.',
      colDuration: 'Dur.',
      prevPage: 'Anterior',
      nextPage: 'Siguiente',
      sheetAudioFeaturesTitle: 'RADIOGRAFÍA ACÚSTICA (12 FEATURES)',
      sheetMetadataTitle: 'METADATOS Y ORIGEN',
      sheetAlbum: 'Álbum',
      sheetRelease: 'Lanzamiento',
      sheetAddedAt: 'Guardada el',
      sheetAddedAtUnknown: 'No registrada (1970 / Wrapped)',
      sheetLabel: 'Sello',
      sheetFilterByArtistGenre: 'FILTRAR POR ARTISTA O GÉNERO',
      sheetPresentIn: 'PRESENTE EN TUS CSV',
      featureLabels: {
        danceability: 'Bailabilidad',
        energy: 'Energía',
        valence: 'Valencia',
        acousticness: 'Acústica',
        instrumentalness: 'Instrumental',
        speechiness: 'Voz hablada',
        liveness: 'Directo',
        loudness: 'Volumen',
        timeSignature: 'Compás',
      },
      drillDownHint: 'Pulsa cualquier barra o etiqueta para filtrar',
      labQuadrantEyebrow: 'PLANO EMOCIONAL',
      labQuadrantTitle: 'Cuadrante Valence × Energy',
      labTonalityEyebrow: 'ARMONÍA Y COMPÁS',
      labTonalityTitle: '12 tonalidades y balance Mayor / Menor',
      modeBalanceTitle: 'BALANCE DE MODO (PULSA PARA FILTRAR)',
      topKeysTitle: 'TONALIDADES MÁS FRECUENTES',
      timeSignaturesTitle: 'COMPASES',
      labTempoEyebrow: 'PULSO Y MASTERING',
      labTempoTitle: 'Distribución de Tempo (BPM) y Volumen (dB)',
      bpmHistogramTitle: 'Histograma de BPM (pulsa una banda)',
      loudnessHistogramTitle: 'Presión sonora de masterización (dB)',
      loudnessScaleHint: 'Más cerca de 0 dB = master más comprimido y frontal.',
      meanLabel: 'Media',
      medianLabel: 'Mediana',
      labPopularityEyebrow: 'ALCANCE Y ÉPOCA',
      labPopularityTitle: 'Histograma de Popularidad y Décadas',
      popularityHistogramTitle: 'Popularidad Spotify (0–100)',
      decadesHistogramTitle: 'Pistas por década (pulsa para filtrar)',
      rankingsArtistsTitle: 'Ranking completo de artistas',
      rankingsGenresTitle: 'Ranking completo de géneros',
      rankingsAlbumsTitle: 'Álbumes guardados',
      uniqueLabel: 'únicos',
      untaggedGenresNotice: (pct, count) =>
        `${pct} de estas pistas (${count}) llegan sin género en Exportify y se excluyen del ranking sin inventar categorías.`,
      noGenresAvailable: 'No hay pistas etiquetadas con género en esta selección.',
      noSavedAlbumsNote:
        'Carga tu CSV de Saved Albums desde Archivos para desbloquear el listado agrupado de discos completos.',
      showMoreCta: (remaining) => `Mostrar más (${remaining} restantes)`,
    },
    byok: {
      headerModeBase: 'Modo Base',
      headerKeyReady: 'IA lista',
      headerModeAi: 'Off The Record',
      headerLoading: 'Consultando...',
      headerAria: 'Configurar clave IA propia (BYOK)',
      modalEyebrow: 'BYOK · TRAE TU PROPIA CLAVE',
      modalTitle: 'Modo Off The Record',
      modalSubtitle:
        'Conecta tu propio modelo directamente desde el navegador para redactar toda la edición psicológica en una única llamada JSON.',
      closeModalAria: 'Cerrar configuración BYOK',
      providerLabel: 'Proveedor',
      compatiblePresetLabel: 'Acceso rápido',
      baseUrlLabel: 'URL base del endpoint',
      baseUrlPlaceholder: 'https://openrouter.ai/api/v1 o http://localhost:11434/v1',
      customCspNotice:
        'En la demo publicada, la política CSP restringe conexiones salientes a Gemini, OpenAI, Anthropic, OpenRouter y localhost/127.0.0.1. Para otros proxies HTTPS externos, ejecuta la app en local.',
      modelPresetsLabel: 'Modelos sugeridos',
      modelInputLabel: 'Identificador del modelo (editable)',
      modelInputPlaceholder: 'Escribe o elige un ID de modelo',
      apiKeyLabel: 'API Key',
      apiKeyOptionalBadge: 'OPCIONAL EN LOCAL',
      getKeyLink: 'Obtener clave',
      showKeyAria: 'Mostrar API Key',
      hideKeyAria: 'Ocultar API Key',
      rememberCheckboxLabel: 'Recordar en este navegador (localStorage)',
      storageHintSession:
        'Por defecto tu clave se guarda solo en sessionStorage y se destruye al cerrar la pestaña.',
      storageHintLocal:
        'Guardada en localStorage de este navegador. Puedes borrarla de inmediato en cualquier momento.',
      clearKeyCta: 'Borrar clave',
      clearedFeedback: 'Clave y configuración borradas de este navegador.',
      privacyInspectorToggle: 'Ver JSON exacto que se enviará',
      privacyInspectorNoData:
        'Carga tus CSVs o la biblioteca de ejemplo para inspeccionar el JSON agregado exacto.',
      privacyBadgeLine: (kb, datasets) =>
        `${kb} KB agregados · ${datasets} ${datasets === 1 ? 'archivo' : 'archivos'} resumidos`,
      privacyChecksLine: '0 Track URIs · 0 ISRCs · 0 Added By · 0 filas crudas',
      saveAndGenerateCta: 'Guardar y generar lectura IA',
      saveOnlyCta: 'Guardar configuración',
      cancelCta: 'Cancelar',
      validationMissingKey: 'Introduce tu API Key para este proveedor.',
      validationMissingModel: 'Indica un identificador de modelo válido.',
      validationInvalidUrl:
        'Usa una URL válida https:// o http://localhost:11434/v1 para Ollama local.',
      storyBarEyebrowBase: 'MODO BASE · CÁLCULO LOCAL',
      storyBarEyebrowReady: 'BYOK LISTO · DISPARO MANUAL',
      storyBarEyebrowAi: (providerLabel, model) => `OFF THE RECORD · ${providerLabel} · ${model}`,
      storyBarInviteBase:
        'Conecta tu propia API Key para desbloquear la lectura psicológica sin filtros en una sola llamada privada.',
      storyBarReadyHint: (model) =>
        `Modelo listo (${model}). Pulsa cuando quieras generar la lectura IA — nunca consumimos tokens sin tu clic.`,
      storyBarStaleLocale: (cachedLocale) =>
        `Tienes una lectura IA en ${cachedLocale === 'es' ? 'español' : 'inglés'} guardada en esta sesión. Estás viendo Modo Base en español; pulsa para generar también en español.`,
      storyBarStaleDatasets:
        'Tus archivos CSV han cambiado. Estás viendo Modo Base actualizado; pulsa para regenerar la lectura IA sobre esta biblioteca.',
      connectByokCta: 'Conectar IA (BYOK)',
      generateAiCta: 'Generar lectura IA',
      regenerateAiCta: 'Regenerar',
      configureCta: 'Configurar',
      toggleAiLabel: 'IA',
      toggleBaseLabel: 'Base',
      toggleAria: 'Alternar entre narrativa IA y Modo Base',
      loadingStatus: (model) => `Consultando ${model} con tu resumen anónimo...`,
      cancelRequestCta: 'Cancelar',
      errorRetryCta: 'Reintentar',
      errorAdjustKeyCta: 'Ajustar clave',
      errorKeepBaseCta: 'Seguir en Modo Base',
      aiNoteEyebrow: 'OFF THE RECORD · NOTA DE LIBRETO IA',
      verdictAiEyebrow: (archetype) => `VEREDICTO OFF THE RECORD · ${archetype.toUpperCase()}`,
      verdictAiFindingsTitle: 'Contradicciones y firma psicológica',
      verdictBaseUnlockTitle: 'Desbloquea el veredicto Off The Record con tu propia IA',
      verdictBaseUnlockBody:
        'En Modo Base ves los hallazgos deterministas locales. Conecta tu clave BYOK para generar el ensayo editorial completo y las cápsulas del Explorador en una sola llamada privada.',
      colophonAiActive: (providerLabel, model) =>
        `Lectura generada vía ${providerLabel} (${model}) usando únicamente tu resumen agregado`,
    },
  },

  en: {
    meta: {
      brand: 'OFF THE RECORD',
      skipToContent: 'Skip to content',
    },
    nav: {
      languageAria: 'Language selector',
      editFiles: 'Files',
      filesCount: (count) => `${count} CSV`,
      chaptersAria: 'Chapter navigation',
      backToTop: 'Back to top',
      viewsAria: 'Main views',
      viewStory: 'Story',
      viewExplorer: 'Explorer',
      viewCards: 'Cards',
    },
    roles: {
      primary: 'Primary playlist',
      liked_songs: 'Liked Songs',
      saved_albums: 'Saved Albums',
      extra_playlist: 'Extra playlist',
    },
    profileRoles: {
      global: 'Global library',
      primary: 'Primary playlist',
      liked_songs: 'Liked Songs',
      saved_albums: 'Saved Albums',
      extra_playlist: 'Extra playlist',
    },
    landing: {
      eyebrow: 'LOCAL EDITION · 100% IN YOUR BROWSER',
      headline: 'Your music story, measured with precision and zero fluff.',
      subtitle:
        'Drop your Exportify CSVs to dissect your acoustic DNA, your contradictions between underground cuts and mass hits, and how your ear has shifted over time.',
      privacyNote:
        'Strict privacy: your files are parsed in browser memory and never leave your device.',
      guideTitle: 'How to export your library in 3 steps',
      guideOpenExportify: 'Open Exportify',
      guideSteps: [
        {
          number: '01',
          title: 'Connect Spotify on Exportify',
          description:
            'Open exportify.net with your Spotify account. It is free and exports CSV files instantly.',
        },
        {
          number: '02',
          title: 'Download your primary list and optionals',
          description:
            'Export your annual Top or favorite playlist (required). Adding Liked Songs and Saved Albums unlocks accumulation peaks and historical shifts.',
        },
        {
          number: '03',
          title: 'Drop your CSVs here',
          description:
            'The local engine cleans duplicates, 1970 Wrapped sentinels, and missing audio features before building your edition.',
        },
      ],
      demoEyebrow: 'DEMO · 1 CLICK',
      demoCta: 'Try with sample library',
      demoSubtitle:
        'Loads 3 anonymized CSVs (Top + Liked Songs + Saved Albums) and opens the story immediately.',
      demoLoading: 'Reading sample library...',
      orUploadDivider: 'or upload your own Exportify CSVs',
      primarySlotTitle: 'Primary playlist',
      primarySlotBadge: 'REQUIRED',
      primarySlotHint: 'Your annual Top or the playlist that best captures your current rotation.',
      optionalSectionTitle: 'Optional files (enrich the story)',
      likedSlotTitle: 'Liked Songs',
      likedSlotHint:
        'Unlocks historical cross-checks in The Evolution and saving peaks in The Archive.',
      albumsSlotTitle: 'Saved Albums',
      albumsSlotHint:
        'Groups complete records and measures how many Top cuts live on your saved albums.',
      extraSlotTitle: 'Extra playlists',
      extraSlotHint:
        'Add as many playlists as you want to expand your deduplicated global archive.',
      dropzoneCta: 'Drag a CSV or click to browse',
      dropzoneReplace: 'Replace CSV',
      dropzoneAddMore: 'Add CSV(s)',
      dropzoneActive: 'Drop file here',
      roleSelectAria: 'Change file role',
      removeDatasetAria: 'Remove file',
      clearAll: 'Clear all',
      openStoryCta: 'Open your story',
      openExplorerCta: 'Open Explorer',
      openStorySummary: (files, uniqueTracks) =>
        `${files} ${files === 1 ? 'file' : 'files'} · ${uniqueTracks} unique tracks`,
      primaryMissingTitle: 'A primary playlist is required',
      primaryMissingBody:
        'Spotlight chapters need one file assigned as Primary. Upload another CSV or promote one you already loaded.',
      promoteToPrimaryCta: (name) => `Use "${name}" as Primary and open story`,
      loadedCoverage: (tracks, analyzed) => `${tracks} tracks · ${analyzed} full audio`,
      savedAlbumsMeta: (count) => `${count} grouped albums`,
      warningsBadge: (count) => `${count} ${count === 1 ? 'notice' : 'notices'}`,
      dismissErrorAria: 'Dismiss error alert',
      readingFiles: 'Parsing CSV files...',
      demoNetworkError:
        'Could not fetch the sample library from /demo/. Check your connection and try again.',
      noFilesYetNote:
        'No files loaded yet. Try the 1-click sample library or drop your primary CSV.',
    },
    story: {
      coverEyebrow: 'OFF THE RECORD EDITION',
      coverTracks: (tracks) => `${tracks} songs`,
      coverAlbums: (albums) => `${albums} full albums`,
      coverStartReading: 'Begin reading',
      chapterCounter: (order, total) => `0${order} / 0${total}`,
      dossierModeLabel: 'Dossier',
      expressModeLabel: 'Express',
      launchExpressCta: 'Express mode (5 scenes)',
      backToDossierCta: 'Open full Dossier',
      checkInExplorerCta: 'Verify in Explorer',
      openCardsTabCta: 'Export PNG cards',
      openArtistMapCta: 'Artist map',
      openLabCta: 'Open Acoustic Lab',
      openSavedAlbumsCta: 'View saved albums',
      exploreUndergroundCta: 'View underground (<30)',
      exploreMainstreamCta: 'View mainstream (70+)',
      dossierSections: {
        verdict: 'Verdict',
        contradictions: 'Contradictions',
        contrast: 'Contrast',
        pulse_evolution: 'Pulse & Evolution',
      },
      pulseArchiveTitle: 'Sonic pulse & archive',
    },
    chapter1: {
      timelineTitle: 'When your music arrived',
      timelineSubtitle: 'Saving spikes across your archive.',
      byYearTab: 'By year',
      byMonthTab: 'By month',
      timelineTracksTooltip: 'Saved songs',
      timelineWrappedAside:
        'Spotify omits saving dates on Wrapped playlists. Add your Liked Songs anytime to reveal your saving peaks.',
      topVoicesTitle: 'The voices you return to most',
      savedAlbumsTitle: 'Full records on your shelf',
      tracksUnit: (count) => `${count} ${count === 1 ? 'song' : 'songs'}`,
      albumCutsUnit: (count) => `${count} cuts`,
      leadScale: (tracks, artists, topArtist) =>
        topArtist
          ? `Your archive spans ${tracks} songs across ${artists} artists, with ${topArtist} pulling harder at the center than anyone else.`
          : `Your archive spans ${tracks} songs across ${artists} different artists.`,
      leadAlbums: (albums, topAlbumArtist) =>
        topAlbumArtist
          ? `In the age of singles, you still keep ${albums} complete albums—led by ${topAlbumArtist}.`
          : `In the age of singles, you still keep ${albums} complete albums on your shelf.`,
      leadPeak: (monthLabel, count) =>
        `Your sharpest discovery streak hit in ${monthLabel}, when you saved ${count} songs in a single month.`,
    },
    chapter2: {
      quadrantTitle: 'Emotional map: Valence × Energy',
      quadrantSubtitle: 'Every dot is a song in your rotation. Tap or hover any point to see which one.',
      quadrantXAxis: 'Valence (darker → brighter)',
      quadrantYAxis: 'Energy (calm → intense)',
      quadrantLegendSpotlight: 'Your rotation',
      quadrantLegendMean: 'Mean center',
      quadrantLegendGlobalMean: 'Archive average',
      quadrantInspectPrompt: 'Tap or hover any dot on the chart to inspect the track.',
      quadrantClearSelection: 'Clear selection',
      quadrantSampledNote: (shown, total) =>
        `Representative sample of ${shown} out of ${total} songs.`,
      leadTensionParadox: (tensionPct, energyPct, valencePct) =>
        `${tensionPct} of your rotation lands in Tension: you want the physical rush of high energy (${energyPct}), yet you steer clear of easy cheerfulness (${valencePct} valence).`,
      leadBrightMinor: (valencePct, minorPct) =>
        `Your songs feel bright on the surface (${valencePct} valence), yet ${minorPct} are built in minor keys—dancing with an emotional undercurrent.`,
      leadDominant: (quadrantLabel, pct) =>
        `Your emotional center of gravity sits in ${quadrantLabel}, claiming ${pct} of your current rotation.`,
      studioMinorBias: (minorPct) =>
        `${minorPct} leans into minor keys, favoring mood and tension over straightforward brightness.`,
      studioMajorBias: (majorPct) =>
        `${majorPct} favors major keys—direct, open melodies over darker shadows.`,
      studioLoudMaster: (db) =>
        `Your mixes run hot (${db}), favoring dense, front-row masters that leave little silence.`,
      studioDynamicMaster: (db) =>
        `With restrained loudness (${db}), your rotation leaves breathing room and real dynamic contrast.`,
      studioFastPulse: (bpm) => `The average pulse moves fast (${bpm}), constantly pushing forward.`,
      studioSlowPulse: (bpm) => `The average tempo takes its time (${bpm}), letting each bar settle.`,
    },
    chapter3: {
      leadSpread: (minTrack, minArtist, minScore, maxTrack, maxArtist, maxScore, spread) =>
        `Between "${minTrack}" by ${minArtist} (${minScore}/100) and "${maxTrack}" by ${maxArtist} (${maxScore}/100) sits a ${spread}-point divide—two opposite worlds sharing the same headphones.`,
      leadLeanUnderground: (pct) =>
        `${pct} of your rotation stays below the commercial radar: you dig deeper rather than following the charts.`,
      leadLeanMainstream: (pct) =>
        `${pct} of your songs are full-scale hits: you embrace massive choruses unapologetically while still slipping in left-field cuts.`,
      leadLeanBalanced: (undergroundPct, mainstreamPct) =>
        `You live right in the middle (${undergroundPct} underground vs ${mainstreamPct} mainstream), jumping from obscure cuts to arena anthems without blinking.`,
      duelUndergroundLabel: 'DEEPEST UNDERGROUND CUT',
      duelMainstreamLabel: 'BIGGEST MAINSTREAM HIT',
      restUndergroundTitle: 'More cuts off the radar',
      restMainstreamTitle: 'More heavyweights in rotation',
      popularityUnit: '/100',
    },
    chapter4: {
      loyaltyLow: (pct) =>
        `Only ${pct} of your current rotation already lived in Liked Songs. You are shedding old skin—chasing new music faster than you revisit your archive.`,
      loyaltyMid: (pct) =>
        `${pct} of your current rotation was already in Liked Songs: an even split between returning to trusted ground and pulling in fresh obsessions.`,
      loyaltyHigh: (pct) =>
        `${pct} of your current rotation already lived in Liked Songs. When a record earns your trust, it stays with you.`,
      loyaltyAlbumsAddon: (pct) =>
        `Another ${pct} of these songs comes straight from full albums you saved.`,
      shiftNewerEra: (years) => `you moved ${years} years closer to the present`,
      shiftOlderEra: (years) => `you reached ${years} years further back in time`,
      shiftBrighter: (pts) => `your sound grew brighter (${pts})`,
      shiftDarker: (pts) => `your mood turned darker (${pts})`,
      shiftMoreEnergy: (pts) => `you turned up the intensity (${pts})`,
      shiftCalmer: (pts) => `you dialed down the intensity (${pts})`,
      shiftFaster: (bpm) => `your pulse sped up (${bpm})`,
      shiftSlower: (bpm) => `your tempo slowed down (${bpm})`,
      shiftMoreExplicit: (pts) => `explicit tracks rose (${pts})`,
      shiftLessExplicit: (pts) => `explicit tracks dropped (${pts})`,
      shiftStableSummary:
        'Sonically, your compass barely budged—your emotional temperature stays remarkably steady against your archive.',
      comparisonChartTitle: 'Your archive vs your current rotation',
      comparisonChartSubtitle: 'Liked Songs baseline (brass) against your primary spotlight (vermilion).',
      legendHistoric: 'Archive (Liked Songs)',
      legendCurrent: 'Now (Primary)',
      traitValence: 'Brightness',
      traitEnergy: 'Energy',
      traitDanceability: 'Groove',
      traitAcousticness: 'Acoustic',
      traitExplicit: 'Explicit',
      genreShiftsTitle: 'What is gaining ground and what is fading',
      risingGenresTitle: 'Rising',
      fadingGenresTitle: 'Fading',
      decadesLead: (count, firstLabel, lastLabel, topDecade) =>
        `Your playlist spans ${count} decades from the ${firstLabel} to the ${lastLabel}, with its center of gravity in the ${topDecade}.`,
      decadesSingleLead: (decadeLabel) =>
        `Your entire selection orbits a single era: the ${decadeLabel}.`,
      decadesAside:
        'Add your Liked Songs file anytime to compare your long-term archive against what you play right now.',
      decadesChartTitle: 'Your arc across decades',
      decadesChartSubtitle: 'Song count paired with average brightness and energy.',
      decadesTrackCountLabel: 'Songs',
      decadesMetricValence: 'Brightness',
      decadesMetricEnergy: 'Energy',
      noDecadesData: 'Not enough valid release years to chart a decade arc.',
    },
    chapter5: {
      archetypeEyebrow: (tag) => `ARCHETYPE · ${tag.toUpperCase()}`,
      findingsTitle: 'What your listening reveals, unfiltered',
      severityLabels: {
        contradiction: 'Contradiction',
        highlight: 'Signature',
        notice: 'Habit',
      },
      colophonPrivacy: 'Computed entirely in your browser · Your files never left this device',
      colophonEditCta: 'Edit or add files',
      colophonTopCta: 'Back to top',
    },
    shortChapters: {
      the_archive: 'Archive',
      sonic_dna: 'DNA',
      the_contrast: 'Contrast',
      the_evolution: 'Evolution',
      the_verdict: 'Verdict',
      share_cards: 'Cards',
    },
    cards: {
      stageHeadline: 'Editorial posters ready to share',
      chapterIntro:
        'Four vertical 1080×1920 posters with safe Story margins and verified figures. Exported at full resolution directly in your browser.',
      formatSpec: '9:16 VERTICAL · 1080 × 1920 PX · PNG',
      upgradeAiConnect: 'Add AI quotes (BYOK)',
      upgradeAiGenerate: 'Generate AI quotes',
      downloadOneCta: 'Download PNG',
      downloadingOne: 'Rendering...',
      downloadedFeedback: 'Downloaded',
      downloadAllCta: 'Download all 4 (pack)',
      downloadingPack: (current, total) => `Exporting ${current}/${total}...`,
      exportError:
        'Could not render the PNG in this browser. Try again or check download permissions.',
      inspectHint: 'Expand',
      inspectCardAria: 'Expand card preview',
      openExplorerCta: 'Dive into Explorer Mode',
    },
    explorer: {
      eyebrow: 'EXPLORER MODE · DATA LAB',
      title: 'Inspect every track, key, and number',
      tabsAria: 'Explorer sections',
      tabTracks: 'Tracks',
      tabAlbums: 'Albums',
      tabLab: 'Acoustic Lab',
      tabRankings: 'Rankings',
      fromStoryPrefix: 'From Story',
      backToStoryCta: 'Back to Story',
      albumsFilterAria: 'Album quick filters',
      albumsFilterAll: 'All',
      albumsFilterMulti: '≥ 3 tracks',
      albumsFilterSaved: 'Saved',
      albumsSortLabel: 'Sort albums',
      albumsSortTracks: 'Most tracks',
      albumsSortPop: 'Popularity',
      albumsSortYear: 'Year',
      albumsSortName: 'Album (A–Z)',
      albumsSortArtist: 'Artist',
      albumsSortBpm: 'Mean BPM',
      albumsSavedBadge: 'Saved',
      albumsEmptyTitle: 'No albums in this view',
      albumsEmptySavedBody:
        'Upload your Saved Albums CSV from Files to browse your saved full-length records here.',
      albumsEmptyMultiBody:
        'No album reaches 3 or more tracks under the active filters. Switch to "All" or clear filters.',
      albumsEmptyBody: 'Try broadening your search or clearing one of the active filters.',
      albumsViewAllCta: 'Open Albums tab',
      albumDrawerCloseAria: 'Close album sheet',
      albumDrawerEyebrow: 'ALBUM SHEET · ACOUSTIC DNA',
      albumDrawerDnaTitle: 'ALBUM ACOUSTIC DNA',
      albumDrawerTracklistTitle: 'TRACKS IN YOUR LIBRARY',
      albumDrawerFilterByAlbum: 'View in tracks table',
      albumDrawerFilterByArtist: 'Filter artist',
      albumDrawerMatchesFilterBadge: 'Matches filter',
      albumDrawerPartialFilterNote: (matching, total) =>
        `Showing all ${total} tracks from this album in the current scope (${matching} match your active filters).`,
      albumOpenAria: (albumName) => `Open album sheet for ${albumName}`,
      quadrantModeAria: 'Emotional quadrant view mode',
      quadrantModeTracks: 'Tracks',
      quadrantModeArtists: 'Artists',
      quadrantArtistInspectorTitle: 'ARTIST INSPECTOR',
      quadrantArtistInspectPrompt:
        'Hover or tap any artist bubble to inspect their mean acoustic DNA and jump to their tracks.',
      quadrantArtistFilterCta: (artist) => `Filter by ${artist}`,
      quadrantArtistTracksLabel: 'Tracks',
      quadrantArtistAlbumsLabel: 'Albums',
      quadrantArtistTopTrackLabel: 'Top cut',
      quadrantArtistsFooter: (shown, total, minTracks) =>
        `Plotting ${shown} of ${total} artists at their mean acoustic center (≥ ${minTracks} ${minTracks === 1 ? 'track' : 'tracks'}). Size = track count · Double-click filters instantly.`,
      quadrantArtistsZoomFooter: (quadrantLabel, shown) =>
        `4× zoom on ${quadrantLabel} · ${shown} artists whose real acoustic center sits in this quadrant.`,
      quadrantArtistsEmpty:
        'No artists have their mean acoustic center inside this selection or quadrant.',
      filtersSectionAria: 'Explorer filters',
      filterDataset: 'Source dataset',
      scopeGlobalOption: (tracks) => `Global library (${tracks})`,
      searchPlaceholder: 'Search track, artist, album, genre, or label...',
      clearSearchAria: 'Clear search',
      tracksCountSuffix: 'tracks',
      artistsCountSuffix: 'artists',
      albumsCountSuffix: 'albums',
      filtersToggleLabel: 'Filters',
      clearFiltersCta: 'Clear',
      filterAll: 'All',
      filterArtist: 'Artist',
      filterGenre: 'Genre',
      filterDecade: 'Decade',
      filterKeyMode: 'Key / Mode',
      filterKey: 'Key',
      filterKeyShort: 'Key',
      filterMode: 'Mode',
      filterModeShort: 'Mode',
      modeMajor: 'Major',
      modeMinor: 'Minor',
      filterQuadrant: 'Quadrant',
      filterPopularity: 'Popularity',
      filterExplicitOnly: 'Explicit',
      bpmMinAria: 'Minimum BPM',
      bpmMaxAria: 'Maximum BPM',
      popMinAria: 'Minimum popularity',
      popMaxAria: 'Maximum popularity',
      capsuleAiLabel: 'AI CAPSULE · OFF THE RECORD',
      capsuleBaseLabel: 'TECHNICAL READ · BASE MODE',
      capsuleAiScopeGlobalNote: 'AI read · Full library',
      capsuleAiScopeFull: 'AI read · Full library',
      capsuleBaseLiveCount: (count) => `Live · ${count} tracks`,
      emptyTitle: 'No tracks match these filters',
      emptyBody:
        'Try widening the BPM or popularity range, or clearing one of the active filters.',
      mobileSortLabel: 'Sort by',
      toggleSortDirAria: 'Toggle sort direction',
      colTrack: 'Track / Artist',
      colYear: 'Year',
      colKey: 'Key',
      colPopularity: 'Pop.',
      colDuration: 'Time',
      prevPage: 'Prev',
      nextPage: 'Next',
      sheetAudioFeaturesTitle: 'ACOUSTIC X-RAY (12 FEATURES)',
      sheetMetadataTitle: 'METADATA & PROVENANCE',
      sheetAlbum: 'Album',
      sheetRelease: 'Release date',
      sheetAddedAt: 'Saved on',
      sheetAddedAtUnknown: 'Not recorded (1970 / Wrapped)',
      sheetLabel: 'Label',
      sheetFilterByArtistGenre: 'FILTER BY ARTIST OR GENRE',
      sheetPresentIn: 'PRESENT IN YOUR CSVS',
      featureLabels: {
        danceability: 'Danceability',
        energy: 'Energy',
        valence: 'Valence',
        acousticness: 'Acousticness',
        instrumentalness: 'Instrumentalness',
        speechiness: 'Speechiness',
        liveness: 'Liveness',
        loudness: 'Loudness',
        timeSignature: 'Time sig.',
      },
      drillDownHint: 'Click any bar or tag to filter',
      labQuadrantEyebrow: 'EMOTIONAL PLANE',
      labQuadrantTitle: 'Valence × Energy Quadrant',
      labTonalityEyebrow: 'HARMONY & METER',
      labTonalityTitle: '12 Musical Keys & Major / Minor Split',
      modeBalanceTitle: 'MODE BALANCE (CLICK TO FILTER)',
      topKeysTitle: 'TOP KEY SIGNATURES',
      timeSignaturesTitle: 'TIME SIGNATURES',
      labTempoEyebrow: 'PULSE & MASTERING',
      labTempoTitle: 'Tempo (BPM) & Loudness (dB) Distributions',
      bpmHistogramTitle: 'BPM Histogram (click a band)',
      loudnessHistogramTitle: 'Mastering Loudness (dB)',
      loudnessScaleHint: 'Closer to 0 dB = louder, more compressed master.',
      meanLabel: 'Mean',
      medianLabel: 'Median',
      labPopularityEyebrow: 'REACH & ERA',
      labPopularityTitle: 'Popularity Histogram & Decades',
      popularityHistogramTitle: 'Spotify Popularity (0–100)',
      decadesHistogramTitle: 'Tracks by decade (click to filter)',
      rankingsArtistsTitle: 'Full Artist Ranking',
      rankingsGenresTitle: 'Full Genre Ranking',
      rankingsAlbumsTitle: 'Saved Albums',
      uniqueLabel: 'unique',
      untaggedGenresNotice: (pct, count) =>
        `${pct} of these tracks (${count}) arrive without genre tags in Exportify and are excluded rather than inventing categories.`,
      noGenresAvailable: 'No genre-tagged tracks in this selection.',
      noSavedAlbumsNote:
        'Load your Saved Albums CSV from Files to unlock the grouped full-album ledger.',
      showMoreCta: (remaining) => `Show more (${remaining} left)`,
    },
    byok: {
      headerModeBase: 'Base Mode',
      headerKeyReady: 'AI ready',
      headerModeAi: 'Off The Record',
      headerLoading: 'Querying...',
      headerAria: 'Configure BYOK AI key',
      modalEyebrow: 'BYOK · BRING YOUR OWN KEY',
      modalTitle: 'Off The Record Mode',
      modalSubtitle:
        'Connect your own model directly from your browser to write the full psychological edition in a single structured JSON call.',
      closeModalAria: 'Close BYOK configuration',
      providerLabel: 'Provider',
      compatiblePresetLabel: 'Quick preset',
      baseUrlLabel: 'Endpoint base URL',
      baseUrlPlaceholder: 'https://openrouter.ai/api/v1 or http://localhost:11434/v1',
      customCspNotice:
        'On the hosted deployment, strict CSP restricts outbound requests to Gemini, OpenAI, Anthropic, OpenRouter, and localhost/127.0.0.1. For other external HTTPS proxies, run the app locally.',
      modelPresetsLabel: 'Suggested models',
      modelInputLabel: 'Model identifier (editable)',
      modelInputPlaceholder: 'Type or choose a model ID',
      apiKeyLabel: 'API Key',
      apiKeyOptionalBadge: 'OPTIONAL LOCALLY',
      getKeyLink: 'Get API key',
      showKeyAria: 'Show API key',
      hideKeyAria: 'Hide API key',
      rememberCheckboxLabel: 'Remember in this browser (localStorage)',
      storageHintSession:
        'By default your key is kept in sessionStorage only and wiped when you close this tab.',
      storageHintLocal:
        'Saved in this browser localStorage. You can wipe it immediately at any time.',
      clearKeyCta: 'Clear key',
      clearedFeedback: 'Key and settings wiped from this browser.',
      privacyInspectorToggle: 'Inspect exact JSON payload to be sent',
      privacyInspectorNoData:
        'Load your CSVs or the sample library to inspect the exact aggregated JSON payload.',
      privacyBadgeLine: (kb, datasets) =>
        `${kb} KB aggregated · ${datasets} ${datasets === 1 ? 'file' : 'files'} summarized`,
      privacyChecksLine: '0 Track URIs · 0 ISRCs · 0 Added By · 0 raw rows',
      saveAndGenerateCta: 'Save & generate AI reading',
      saveOnlyCta: 'Save settings',
      cancelCta: 'Cancel',
      validationMissingKey: 'Enter your API key for this provider.',
      validationMissingModel: 'Specify a valid model identifier.',
      validationInvalidUrl:
        'Enter a valid https:// URL or http://localhost:11434/v1 for local Ollama.',
      storyBarEyebrowBase: 'BASE MODE · LOCAL ENGINE',
      storyBarEyebrowReady: 'BYOK READY · MANUAL TRIGGER',
      storyBarEyebrowAi: (providerLabel, model) => `OFF THE RECORD · ${providerLabel} · ${model}`,
      storyBarInviteBase:
        'Connect your own API key to unlock the unfiltered psychological reading in one private call.',
      storyBarReadyHint: (model) =>
        `Model ready (${model}). Click whenever you want to generate the AI reading—tokens are never spent automatically.`,
      storyBarStaleLocale: (cachedLocale) =>
        `You already generated an AI reading in ${cachedLocale === 'es' ? 'Spanish' : 'English'} this session. Showing Base Mode in English; click to generate in English too.`,
      storyBarStaleDatasets:
        'Your loaded CSVs changed. Showing updated Base Mode; click to regenerate the AI reading for this library.',
      connectByokCta: 'Connect AI (BYOK)',
      generateAiCta: 'Generate AI reading',
      regenerateAiCta: 'Regenerate',
      configureCta: 'Settings',
      toggleAiLabel: 'AI',
      toggleBaseLabel: 'Base',
      toggleAria: 'Switch between AI narrative and Base Mode',
      loadingStatus: (model) => `Querying ${model} with your redacted summary...`,
      cancelRequestCta: 'Cancel',
      errorRetryCta: 'Retry',
      errorAdjustKeyCta: 'Edit key',
      errorKeepBaseCta: 'Continue in Base Mode',
      aiNoteEyebrow: 'OFF THE RECORD · AI LINER NOTE',
      verdictAiEyebrow: (archetype) => `OFF THE RECORD VERDICT · ${archetype.toUpperCase()}`,
      verdictAiFindingsTitle: 'Contradictions & sonic signature',
      verdictBaseUnlockTitle: 'Unlock the Off The Record verdict with your own AI',
      verdictBaseUnlockBody:
        'Base Mode shows deterministic local findings. Connect your BYOK key to generate the full editorial essay and Explorer capsules in one private call.',
      colophonAiActive: (providerLabel, model) =>
        `Narrative generated via ${providerLabel} (${model}) from aggregated summary only`,
    },
  },
};
