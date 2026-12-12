import { OFF_THE_RECORD_STORY } from './offTheRecordStory';
import type { StoryDefinition } from './types';

export const STORY_REGISTRY: ReadonlyMap<string, StoryDefinition> = new Map([
  [OFF_THE_RECORD_STORY.id, OFF_THE_RECORD_STORY],
]);

export function getStoryDefinition(id: string): StoryDefinition {
  const story = STORY_REGISTRY.get(id);
  if (!story) {
    throw new Error(`Unknown story definition: "${id}".`);
  }
  return story;
}

export function listStoryDefinitions(): StoryDefinition[] {
  return Array.from(STORY_REGISTRY.values());
}
