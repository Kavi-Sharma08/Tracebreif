import { maskContacts } from '../../lib/masking';
import {
  AnalyzeResponseSchema,
  type ExtractedCandidate,
} from '../../lib/schemas/analyze';

export interface AnalyzeClientResult {
  ok: true;
  projectType: string;
  candidates: ExtractedCandidate[];
  maskedCount: number;
}

export interface AnalyzeClientError {
  ok: false;
  error: string;
}

/**
 * Masks email addresses and phone numbers in the browser before posting
 * the request to the serverless extraction endpoint.
 */
export async function analyzeClientRequest(
  originalRequest: string,
  signal?: AbortSignal,
): Promise<AnalyzeClientResult | AnalyzeClientError> {
  const { masked, maskedCount } = maskContacts(originalRequest);

  let response: Response;
  try {
    response = await fetch('/api/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ request: masked }),
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return { ok: false, error: 'Request was cancelled.' };
    }
    return {
      ok: false,
      error: 'Network error while reaching the analysis service. Please try again.',
    };
  }

  let rawJson: unknown;
  try {
    rawJson = await response.json();
  } catch {
    return {
      ok: false,
      error: 'Received an invalid response from the server. Please try again.',
    };
  }

  const parsed = AnalyzeResponseSchema.safeParse(rawJson);
  if (!parsed.success) {
    return {
      ok: false,
      error: 'Server returned an unexpected response shape. Please try again.',
    };
  }

  if (!parsed.data.ok) {
    return {
      ok: false,
      error: parsed.data.error,
    };
  }

  return {
    ok: true,
    projectType: parsed.data.projectType,
    candidates: parsed.data.candidates,
    maskedCount,
  };
}
