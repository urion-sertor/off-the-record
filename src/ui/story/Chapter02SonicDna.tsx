import { useMemo } from 'react';
import type { AiMotionProfile, AiSonicDnaChapter } from '../../core/ai';
import {
  extractQuadrantPoints,
  QUADRANT_LABELS,
  resolveTracksForRole,
  type LibraryAnalysis,
} from '../../core/stats';
import type { Locale, SonicDnaChapterData } from '../../core/stories';
import { formatBpm, formatDb, formatPercent } from '../i18n/formatters';
import { UI_MESSAGES } from '../i18n/messages';
import { AiLinerNote } from '../components/AiLinerNote';
import { ChapterHeader } from '../components/ChapterHeader';
import { ChapterReveal, EditorialBlock } from '../components/EditorialMotion';
import { StudioPulseConsole } from '../components/StudioPulseConsole';
import { ValenceEnergyQuadrant } from '../charts/ValenceEnergyQuadrant';

interface Chapter02SonicDnaProps {
  chapter: SonicDnaChapterData;
  analysis: LibraryAnalysis;
  aiChapter?: AiSonicDnaChapter | null;
  motionProfile?: AiMotionProfile | null;
  locale: Locale;
}

export function Chapter02SonicDna({
  chapter,
  analysis,
  aiChapter = null,
  motionProfile = null,
  locale,
}: Chapter02SonicDnaProps) {
  const t = UI_MESSAGES[locale];

  const spotlightTracks = useMemo(
    () => resolveTracksForRole(analysis, chapter.sourceRole, chapter.profile.datasetId),
    [analysis, chapter.sourceRole, chapter.profile.datasetId],
  );

  const quadrantData = useMemo(
    () => extractQuadrantPoints(spotlightTracks, 600),
    [spotlightTracks],
  );

  const energyMean = chapter.profile.features.energy?.mean ?? null;
  const valenceMean = chapter.profile.features.valence?.mean ?? null;
  const minorRatio = chapter.tonality.mode.minorRatio;
  const majorRatio = chapter.tonality.mode.majorRatio;
  const dominant = chapter.quadrants.dominantQuadrant;

  // Base Mode deterministic emotional conclusion
  let emotionalLead: string | null = null;
  if (
    energyMean !== null &&
    valenceMean !== null &&
    (chapter.quadrants.ratios.tension >= 0.3 || (energyMean >= 0.6 && valenceMean <= 0.45))
  ) {
    emotionalLead = t.chapter2.leadTensionParadox(
      formatPercent(chapter.quadrants.ratios.tension, locale),
      formatPercent(energyMean, locale),
      formatPercent(valenceMean, locale),
    );
  } else if (valenceMean !== null && valenceMean >= 0.55 && minorRatio >= 0.55) {
    emotionalLead = t.chapter2.leadBrightMinor(
      formatPercent(valenceMean, locale),
      formatPercent(minorRatio, locale),
    );
  } else if (dominant) {
    emotionalLead = t.chapter2.leadDominant(
      QUADRANT_LABELS[dominant][locale],
      formatPercent(chapter.quadrants.ratios[dominant], locale),
    );
  }

  const studioNotes: string[] = [];
  if (chapter.tonality.mode.knownCount > 0) {
    if (minorRatio >= 0.58 && !(valenceMean !== null && valenceMean >= 0.55)) {
      studioNotes.push(t.chapter2.studioMinorBias(formatPercent(minorRatio, locale)));
    } else if (majorRatio >= 0.58) {
      studioNotes.push(t.chapter2.studioMajorBias(formatPercent(majorRatio, locale)));
    }
  }

  const loudnessMean = chapter.loudness?.mean ?? null;
  if (loudnessMean !== null) {
    if (loudnessMean >= -5.8) {
      studioNotes.push(t.chapter2.studioLoudMaster(formatDb(loudnessMean, locale)));
    } else if (loudnessMean <= -9.5) {
      studioNotes.push(t.chapter2.studioDynamicMaster(formatDb(loudnessMean, locale)));
    }
  }

  const tempoMean = chapter.tempo?.mean ?? null;
  if (tempoMean !== null && studioNotes.length < 2) {
    if (tempoMean >= 126) {
      studioNotes.push(t.chapter2.studioFastPulse(formatBpm(tempoMean, locale)));
    } else if (tempoMean <= 98) {
      studioNotes.push(t.chapter2.studioSlowPulse(formatBpm(tempoMean, locale)));
    }
  }

  return (
    <ChapterReveal id="sonic_dna" motionProfile={motionProfile}>
      <ChapterHeader spec={chapter.spec} locale={locale} />

      {/* Narrative emotional framing (Surgical AI Take or Base Mode) */}
      {aiChapter ? (
        <AiLinerNote
          headline={aiChapter.headline}
          take={aiChapter.take}
          motionProfile={motionProfile}
          locale={locale}
        />
      ) : emotionalLead ? (
        <div className="editorial-measure space-y-3 text-base leading-relaxed text-[var(--ink-primary)] sm:text-lg">
          <p>{emotionalLead}</p>
          {studioNotes.length > 0 ? (
            <p className="text-sm text-[var(--ink-secondary)] sm:text-base">
              {studioNotes.slice(0, 2).join(' ')}
            </p>
          ) : null}
        </div>
      ) : null}

      {/* AI-Directed Analog Studio Console (BPM Oscilloscope + VU Loudness + Micro-Reads) */}
      {aiChapter ? (
        <StudioPulseConsole
          tempoMean={tempoMean}
          loudnessMeanDb={loudnessMean}
          readings={aiChapter.studioReadings}
          motionProfile={motionProfile}
          locale={locale}
        />
      ) : null}

      {/* Undisputed centerpiece: Interactive Valence x Energy Quadrant with AI focus highlight */}
      <EditorialBlock className="mt-10" motionProfile={motionProfile}>
        <ValenceEnergyQuadrant
          points={quadrantData.points}
          totalClassified={quadrantData.totalClassified}
          isSampled={quadrantData.isSampled}
          quadrants={chapter.quadrants}
          meanValence={valenceMean}
          meanEnergy={energyMean}
          contextMeanValence={chapter.contextProfile?.features.valence?.mean ?? null}
          contextMeanEnergy={chapter.contextProfile?.features.energy?.mean ?? null}
          focusQuadrant={aiChapter?.focusQuadrant ?? null}
          quadrantTag={aiChapter?.quadrantTag ?? null}
          locale={locale}
        />
      </EditorialBlock>
    </ChapterReveal>
  );
}
