export interface MaskingResult {
  masked: string;
  maskedCount: number;
  emailCount: number;
  phoneCount: number;
}

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

/**
 * Matches common phone number formats including:
 * - Indian mobile numbers (+91, 91, 0 prefix, 10-digit starting 6-9, spaced/dashed)
 * - International numbers (+country code with 8-14 digits and optional parens/spaces/dashes)
 * - Standard 10-digit dashed/spaced/parenthesized numbers
 */
const PHONE_REGEX =
  /(?<!\w)(?:(?:\+91[\s.-]?|91[\s.-]?|0)?[6-9]\d{4}[\s.-]?\d{5}|\+\d{1,3}[\s.-]?(?:\(\d{1,4}\)[\s.-]?)?(?:\d[\s.-]?){7,12}\d|(?:\(\d{2,4}\)[\s.-]?|\d{2,4}[\s.-])\d{3,4}[\s.-]\d{4})(?!\w)/g;

function maskToken(value: string): string {
  return '*'.repeat(value.length);
}

/**
 * Masks email addresses and phone numbers in-place with same-length asterisks,
 * preserving total string length and character indices.
 * Note: Masking is a privacy safeguard for common contact patterns, not a
 * guarantee that all personal information is removed.
 */
export function maskContacts(input: string): MaskingResult {
  let emailCount = 0;
  let phoneCount = 0;

  const afterEmail = input.replace(EMAIL_REGEX, (match) => {
    emailCount += 1;
    return maskToken(match);
  });

  const masked = afterEmail.replace(PHONE_REGEX, (match) => {
    phoneCount += 1;
    return maskToken(match);
  });

  return {
    masked,
    maskedCount: emailCount + phoneCount,
    emailCount,
    phoneCount,
  };
}
