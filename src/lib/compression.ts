import {
  compressToEncodedURIComponent,
  decompressFromEncodedURIComponent,
} from 'lz-string';

/**
 * Compresses an arbitrary JSON-serializable value into a URL-safe string.
 */
export function compressData<T>(data: T): string {
  const json = JSON.stringify(data);
  return compressToEncodedURIComponent(json);
}

/**
 * Decompresses a URL-safe LZ-string payload back into a typed value.
 * Returns null if decompression or JSON parsing fails.
 */
export function decompressData<T>(encoded: string): T | null {
  try {
    if (!encoded) {
      return null;
    }
    const json = decompressFromEncodedURIComponent(encoded);
    if (!json) {
      return null;
    }
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}
