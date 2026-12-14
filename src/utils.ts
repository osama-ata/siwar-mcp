import { ARABIC_DIACRITICS_REGEX } from "./constants.js";

/** Remove Arabic diacritical marks (tashkeel) from text. */
export function stripDiacritics(text: string): string {
  return text.replace(ARABIC_DIACRITICS_REGEX, "");
}

/** Format an optional list of lexicon IDs as a comma-separated query parameter. */
export function formatLexiconIds(lexiconIds?: string[]): string | undefined {
  if (!lexiconIds || lexiconIds.length === 0) {
    return undefined;
  }
  const cleaned = lexiconIds.map((id) => id.trim()).filter(Boolean);
  return cleaned.length > 0 ? cleaned.join(",") : undefined;
}
