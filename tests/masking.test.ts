import { describe, expect, it } from 'vitest';
import { maskContacts } from '../src/lib/masking';
import { MAX_REQUEST_LENGTH, validateRequestInput } from '../src/features/request/validation';

describe('maskContacts', () => {
  it('masks email addresses while preserving exact length and positions', () => {
    const original = 'Contact me at kavi@example.com for details.';
    const result = maskContacts(original);

    expect(result.emailCount).toBe(1);
    expect(result.phoneCount).toBe(0);
    expect(result.maskedCount).toBe(1);
    expect(result.masked).toBe('Contact me at **************** for details.');
    expect(result.masked.length).toBe(original.length);
    expect(original).toBe('Contact me at kavi@example.com for details.');
  });

  it('masks common Indian phone number formats', () => {
    const samples = [
      'Call 9876543210 asap.',
      'Reach me at +91 98765 43210 today.',
      'Phone: +91-98765-43210 or 09876543210.',
      'WhatsApp 91 9123456789.',
    ];

    for (const original of samples) {
      const result = maskContacts(original);
      expect(result.phoneCount).toBeGreaterThanOrEqual(1);
      expect(result.masked.length).toBe(original.length);
      expect(result.masked).not.toMatch(/\d{5,}/);
    }
  });

  it('masks multiple emails and phone numbers in a single request', () => {
    const original =
      'Email owner@bakery.in or backup+sales@bakery.co.in, or call 9876543210 / +91 98111 22233.';
    const result = maskContacts(original);

    expect(result.emailCount).toBe(2);
    expect(result.phoneCount).toBe(2);
    expect(result.maskedCount).toBe(4);
    expect(result.masked.length).toBe(original.length);
    expect(result.masked).not.toContain('owner@bakery.in');
    expect(result.masked).not.toContain('backup+sales@bakery.co.in');
    expect(result.masked).not.toContain('9876543210');
    expect(result.masked).not.toContain('98111 22233');
  });

  it('does not alter text without contacts or short numbers like years', () => {
    const original = 'Launch by 2026 with 3 pages.';
    const result = maskContacts(original);

    expect(result.maskedCount).toBe(0);
    expect(result.masked).toBe(original);
  });

  it('masks international phone numbers and adjacent comma-separated contacts while preserving length', () => {
    const original =
      'Reach +44 7911 123456 or +1 (555) 234-5678, or kavi@example.com,9876543210.';
    const result = maskContacts(original);

    expect(result.emailCount).toBe(1);
    expect(result.phoneCount).toBe(3);
    expect(result.masked.length).toBe(original.length);
    expect(result.masked).not.toContain('7911');
    expect(result.masked).not.toContain('555');
    expect(result.masked).not.toContain('kavi@example.com');
    expect(result.masked).not.toContain('9876543210');
  });
});

describe('validateRequestInput', () => {
  it('rejects empty and whitespace-only input', () => {
    expect(validateRequestInput('')).toEqual({
      valid: false,
      error: 'Please paste a client request before analysing.',
    });
    expect(validateRequestInput('   \n\t  ')).toEqual({
      valid: false,
      error: 'Please paste a client request before analysing.',
    });
  });

  it('accepts exactly 5,000 characters', () => {
    const exact = 'a'.repeat(MAX_REQUEST_LENGTH);
    expect(validateRequestInput(exact)).toEqual({ valid: true, error: null });
  });

  it('rejects more than 5,000 characters', () => {
    const tooLong = 'a'.repeat(MAX_REQUEST_LENGTH + 1);
    const result = validateRequestInput(tooLong);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('5,000');
  });
});
