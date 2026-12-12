# Context Diet MCP Lite

**Stop sending every tool schema on every turn.** Context Diet MCP Lite is a free, local, MIT-licensed MCP gateway. It sits in front of one MCP server and shows your agent just **3 small meta-tools** (find_tools, get_tool_schema, call_tool) instead of that server's whole tool list. The agent looks up a tool only when it needs it.

Works with Cursor, Claude Desktop, Claude Code, Windsurf and any stdio MCP client. Node 18+. No API keys, no telemetry.

> **Need more than one server?** [**Context Diet MCP Pro: A$29 one-time**](https://kits.coreverda.com.au/context-diet-mcp) adds unlimited servers, response compression, pagination and token analytics.
> **Want the full kit?** [**AI Bottleneck MCP Suite 3-Pack: A$59 (save A$28)**](https://kits.coreverda.com.au/mcp-suite-bundle) adds Local Memory MCP and Local Scrape & PDF-to-JSON MCP.

## 30-second install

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
npm install && npm test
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

Lite wraps one server, so your saving depends on how big that server's tool list is: the more tools it has, the more you save. Response compression (48.9% on a 200-row result in the benchmark) is Pro only.

## Lite vs Pro vs Suite

| | Lite (free, MIT) | [Pro A$29](https://kits.coreverda.com.au/context-diet-mcp) | [Suite A$59](https://kits.coreverda.com.au/mcp-suite-bundle) |
|---|:-:|:-:|:-:|
| find_tools / get_tool_schema / call_tool | ✅ | ✅ | ✅ |
| Downstream servers | 1 | Unlimited | Unlimited |
| Response compression and pagination | | ✅ | ✅ |
| Token analytics report | | ✅ | ✅ |
| Local Memory MCP | | | ✅ |
| Local Scrape & PDF-to-JSON MCP | | | ✅ |

## License

MIT © 2026 [Coreverda](https://coreverda.com.au). Pro and Suite are separate paid products and are not in this repository.
