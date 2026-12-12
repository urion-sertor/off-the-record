import type { Locale } from '../stories';
import { AiStoryNarrativeInputSchema } from './schema';
import type { ParseNarrativeResult } from './types';

function stripBomAndFences(rawText: string): string {
  const clean = rawText.replace(/^\uFEFF/, '').trim();
  const fencedMatch = clean.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fencedMatch && fencedMatch[1]) {
    return fencedMatch[1].trim();
  }
  return clean;
}

export function extractJsonObjectText(rawText: string): string | null {
  const candidate = stripBomAndFences(rawText);
  if (!candidate) return null;

  const start = candidate.indexOf('{');
  if (start === -1) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < candidate.length; i += 1) {
    const ch = candidate[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
    } else if (ch === '{') {
      depth += 1;
    } else if (ch === '}') {
      depth -= 1;
      if (depth === 0) {
        return candidate.slice(start, i + 1);
      }
    }
  }

  return null;
}

export function parseAiNarrativeResponse(
  rawText: string,
  expectedLocale: Locale,
): ParseNarrativeResult {
  const jsonText = extractJsonObjectText(rawText);
  if (!jsonText) {
    return {
      ok: false,
      code: 'MALFORMED_JSON',
      detail: 'No valid JSON object was found in the model response.',
    };
  }

  let parsedUnknown: unknown;
  try {
    parsedUnknown = JSON.parse(jsonText);
  } catch (error) {
    return {
      ok: false,
      code: 'MALFORMED_JSON',
      detail: error instanceof Error ? error.message : 'JSON.parse failed.',
    };
  }

  const validation = AiStoryNarrativeInputSchema.safeParse(parsedUnknown);
  if (!validation.success) {
    const summary = validation.error.issues
      .slice(0, 4)
      .map((issue) => `${issue.path.join('.') || 'root'}: ${issue.message}`)
      .join('; ');
    return {
      ok: false,
      code: 'SCHEMA_VALIDATION_FAILED',
      detail: summary || 'Schema validation failed.',
    };
  }

  if (validation.data.locale && validation.data.locale !== expectedLocale) {
    return {
      ok: false,
      code: 'SCHEMA_VALIDATION_FAILED',
      detail: `Expected locale "${expectedLocale}", received "${validation.data.locale}".`,
    };
  }

  return {
    ok: true,
    narrative: {
      schemaVersion: '1.0',
      locale: expectedLocale,
      visualDirection: validation.data.visualDirection,
      chapters: validation.data.chapters,
      verdict: validation.data.verdict,
      explorer: validation.data.explorer,
    },
  };
}
