#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { SiwarClient } from "./client.js";
import { QueryEndpoint } from "./constants.js";
import { stripDiacritics } from "./utils.js";

function createClientFromEnv(): SiwarClient {
  const apiKey = process.env.SIWAR_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    throw new Error(
      "Missing SIWAR_API_KEY environment variable. Set SIWAR_API_KEY in your MCP server config."
    );
  }

  const baseUrl = process.env.SIWAR_BASE_URL;
  const timeoutRaw = process.env.SIWAR_TIMEOUT_MS;
  const parsedTimeout = timeoutRaw ? Number(timeoutRaw) : undefined;
  const timeoutMs =
    parsedTimeout !== undefined && Number.isFinite(parsedTimeout) && parsedTimeout > 0
      ? parsedTimeout
      : undefined;

  return new SiwarClient({ apiKey, baseUrl, timeoutMs });
}

function formatJsonResult(data: unknown) {
  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

function formatErrorResult(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  return {
    content: [
      {
        type: "text" as const,
        text: `Error: ${message}`,
      },
    ],
    isError: true,
  };
}

interface QueryToolSpec {
  name: string;
  title: string;
  description: string;
  endpoint: QueryEndpoint;
}

const QUERY_TOOLS: QueryToolSpec[] = [
  {
    name: "siwar_search",
    title: "Search Siwar Lexicons",
    description:
      "Search Arabic lexical entries in Siwar by word/lemma, returning definitions, roots, patterns, POS, translations, and examples.",
    endpoint: "search",
  },
  {
    name: "siwar_get_senses",
    title: "Get Word Senses",
    description: "Get meanings and senses for an Arabic word or lemma from Siwar.",
    endpoint: "senses",
  },
  {
    name: "siwar_get_examples",
    title: "Get Usage Examples",
    description:
      "Get usage examples (quotes, idioms, proverbs, Quranic/Hadith citations) for an Arabic word from Siwar.",
    endpoint: "examples",
  },
  {
    name: "siwar_get_synonyms",
    title: "Get Synonyms",
    description: "Get Arabic synonyms for a word or lemma from Siwar.",
    endpoint: "synonyms",
  },
  {
    name: "siwar_get_opposites",
    title: "Get Opposites (Antonyms)",
    description: "Get Arabic antonyms/opposites for a word or lemma from Siwar.",
    endpoint: "opposites",
  },
  {
    name: "siwar_get_pos",
    title: "Get Part of Speech",
    description: "Get part-of-speech (POS) tags and details for an Arabic word from Siwar.",
    endpoint: "pos",
  },
  {
    name: "siwar_get_root",
    title: "Get Arabic Root",
    description: "Get the triliteral/quadriliteral Arabic root for a word from Siwar.",
    endpoint: "root",
  },
  {
    name: "siwar_get_pattern",
    title: "Get Morphological Pattern",
    description: "Get the morphological pattern (وزن / awzan) for an Arabic word from Siwar.",
    endpoint: "pattern",
  },
  {
    name: "siwar_get_conjugations",
    title: "Get Word Conjugations",
    description: "Get morphological conjugations for an Arabic word from Siwar.",
    endpoint: "conjugations",
  },
];

const queryInputSchema = {
  query: z.string().min(1, "Query must not be empty").describe("Arabic word or lemma to look up"),
  lexiconIds: z
    .array(z.string().min(1))
    .optional()
    .describe("Optional list of lexicon IDs to filter results"),
  scope: z
    .enum(["public", "private"])
    .default("public")
    .describe("API scope: 'public' (default) or 'private' (requires private lexicon access)"),
};

const server = new McpServer({
  name: "siwar-mcp",
  version: "0.1.0",
});

server.registerTool(
  "siwar_get_lexicons",
  {
    title: "List Public Lexicons",
    description: "List all public Arabic lexicons available in the Siwar API, including their IDs and metadata.",
    annotations: { readOnlyHint: true },
  },
  async () => {
    try {
      const client = createClientFromEnv();
      const data = await client.getPublicLexicons();
      return formatJsonResult(data);
    } catch (error) {
      return formatErrorResult(error);
    }
  }
);

for (const tool of QUERY_TOOLS) {
  server.registerTool(
    tool.name,
    {
      title: tool.title,
      description: tool.description,
      inputSchema: queryInputSchema,
      annotations: { readOnlyHint: true },
    },
    async ({ query, lexiconIds, scope }) => {
      try {
        const client = createClientFromEnv();
        const data = await client.queryEndpoint(scope, tool.endpoint, query, lexiconIds);
        return formatJsonResult(data);
      } catch (error) {
        return formatErrorResult(error);
      }
    }
  );
}

server.registerTool(
  "siwar_strip_diacritics",
  {
    title: "Strip Arabic Diacritics",
    description: "Remove Arabic diacritical marks (tashkeel) from a given Arabic text.",
    inputSchema: {
      text: z.string().describe("Arabic text containing diacritics"),
    },
    annotations: { readOnlyHint: true },
  },
  async ({ text }) => {
    return {
      content: [
        {
          type: "text" as const,
          text: stripDiacritics(text),
        },
      ],
    };
  }
);

async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error("Fatal error in siwar-mcp:", error);
  process.exit(1);
});
