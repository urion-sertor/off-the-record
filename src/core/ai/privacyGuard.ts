import { assertSummaryPayloadPrivacy, type SummaryPayload } from '../stories';
import type { PayloadPrivacyInspection } from './types';

const SPOTIFY_URI_PATTERN = /spotify:(track|album|artist|user):/i;
const FORBIDDEN_JSON_KEY_PATTERN =
  /"(track_?uri|isrc|added_?by|raw_?rows|raw_?tracks|added_?at)"\s*:/i;
const RAW_CSV_HEADER_PATTERN = /Track URI\s*,\s*(?:ISRC\s*,\s*)?Track Name/i;

export function utf8ByteLength(text: string): number {
  let bytes = 0;
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    if (code <= 0x7f) {
      bytes += 1;
    } else if (code <= 0x7ff) {
      bytes += 2;
    } else if (code >= 0xd800 && code <= 0xdbff) {
      bytes += 4;
      i += 1;
    } else {
      bytes += 3;
    }
  }
  return bytes;
}

export function assertOutboundAiPrivacy(
  payload: SummaryPayload,
  outboundText?: string,
): void {
  assertSummaryPayloadPrivacy(payload);

  const textToCheck = outboundText ?? JSON.stringify(payload);

  if (SPOTIFY_URI_PATTERN.test(textToCheck)) {
    throw new Error('Outbound AI privacy violation: Spotify URI detected in request body.');
  }

  const forbiddenKeyMatch = textToCheck.match(FORBIDDEN_JSON_KEY_PATTERN);
  if (forbiddenKeyMatch) {
    throw new Error(
      `Outbound AI privacy violation: forbidden JSON key "${forbiddenKeyMatch[1]}" detected.`,
    );
  }

  if (RAW_CSV_HEADER_PATTERN.test(textToCheck)) {
    throw new Error('Outbound AI privacy violation: raw Exportify CSV header detected.');
  }
}

export function inspectSummaryPayloadPrivacy(
  payload: SummaryPayload,
): PayloadPrivacyInspection {
  const payloadJson = JSON.stringify(payload, null, 2);
  assertOutboundAiPrivacy(payload, payloadJson);

  const extremeTracksCount =
    payload.contrast.undergroundTracks.length +
    payload.contrast.mainstreamTracks.length +
    payload.contrast.slowestTracks.length +
    payload.contrast.fastestTracks.length;

  return {
    payloadJson,
    payloadBytes: utf8ByteLength(payloadJson),
    datasetsCount: payload.datasetsLoaded.length,
    extremeTracksCount,
    zeroTrackUris: !SPOTIFY_URI_PATTERN.test(payloadJson),
    zeroIsrcs: !/"isrc"\s*:/i.test(payloadJson),
    zeroAddedBy: !/"added_?by"\s*:/i.test(payloadJson),
    zeroRawRows: !RAW_CSV_HEADER_PATTERN.test(payloadJson) && !/"raw_?(rows|tracks)"\s*:/i.test(payloadJson),
  };
}
