import { beforeEach, describe, expect, it } from 'vitest';
import { compressData, decompressData } from '../src/lib/compression';
import { readStorage, removeStorage, writeStorage } from '../src/lib/storage';
import { cn, createId } from '../src/lib/utils';

describe('utils', () => {
  it('joins truthy class names', () => {
    expect(cn('a', false, null, undefined, 'b')).toBe('a b');
  });

  it('creates prefixed identifiers', () => {
    const id = createId('req');
    expect(id.startsWith('req_')).toBe(true);
    expect(id.length).toBeGreaterThan(4);
  });
});

describe('storage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('writes, reads, and removes JSON values safely', () => {
    const key = 'tracebrief_test';
    expect(readStorage(key, { ok: false })).toEqual({ ok: false });

    expect(writeStorage(key, { ok: true, count: 2 })).toBe(true);
    expect(readStorage(key, { ok: false, count: 0 })).toEqual({ ok: true, count: 2 });

    expect(removeStorage(key)).toBe(true);
    expect(readStorage(key, null)).toBeNull();
  });

  it('returns fallback on malformed JSON', () => {
    window.localStorage.setItem('bad_json', '{not-json');
    expect(readStorage('bad_json', 'fallback')).toBe('fallback');
  });
});

describe('compression', () => {
  it('round-trips JSON payloads', () => {
    const payload = { request: 'Build a landing page', points: [1, 2, 3] };
    const encoded = compressData(payload);
    expect(typeof encoded).toBe('string');
    expect(encoded.length).toBeGreaterThan(0);
    expect(decompressData<typeof payload>(encoded)).toEqual(payload);
  });

  it('returns null for empty or invalid payloads', () => {
    expect(decompressData('')).toBeNull();
    expect(decompressData('%%%invalid%%%')).toBeNull();
  });
});
