import { z } from 'zod';

export const ANALYZE_MAX_LENGTH = 5000;

export const RequirementTypeSchema = z.enum([
  'deliverable',
  'feature',
  'constraint',
  'date',
  'responsibility',
]);

export const ExtractedCandidateSchema = z.object({
  type: RequirementTypeSchema,
  decision: z.string().trim().min(1, 'Decision must not be empty.'),
  quote: z.string().trim().min(1, 'Supporting quote must not be empty.'),
});

export const GeminiExtractionSchema = z.object({
  projectType: z
    .string()
    .trim()
    .min(1)
    .catch('General Project'),
  candidates: z.array(ExtractedCandidateSchema),
});

export const AnalyzeRequestSchema = z.object({
  request: z
    .string()
    .max(
      ANALYZE_MAX_LENGTH,
      `Request must be ${ANALYZE_MAX_LENGTH} characters or fewer.`,
    )
    .refine((value) => value.trim().length > 0, {
      message: 'Request must not be empty.',
    }),
});

export const AnalyzeSuccessResponseSchema = z.object({
  ok: z.literal(true),
  projectType: z.string().min(1),
  candidates: z.array(ExtractedCandidateSchema),
});

export const AnalyzeErrorResponseSchema = z.object({
  ok: z.literal(false),
  error: z.string().min(1),
});

export const AnalyzeResponseSchema = z.discriminatedUnion('ok', [
  AnalyzeSuccessResponseSchema,
  AnalyzeErrorResponseSchema,
]);

export type ExtractedCandidate = z.infer<typeof ExtractedCandidateSchema>;
export type GeminiExtraction = z.infer<typeof GeminiExtractionSchema>;
export type AnalyzeRequest = z.infer<typeof AnalyzeRequestSchema>;
export type AnalyzeResponse = z.infer<typeof AnalyzeResponseSchema>;
