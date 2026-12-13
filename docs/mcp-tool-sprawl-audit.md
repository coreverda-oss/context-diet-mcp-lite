# Audit MCP tool sprawl in 15 minutes

A free, reproducible worksheet for developers evaluating MCP tool discovery. Published by [Coreverda](https://coreverda.com.au/). No account, payment or telemetry is required to use this page.

**Goal:** Establish whether your MCP client spends useful context on tools it does not need, without guessing at actual token savings or risking production data. Different clients cache or defer tool schemas differently; the number of registered tools is not the same thing as the number of tokens billed on each turn.

## 1. Prepare a safe comparison (3 minutes)

- Use a fictional project and a **non-production** MCP client profile. Never paste access tokens, real customer records, server environment values or private configuration files into an issue or public benchmark.
- Choose one concrete task you can repeat, such as "find the tool that reads `sample.txt` and return its first line".
- Record the client and version, operating system, Node.js version, server and version, stdio/HTTP transport, number of configured servers, and the number of tools actually surfaced to the model.
- Keep the downstream server, task and test files identical across trials. Use a fresh client session or clear caches in the same manner each time.

## 2. Run the baseline (4 minutes)

Complete the task using your current *direct* MCP configuration. Record:

| Observation | Direct baseline | Discovery-gateway trial |
| --- | --- | --- |
| Client / server versions | | |
| Tools visible before the task | | |
| Total input tokens **reported by your client**, if available | | |
| Total tool calls, including discovery calls | | |
| Task succeeds and output matches expected values? | | |
| End-to-end elapsed time (same method) | | |
| Manual setup or permission problems | | |

If your client does not expose reliable token counts, write **not measured**, not a zero or estimated saving. If the host already performs progressive discovery, a gateway might offer little additional benefit.

## 3. Compare with a free discovery gateway (5 minutes)

[Context Diet MCP Lite](https://github.com/coreverda-oss/context-diet-mcp-lite) is Coreverda's **MIT-licensed free** local gateway for **one downstream stdio MCP server**. It offers three meta-tools: `find_tools`, `get_tool_schema` and `call_tool`.

- Follow the [Lite setup instructions](https://github.com/coreverda-oss/context-diet-mcp-lite#setup) in the **same fictional test profile**. Remove the direct registration of the wrapped server to avoid counting it twice.
- The README notes that although the package declares Node.js 18+, the current lockfile includes a dependency requiring Node.js 20+. Check the exact revision's dependencies and test your runtime; Node.js 18 is **not** a validated dependency baseline.
- Repeat the same task. Count discovery and schema calls in addition to the final tool call. Check whether the exact response still matches the expected values.
- Compare **whole-task** input tokens and end-to-end time if your host makes those metrics available. A reduction in visible schemas alone does **not** prove lower token charges, faster tasks or compatibility.

Lite forwards tool results unchanged. Do not attribute paid Context Diet MCP's lossy response-compaction results or multi-server behaviour to Lite.

## 4. Run a safety check (2 minutes)

Before using any gateway on real systems, confirm:

- [ ] The MCP client, model provider and downstream service's data access is understood; local stdio transport does **not** guarantee that all information stays local.
- [ ] Credentials remain in your approved client/server environment, never in prompts, public benchmark fixtures or an issue.
- [ ] Sensitive or write-capable tools retain the intended authorisation and human approval steps.
- [ ] Missing keys, empty arrays, null values, ordering and error responses are handled correctly for the task. If another product compacts responses, verify its documented lossiness before using it for exact-value workflows.
- [ ] You can revert to the direct configuration and still complete the baseline task.

## 5. Decide what to keep (1 minute)

**Keep direct registration** when the client's own discovery/caching works well and the baseline is simple.

**Test Lite further** when a single stdio server exposes many tools and you value explicit tool search and schema lookup. Measure a representative *end-to-end* workflow before adopting it.

**Evaluate a separate paid product** only if its documented features and licence meet your actual needs. Don't infer that all MCP clients or servers are supported. Read the release's Node.js requirements and data-handling limitations first.

### Useful primary references

- [MCP roadmap (22 August 2026)](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/blog/content/posts/2026-08-22-mcp-roadmap.md): notes progressive discovery and large tool catalogues as an area of improvement.
- [MCP client best practices](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/docs/2026-07-28/develop/clients/client-best-practices.mdx): describes progressive tool discovery and programmatic tool calling.

### Want to try Coreverda's other tools?

Start with [free Context Diet MCP Lite](https://github.com/coreverda-oss/context-diet-mcp-lite) and this comparison worksheet. For separate commercial tools, browse the [Coreverda AI Toolkit 6-Pack](https://kits.coreverda.com.au/ai-toolkit-6pack-bundle) or the [individual Context Diet MCP product](https://coreverda.gumroad.com/l/context-diet-mcp). The paid products have their own licence and limitations. The free GitHub repository is not the paid ZIP.
