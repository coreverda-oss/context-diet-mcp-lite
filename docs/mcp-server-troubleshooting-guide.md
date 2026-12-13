# MCP server not showing up? Seven checks before reinstalling

**A free troubleshooting guide from [Coreverda](https://coreverda.com.au).** Use it when an AI client cannot see an MCP tool, a tool call fails, or a long list of tools makes a workflow hard to manage. This is an educational checklist, not automated diagnosis or a guarantee of compatibility.

> **Privacy:** Do not share API keys, access tokens, cookies, credentials, real customer data or complete environment files in public issues, AI chats, screenshots or support requests. Use fictional inputs and redacted logs. Inspect an unfamiliar server and its requested permissions before installing it.

## First identify the symptom

| Symptom | Check first |
| --- | --- |
| Server missing | Which client configuration file and workspace are active? |
| Server visible, tools missing | Upstream process start, transport and logs |
| Tool exists, but call fails | Tool's exact name, input schema and source-server response |
| Works directly, fails behind gateway | Which single downstream server the gateway wraps |
| Output incomplete | Truncation, client summarisation or product-specific compression |

## 1. Use a harmless test case

Choose one expected tool and a fictional input. Record the client name/version, expected result, observed result and date. Do not begin with private client records.

## 2. Read the configuration actually in use

Use your client's documentation to locate its active settings. Verify the server key, command, arguments, paths, working directory and environment requirements. Correct JSON in the wrong file cannot repair discovery. This is only an illustrative configuration shape:

```json
{
  "mcpServers": {
    "example-local-server": {
      "command": "node",
      "args": ["/absolute/path/to/server.mjs"]
    }
  }
}
```

Do not paste your real environment block into a public report. An absolute path on one device may not exist on another.

## 3. Test the original server without a gateway

Where the upstream project's documented tests permit it, verify a fictional tool call directly before adding wrappers. If the original server fails to start, a tool-discovery gateway cannot make it healthy. Inspect unfamiliar install scripts before running them.

## 4. Check startup, transport and logs

Confirm the server and client use a compatible transport, such as stdio where documented. For stdio implementations, ordinary debug output on stdout can interfere with protocol messages; follow the server's logging guidance. Look for missing commands, missing packages and path errors, keeping all log extracts redacted.

## 5. Discover the actual tool and schema

The free, MIT-licensed [Context Diet MCP Lite](https://github.com/coreverda-oss/context-diet-mcp-lite) wraps **one downstream MCP server** and presents `find_tools`, `get_tool_schema` and `call_tool`. First discover a tool; then read its exact required inputs; then call it with fictional data. Lite forwards the chosen result unchanged. It does not make untrusted tools safe or guarantee a particular client's support.

## 6. Remove configuration ambiguity

Check whether the upstream server and its gateway are both separately enabled, which may duplicate the tools your client sees. Follow the [current Lite setup instructions](../README.md) and keep a private backup of the old configuration before disabling anything. Do not rotate accounts, bypass provider limits or silently expand tool permissions.

## 7. Check the complete result, not just a summary

Clients, agents and server features may shorten results. Verify exact prices, quantities, identities, legal and safety details against their original sources. **The separate paid Context Diet MCP v1.0.0 uses lossy compaction.** Its paging cannot restore values removed by that compaction. A shortened result is not sufficient evidence for a financial or compliance decision.

## Five-minute test record (keep it private)

```text
Client/version:
Server/version:
Documented transport:
Expected tool:
Fictional test input:
Observed result / redacted error:
Upstream works without gateway: YES / NO / NOT TESTED
find_tools located it:        YES / NO / NOT TESTED
get_tool_schema matched:       YES / NO / NOT TESTED
call_tool result checked:      YES / NO / NOT TESTED
Next reversible change:
How to undo that change:
```

A passing test proves only the specific configuration, version and fictional task worked at that time. A failure is a debugging clue, not proof that an entire provider or product is broken.

## Start free, then choose only what you need

- **Tool discovery for one server:** [Try Context Diet MCP Lite, free and MIT licensed](https://github.com/coreverda-oss/context-diet-mcp-lite). Read the dependency requirements and run the repository tests before production use.
- **Separate paid features:** [Context Diet MCP product details](https://coreverda.gumroad.com/l/context-diet-mcp). Check its current checkout total, version and licence; understand its lossy response compaction before purchasing.
- **Business workflow question:** [Enquire with Coreverda](https://coreverda.com.au). Describe the outcome and use fictional examples until there is a proper private intake process.

**If the checklist helped, share the guide and tell us which check exposed the problem.** Do not include credentials or customer details in a public comment. No ranking, cost savings, compatibility or sales outcomes are promised.

---

*Prepared 13 December 2026. Source releases, client compatibility, pricing and provider restrictions can change; follow the current linked documentation.*
