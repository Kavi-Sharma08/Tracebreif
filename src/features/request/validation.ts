export const MAX_REQUEST_LENGTH = 5000;

export interface InputValidationResult {
  valid: boolean;
  error: string | null;
}

/**
 * Validates the raw client request before masking and submission.
 */
export function validateRequestInput(input: string): InputValidationResult {
  if (input.trim().length === 0) {
    return {
      valid: false,
      error: 'Please paste a client request before analysing.',
    };
  }

  if (input.length > MAX_REQUEST_LENGTH) {
    return {
      valid: false,
      error: `Request exceeds the ${MAX_REQUEST_LENGTH.toLocaleString()}-character limit (${input.length.toLocaleString()} characters).`,
    };
  }

  return { valid: true, error: null };
}
