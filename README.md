# Siwar MCP Server (`siwar-mcp`)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org/)
[![MCP](https://img.shields.io/badge/MCP-stdio-green.svg)](https://modelcontextprotocol.io/)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18-brightgreen.svg)](https://nodejs.org/)

An unofficial **Model Context Protocol (MCP)** server in TypeScript for the [Siwar Arabic Lexicon API](https://siwar.ksaa.gov.sa) by the King Salman Global Academy for Arabic Language (KSAA).

Give AI assistants (Claude Desktop, Cursor, VS Code, Antigravity, etc.) direct access to Arabic lexical entries, word senses, roots, morphological patterns (أوزان), conjugations, synonyms, antonyms, and usage examples.

## Features

- **Full Siwar API coverage** — supports both `public` and `private` lexicon scopes
- **11 MCP tools** with Zod-validated schemas and `readOnlyHint` annotations
- **Zero-dependency HTTP** — uses Node's built-in `fetch` with configurable timeouts
- **Local Arabic utility** — strip diacritics (تشكيل) offline without an API key

## Available Tools

| Tool | Description | Parameters |
| --- | --- | --- |
| `siwar_get_lexicons` | List all public Arabic lexicons and their IDs | — |
| `siwar_search` | Search lexical entries (definitions, roots, patterns, POS, translations, examples) | `query`, `lexiconIds?`, `scope?` |
| `siwar_get_senses` | Get word meanings and senses | `query`, `lexiconIds?`, `scope?` |
| `siwar_get_examples` | Get usage examples (quotes, idioms, proverbs, Quranic/Hadith citations) | `query`, `lexiconIds?`, `scope?` |
| `siwar_get_synonyms` | Get Arabic synonyms | `query`, `lexiconIds?`, `scope?` |
| `siwar_get_opposites` | Get Arabic antonyms/opposites | `query`, `lexiconIds?`, `scope?` |
| `siwar_get_pos` | Get part-of-speech (POS) tags and details | `query`, `lexiconIds?`, `scope?` |
| `siwar_get_root` | Get triliteral/quadriliteral Arabic root | `query`, `lexiconIds?`, `scope?` |
| `siwar_get_pattern` | Get morphological pattern (وزن / awzan) | `query`, `lexiconIds?`, `scope?` |
| `siwar_get_conjugations` | Get morphological conjugations | `query`, `lexiconIds?`, `scope?` |
| `siwar_strip_diacritics` | Remove Arabic diacritical marks (tashkeel) from text | `text` |

- `scope`: `"public"` (default) or `"private"` (for private lexicons accessible to your API key).
- `lexiconIds`: optional array of lexicon IDs to filter results.

## Installation & Build

1. Obtain an API key from [Siwar Developers](https://siwar.ksaa.gov.sa/developers).
2. Clone and build:

```bash
git clone https://github.com/osama-ata/siwar-mcp.git
cd siwar-mcp
npm install
npm run build
```

## MCP Client Configuration

Add `siwar` to your MCP client config (Claude Desktop, Cursor, VS Code, Antigravity, etc.):

```json
{
  "mcpServers": {
    "siwar": {
      "command": "node",
      "args": ["/path/to/siwar-mcp/dist/index.js"],
      "env": {
        "SIWAR_API_KEY": "your-siwar-api-key"
      }
    }
  }
}
```

### Environment Variables

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `SIWAR_API_KEY` | Yes (for API tools) | — | Your Siwar API key |
| `SIWAR_BASE_URL` | No | `https://siwar.ksaa.gov.sa` | Override API base URL |
| `SIWAR_TIMEOUT_MS` | No | `30000` | HTTP request timeout in milliseconds |

## Development

```bash
npm run typecheck   # Run TypeScript compiler checks (tsc --noEmit)
npm run build       # Compile TypeScript to dist/
npm start           # Start the stdio MCP server
```

## Related Projects

- [siwar-api](https://github.com/osama-ata/siwar-api) — Python wrapper for the Siwar Arabic Lexicon API

## Acknowledgments

- [Siwar Arabic Lexicon](https://siwar.ksaa.gov.sa) & [API Documentation](https://siwar.ksaa.gov.sa/api-external)

## License

MIT — see [LICENSE](LICENSE) for details.
