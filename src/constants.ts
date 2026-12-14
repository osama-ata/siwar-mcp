export const API_BASE_URL = "https://siwar.ksaa.gov.sa";
export const API_BASE_PATH = "/api/v1/external";
export const DEFAULT_TIMEOUT_MS = 30_000;

export const QUERY_ENDPOINTS = [
  "search",
  "senses",
  "examples",
  "synonyms",
  "opposites",
  "pos",
  "root",
  "pattern",
  "conjugations",
] as const;

export type QueryEndpoint = (typeof QUERY_ENDPOINTS)[number];
export type EndpointScope = "public" | "private";

export function buildEndpointPath(
  scope: EndpointScope,
  endpoint: QueryEndpoint | "lexicons"
): string {
  return `${API_BASE_PATH}/${scope}/${endpoint}`;
}

/** Arabic diacritics Unicode range (tashkeel + superscript alef). */
export const ARABIC_DIACRITICS_REGEX = /[\u064B\u064C\u064D\u064E\u064F\u0650\u0651\u0652\u0670]/g;
