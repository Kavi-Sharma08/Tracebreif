/**
 * Trims, removes empty strings, and case-insensitively deduplicates answer options
 * while preserving the original order and casing of the first occurrence.
 */
export function deduplicateOptions(rawOptions: ReadonlyArray<string>): string[] {
  const seen = new Set<string>();
  const cleaned: string[] = [];
  for (const raw of rawOptions) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    cleaned.push(trimmed);
  }
  return cleaned;
}
