# Context Diet MCP Lite

[![coreverda-oss/context-diet-mcp-lite MCP server](https://glama.ai/mcp/servers/coreverda-oss/context-diet-mcp-lite/badges/score.svg)](https://glama.ai/mcp/servers/coreverda-oss/context-diet-mcp-lite)

**Discover tools and load schemas on demand.** Context Diet MCP Lite is a free, local, MIT-licensed MCP gateway. It sits in front of one MCP server and shows your agent just **3 small meta-tools** (find_tools, get_tool_schema, call_tool) instead of that server's whole tool list. The agent looks up a tool only when it needs it.

Configuration examples are provided for stdio MCP clients; verify your exact client and downstream server. Check this revision's `package.json` and `package-lock.json` before installing. Although the package declares Node.js 18+, the current lockfile includes a dependency requiring Node.js 20+; Node.js 18 is not a validated dependency baseline here. Runtime compatibility still needs to be tested.

> [Context Diet MCP](https://coreverda.gumroad.com/l/context-diet-mcp) is a separate paid product. Check its current price, version, licence and checkout total. The reviewed paid Context Diet v1.0.0 ZIP uses lossy compaction; its paging cannot restore removed values. That behaviour is separate from Lite's unchanged-result forwarding.

## Setup

Wrap any stdio MCP server by putting it after `--`. Example with the official filesystem server:

**Cursor** (`~/.cursor/mcp.json`) or **Claude Desktop** (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "context-diet-lite": {
      "command": "npx",
      "args": [
        "-y", "github:coreverda-oss/context-diet-mcp-lite",
        "--", "npx", "-y", "@modelcontextprotocol/server-filesystem", "/path/to/project"
      ]
    }
  }
}
```

**Claude Code:**

```bash
claude mcp add context-diet-lite -- npx -y github:coreverda-oss/context-diet-mcp-lite -- npx -y @modelcontextprotocol/server-filesystem /path/to/project
```

Remove the wrapped server's own entry from your config so its schemas are not loaded twice.

**From source:**

```bash
git clone https://github.com/coreverda-oss/context-diet-mcp-lite && cd context-diet-mcp-lite
npm ci && npm test
node src/server.mjs -- npx -y @modelcontextprotocol/server-filesystem .
```

You can also pass a config file with exactly one server: `context-diet-mcp-lite --config ./context-diet.json` (same `mcpServers` format), or set `CONTEXT_DIET_CONFIG`.

## Tools

| Tool | What it does |
|---|---|
| `find_tools` | Keyword search over the wrapped server's tools. Returns names and one-line descriptions. |
| `get_tool_schema` | Returns the full input schema for one tool. |
| `call_tool` | Calls the tool with your arguments and returns its result unchanged. |

## Benchmark (measured on Context Diet MCP Pro)

The gateway pattern is the same one Lite uses. This benchmark was run with **Pro** across 4 servers and 86 tools, tokenizer o200k_base, 12 Dec 2026. Raw data: [coreverda-mcp-suite/benchmarks](https://github.com/coreverda-oss/coreverda-mcp-suite/tree/main/benchmarks).

| Measure | Direct (all schemas) | Context Diet gateway | Saved |
|---|---:|---:|---:|
| Tool-schema tokens per turn (86 tools) | 30,367 | 254 | **99.2%** |
| 10-turn session, schema tokens | 303,670 | 2,540 | 301,130 |
| 3-turn find + schema + call task (Pro, with compression) | 119,331 | 15,752 | 86.8% |

### Lite measured on a real server

Lite wrapping the official `@modelcontextprotocol/server-filesystem` (v2.4.3, 16 tools), o200k_base, 12 Dec 2026:

| Measure | Direct | Lite | Saved |
|---|---:|---:|---:|
| Tool-schema tokens per turn | 4,311 | 213 | **95.1%** |

These are recorded fixture measurements, not guaranteed client token usage or savings. Compare the complete workflow, including discovery calls, with representative data. Paid Context Diet's response compaction is lossy and is not a Lite feature.

## Lite vs Pro vs Suite

| | Lite (free, MIT) | [Pro — current details](https://coreverda.gumroad.com/l/context-diet-mcp) | Suite — historical, unverified |
|---|:-:|:-:|:-:|
| find_tools / get_tool_schema / call_tool | ✅ | ✅ | ✅ |
| Downstream servers | 1 | Unlimited | Unlimited |
| Lossy compaction and pagination | | ✅ | ✅ |
| Token analytics report | | ✅ | ✅ |
| Local Memory MCP | | | ✅ |
| Local Scrape & PDF-to-JSON MCP | | | ✅ |

## Historical reference

The Suite comparison above records historical bundle features. Its current release files, claims and terms remain unverified; purchase is not recommended until its release owner reconciles them. The [AI Bottleneck MCP Suite 3-Pack historical listing](https://kits.coreverda.com.au/mcp-suite-bundle) is retained for reference.

## Glama MCP Server Listing

Browse the tools, check the quality score, or test this server online using [MCP Inspector](https://glama.ai/mcp/inspector) on the [Glama listing for Context Diet MCP Lite](https://glama.ai/mcp/servers/coreverda-oss/context-diet-mcp-lite).

## License

MIT © 2026 [Coreverda](https://coreverda.com.au). Pro and Suite are separate paid products and are not in this repository.
