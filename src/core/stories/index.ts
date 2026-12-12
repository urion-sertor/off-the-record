import type { LibraryAnalysis } from '../stats';
import { OFF_THE_RECORD_STORY } from './offTheRecordStory';
import { buildStorySummaryPayload } from './summaryPayload';
import type { Locale, SummaryPayload, SummaryPayloadOptions } from './types';

export { buildDeterministicInsights } from './insights';
export { OFF_THE_RECORD_STORY, resolveStoryAnalysis } from './offTheRecordStory';
export { getStoryDefinition, listStoryDefinitions, STORY_REGISTRY } from './registry';
export { assertSummaryPayloadPrivacy, buildStorySummaryPayload } from './summaryPayload';

export function buildSummaryPayload(
  analysis: LibraryAnalysis,
  locale: Locale,
  options?: SummaryPayloadOptions,
  story = OFF_THE_RECORD_STORY,
): SummaryPayload {
  return buildStorySummaryPayload(story, analysis, locale, options);
}

export type {
  ArchiveChapterData,
  BaseVerdictSynthesis,
  ContrastChapterData,
  EvolutionChapterData,
  Locale,
  RedactedExtremeTrack,
  ResolvedStoryChapter,
  ShareCardsChapterData,
  SonicDnaChapterData,
  StoryChapterId,
  StoryChapterSpec,
  StoryDefinition,
  StoryEditorialTone,
  StoryExecution,
  StoryInsight,
  StoryInsightKind,
  StorySourceTarget,
  SummaryPayload,
  SummaryPayloadOptions,
  VerdictChapterData,
} from './types';
