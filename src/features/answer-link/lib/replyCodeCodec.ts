import { z } from 'zod';
import { compressData, decompressData } from '../../../lib/compression';
import {
  MAX_REPLY_CODE_LENGTH,
  REPLY_CODE_SCHEMA_VERSION,
  type QuestionSetPayload,
  type ReplyCodePayload,
} from '../types';

const REPLY_CODE_PREFIX = 'TB1:';

const ClientAnswerEntrySchema = z.object({
  kind: z.enum(['option', 'custom', 'not_sure', 'empty']),
  value: z.string().max(1000),
});

export const ReplyCodePayloadSchema = z.object({
  v: z.literal(REPLY_CODE_SCHEMA_VERSION),
  setId: z.string().trim().min(4).max(80),
  answers: z.record(z.string().min(1).max(80), ClientAnswerEntrySchema),
});

export type EncodeReplyCodeResult =
  | { ok: true; code: string }
  | { ok: false; error: string };

export type DecodeReplyCodeResult =
  | { ok: true; payload: ReplyCodePayload }
  | { ok: false; error: string };

export function encodeReplyCode(
  payload: ReplyCodePayload,
): EncodeReplyCodeResult {
  const parsed = ReplyCodePayloadSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      error: 'Unable to encode reply: invalid answer format.',
    };
  }

  const compressed = compressData(parsed.data);
  const code = `${REPLY_CODE_PREFIX}${compressed}`;
  if (code.length > MAX_REPLY_CODE_LENGTH) {
    return {
      ok: false,
      error:
        'Reply code exceeds the maximum length. Please shorten your custom answers.',
    };
  }

  return { ok: true, code };
}

export function decodeReplyCode(
  rawCode: string,
  expectedQuestionSet: Pick<QuestionSetPayload, 'setId' | 'questions'>,
): DecodeReplyCodeResult {
  const trimmed = rawCode.trim();
  if (!trimmed) {
    return {
      ok: false,
      error: 'Please paste a reply code before importing.',
    };
  }

  if (trimmed.length > MAX_REPLY_CODE_LENGTH) {
    return {
      ok: false,
      error: 'Reply code exceeds the maximum allowed length.',
    };
  }

  const compressed = trimmed.startsWith(REPLY_CODE_PREFIX)
    ? trimmed.slice(REPLY_CODE_PREFIX.length).trim()
    : trimmed;

  if (!compressed) {
    return {
      ok: false,
      error: 'Reply code is empty or incomplete.',
    };
  }

  const decompressed = decompressData<unknown>(compressed);
  if (!decompressed || typeof decompressed !== 'object') {
    return {
      ok: false,
      error: 'Reply code could not be decoded. Check that the full code was pasted.',
    };
  }

  const rawVersion = (decompressed as { v?: unknown }).v;
  if (rawVersion !== REPLY_CODE_SCHEMA_VERSION) {
    return {
      ok: false,
      error: 'Reply code uses an unsupported schema version.',
    };
  }

  const parsed = ReplyCodePayloadSchema.safeParse(decompressed);
  if (!parsed.success) {
    return {
      ok: false,
      error: 'Reply code is missing required fields or has an invalid format.',
    };
  }

  if (parsed.data.setId !== expectedQuestionSet.setId) {
    return {
      ok: false,
      error: `Reply code belongs to a different question set (${parsed.data.setId}), not ${expectedQuestionSet.setId}.`,
    };
  }

  const questionsById = new Map(
    expectedQuestionSet.questions.map((q) => [q.id, q]),
  );

  for (const [questionId, entry] of Object.entries(parsed.data.answers)) {
    const question = questionsById.get(questionId);
    if (!question) {
      return {
        ok: false,
        error: `Reply code references an unknown question ID (${questionId}).`,
      };
    }

    if (entry.kind === 'option' && !question.options.includes(entry.value)) {
      return {
        ok: false,
        error: `Reply code contains an invalid option for "${question.text}".`,
      };
    }
  }

  return { ok: true, payload: parsed.data };
}
