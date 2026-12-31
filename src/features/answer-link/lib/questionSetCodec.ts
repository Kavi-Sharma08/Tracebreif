import { z } from 'zod';
import { compressData, decompressData } from '../../../lib/compression';
import {
  MAX_ENCODED_LINK_PAYLOAD,
  QUESTION_SET_SCHEMA_VERSION,
  type QuestionSetPayload,
} from '../types';

const ShareableQuestionSchema = z.object({
  id: z.string().min(1).max(80),
  text: z.string().trim().min(1).max(500),
  options: z.array(z.string().trim().min(1).max(200)).max(20),
  category: z.string().trim().max(80).optional(),
});

export const QuestionSetPayloadSchema = z.object({
  v: z.literal(QUESTION_SET_SCHEMA_VERSION),
  setId: z.string().trim().min(4).max(80),
  projectTitle: z.string().trim().min(1).max(160),
  intro: z.string().trim().max(400).optional(),
  questions: z.array(ShareableQuestionSchema).min(1).max(20),
});

export type EncodeQuestionSetResult =
  | { ok: true; encoded: string }
  | { ok: false; error: string };

export type DecodeQuestionSetResult =
  | { ok: true; payload: QuestionSetPayload }
  | { ok: false; error: string };

export function encodeQuestionSet(
  payload: QuestionSetPayload,
): EncodeQuestionSetResult {
  const parsed = QuestionSetPayloadSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      error: 'Question set contains invalid or missing fields.',
    };
  }

  const encoded = compressData(parsed.data);
  if (encoded.length > MAX_ENCODED_LINK_PAYLOAD) {
    return {
      ok: false,
      error: `Shareable link exceeds the ${MAX_ENCODED_LINK_PAYLOAD.toLocaleString()}-character limit. Try sharing fewer questions.`,
    };
  }

  return { ok: true, encoded };
}

export function buildShareUrl(origin: string, encoded: string): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  return `${cleanOrigin}/answer#q=${encoded}`;
}

export function decodeQuestionSetFromHash(
  hashOrEncoded: string,
): DecodeQuestionSetResult {
  const trimmed = hashOrEncoded.trim();
  if (!trimmed) {
    return {
      ok: false,
      error:
        'This answer link is missing its question data. Please ask for a new link.',
    };
  }

  let encoded = trimmed;
  if (encoded.startsWith('#')) {
    encoded = encoded.slice(1);
  }
  if (encoded.startsWith('q=')) {
    encoded = encoded.slice(2);
  } else if (encoded.includes('&q=')) {
    const params = new URLSearchParams(encoded);
    encoded = params.get('q') ?? '';
  }

  if (!encoded) {
    return {
      ok: false,
      error:
        'This answer link is incomplete or invalid. Please ask for a new link.',
    };
  }

  if (encoded.length > MAX_ENCODED_LINK_PAYLOAD) {
    return {
      ok: false,
      error: 'This answer link exceeds the maximum supported size.',
    };
  }

  const decompressed = decompressData<unknown>(encoded);
  if (!decompressed || typeof decompressed !== 'object') {
    return {
      ok: false,
      error:
        'This answer link could not be decoded. It may be corrupted or truncated.',
    };
  }

  const rawVersion = (decompressed as { v?: unknown }).v;
  if (rawVersion !== QUESTION_SET_SCHEMA_VERSION) {
    return {
      ok: false,
      error: 'This answer link uses an unsupported format version.',
    };
  }

  const parsed = QuestionSetPayloadSchema.safeParse(decompressed);
  if (!parsed.success) {
    return {
      ok: false,
      error: 'This answer link contains invalid question data.',
    };
  }

  return { ok: true, payload: parsed.data };
}
