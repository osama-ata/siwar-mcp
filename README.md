# siwar-mcp

TypeScript Model Context Protocol (MCP) server for the [Siwar Arabic Lexicon API](https://siwar.ksaa.gov.sa) (`stdio` transport).

## Tools

- `siwar_get_lexicons` — List all public Arabic lexicons and their IDs
- `siwar_search` — Search lexical entries (definitions, roots, patterns, POS, translations, examples)
- `siwar_get_senses` — Get word senses/meanings
- `siwar_get_examples` — Get usage examples
- `siwar_get_synonyms` — Get synonyms
- `siwar_get_opposites` — Get antonyms/opposites
- `siwar_get_pos` — Get part-of-speech information
- `siwar_get_root` — Get Arabic roots
- `siwar_get_pattern` — Get morphological patterns (أوزان)
- `siwar_get_conjugations` — Get word conjugations
- `siwar_strip_diacritics` — Strip Arabic diacritics (tashkeel) from text (local utility, no API key required)

All query tools accept `scope: "public" | "private"` (default `"public"`) and optional `lexiconIds`.

## Setup & Build

```bash
cd siwar-mcp
npm install
npm run build
```

## MCP Client Configuration

Add this to your MCP client configuration (e.g., Claude Desktop, Cursor, Antigravity):

```json
{
  "mcpServers": {
    "siwar": {
      "command": "node",
      "args": ["/Users/osamata/coding/siwar-mcp/dist/index.js"],
      "env": {
        "SIWAR_API_KEY": "your-siwar-api-key"
      }
    }
  }
}
```

Optional environment variables:
- `SIWAR_BASE_URL` — Override API base URL (default: `https://siwar.ksaa.gov.sa`)
- `SIWAR_TIMEOUT_MS` — Request timeout in milliseconds (default: `30000`)
