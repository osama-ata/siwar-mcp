import {
  API_BASE_URL,
  DEFAULT_TIMEOUT_MS,
  EndpointScope,
  QueryEndpoint,
  buildEndpointPath,
} from "./constants.js";
import { formatLexiconIds } from "./utils.js";

export class SiwarAPIError extends Error {
  readonly statusCode?: number;

  constructor(message: string, statusCode?: number) {
    super(message);
    this.name = "SiwarAPIError";
    this.statusCode = statusCode;
  }
}

export class SiwarAuthError extends SiwarAPIError {
  constructor(message = "Authentication failed. Please check your SIWAR_API_KEY.") {
    super(message, 401);
    this.name = "SiwarAuthError";
  }
}

export interface SiwarClientOptions {
  apiKey: string;
  baseUrl?: string;
  timeoutMs?: number;
}

/** HTTP client for the Siwar Arabic Lexicon API. */
export class SiwarClient {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly timeoutMs: number;

  constructor(options: SiwarClientOptions) {
    if (!options.apiKey || !options.apiKey.trim()) {
      throw new SiwarAuthError("SIWAR_API_KEY is required.");
    }
    this.apiKey = options.apiKey.trim();
    this.baseUrl = (options.baseUrl ?? API_BASE_URL).replace(/\/+$/, "");
    this.timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  }

  private async request<T = unknown>(
    path: string,
    params?: Record<string, string | undefined>
  ): Promise<T> {
    const url = new URL(`${this.baseUrl}${path}`);
    if (params) {
      for (const [key, value] of Object.entries(params)) {
        if (value !== undefined) {
          url.searchParams.set(key, value);
        }
      }
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await fetch(url, {
        method: "GET",
        headers: {
          apikey: this.apiKey,
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        signal: controller.signal,
      });

      if (response.status === 401) {
        throw new SiwarAuthError();
      }

      if (!response.ok) {
        const body = await response.text().catch(() => "");
        throw new SiwarAPIError(
          `HTTP ${response.status}: ${body || response.statusText}`,
          response.status
        );
      }

      return (await response.json()) as T;
    } catch (error) {
      if (error instanceof SiwarAPIError) {
        throw error;
      }
      if (error instanceof Error && error.name === "AbortError") {
        throw new SiwarAPIError(`Request timed out after ${this.timeoutMs}ms`);
      }
      const message = error instanceof Error ? error.message : String(error);
      throw new SiwarAPIError(`Request failed: ${message}`);
    } finally {
      clearTimeout(timeoutId);
    }
  }

  /** List all public lexicons available in Siwar. */
  async getPublicLexicons(): Promise<unknown> {
    return this.request(buildEndpointPath("public", "lexicons"));
  }

  /** Query any public or private Siwar lexical endpoint. */
  async queryEndpoint(
    scope: EndpointScope,
    endpoint: QueryEndpoint,
    query: string,
    lexiconIds?: string[]
  ): Promise<unknown> {
    return this.request(buildEndpointPath(scope, endpoint), {
      query,
      lexiconIds: formatLexiconIds(lexiconIds),
    });
  }
}
