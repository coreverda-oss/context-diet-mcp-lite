# Your first Context Diet MCP Lite experiment

**A hands-on, low-risk way to see tool discovery in action.** Context Diet MCP Lite is a free, MIT-licensed local gateway that wraps **one** downstream stdio MCP server. Instead of exposing its entire downstream tool list to the agent, it exposes three meta-tools: `find_tools`, `get_tool_schema`, and `call_tool`.

This exercise uses a disposable local folder. It does **not** require a Coreverda account, a paid plan, a real customer, or a public deployment. Allow roughly one short setup session; the actual duration depends on your machine and client.

> **Safety first:** This wrapper is a *tool-discovery interface*, **not** an authorisation boundary, sandbox, malware scanner, or protection against prompt injection. The wrapped server keeps its underlying capabilities. Use a new empty folder; never grant broad filesystem access or use sensitive files for the demonstration.

## 1. Prepare a disposable folder

Use a computer with Node.js **20 or newer** for this experiment. The package declares Node.js 18+, but the current lockfile includes a dependency requiring Node.js 20+, and Node.js 18 is **not** a validated dependency baseline.

In a terminal on macOS/Linux, for example:

```sh
mkdir -p demo-sandbox
printf 'Fictional demo notes. No customer data.\n' > demo-sandbox/example.txt
```

On Windows, create an empty `demo-sandbox` folder and an `example.txt` file in File Explorer instead. Determine the **absolute path** to that folder and use it below. Keep it separate from business, personal, financial and client files.

Before first use, inspect the current [README](https://github.com/coreverda-oss/context-diet-mcp-lite#readme), [package.json](https://github.com/coreverda-oss/context-diet-mcp-lite/blob/main/package.json) and [lockfile](https://github.com/coreverda-oss/context-diet-mcp-lite/blob/main/package-lock.json). The example uses npm/npx to download open-source code; review dependencies before executing them.

## 2. Configure one stdio MCP client

In the MCP client you control, add **one** server entry. Replace `/ABSOLUTE/PATH/demo-sandbox` with your real local folder path. This is an **illustrative** Cursor/Claude Desktop-style configuration; follow your client's current configuration-file instructions.

```json
{
  "mcpServers": {
    "context-diet-lite-demo": {
      "command": "npx",
      "args": [
        "-y",
        "github:coreverda-oss/context-diet-mcp-lite",
        "--",
        "npx",
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "/ABSOLUTE/PATH/demo-sandbox"
      ]
    }
  }
}
```

Do not also enable a separate direct entry for the **same** filesystem server in this test: that would expose the original tool schemas again and invalidate the comparison. Restart or reload the client using its documented method.

## 3. Observe the three tools

If the gateway starts and connects, the agent-facing tool list should expose:

| Meta-tool | What you test |
|---|---|
| `find_tools` | Search the wrapped server's tool names and short descriptions. |
| `get_tool_schema` | Inspect the complete argument schema for **one** selected tool. |
| `call_tool` | Invoke that selected downstream tool with schema-matching arguments. |

Try these in order, using your client's tool interface or by asking the agent to take those steps:

1. Call `find_tools` with `{"query":"list directory","limit":5}`. If it finds nothing, try a broader query such as `"directory"`.
2. Copy an **exact name returned** by that call. Pass it to `get_tool_schema` as `{"name":"EXACT_RETURNED_NAME"}`.
3. Confirm the schema describes a **read-only** operation on the demo folder. Only then call `call_tool` with that name and its **required arguments**. For a path-based directory tool, the path is your absolute demo-folder path, not a private directory.

Tool names and argument fields come from the installed **downstream server version**, not from this guide. Do not guess or run a write/delete operation just to make the demonstration work. If a read-only tool isn't available, stop after the schema step.

**Expected pattern:** The agent discovers a candidate, inspects only that candidate's schema, and—if it is a safe read operation—calls it. The implementation forwards downstream tool results rather than applying the separate paid product's lossy response compaction.

## 4. Compare fairly with direct MCP

For your **own** device/client, compare two separate test configurations:

- **Direct:** The same downstream server, exposed without the gateway.
- **Wrapped:** The same server and same folder, through Context Diet MCP Lite.

Use the same client version, prompt, permissions and tool task. Record the tool-schema payload, discovery/schema calls, elapsed time and whole-task token usage **if your client can show them**. Keep the sessions separate.

| Observation | Direct | Wrapped |
|---|---|---|
| Tools shown to the agent | Record actual count | Expect three meta-tools |
| Initial tool-schema tokens | Measure, if available | Measure, if available |
| Additional discovery/schema calls | Record | Record |
| Full task tokens and time | Measure, if available | Measure, if available |
| Result correctness | Compare | Compare |

The [README's measured fixture](https://github.com/coreverda-oss/context-diet-mcp-lite#lite-measured-on-a-real-server) reports a schema-list comparison for a particular filesystem-server version. It is **not** a promise about your client, full-session tokens, running cost, latency or accuracy. Account for the extra discovery calls.

## 5. Troubleshoot or roll back

- **Only the old tools appear:** Check that your client loaded the intended config and that you removed its duplicate direct entry for this experiment.
- **No matching tools:** Try a different search term. Do not assume the missing tool exists.
- **Unknown tool name:** Copy the exact returned name from `find_tools`; don't invent names.
- **Downstream start fails:** Inspect local client/server logs and dependency versions. Do not paste private paths, access tokens or full customer logs into a public issue.
- **You changed downstream tools during the session:** Restart the gateway to refresh its cached tool list.

**Rollback:** Remove the `context-diet-lite-demo` entry. Re-enable your original downstream MCP configuration if desired, then reload your client and confirm its prior tool list is restored. Do not leave both entries active for the same server unless you explicitly want duplicate exposure.

## What to share publicly

A useful 30-second demonstration shows: **(a)** the direct tool list, **(b)** the three Lite meta-tools, **(c)** a `find_tools` lookup, and **(d)** the exact schema and read-only result. Blur all private paths, terminal identities and client configuration details. Label synthetic sample files as synthetic. Don't claim universal savings or customer results.

**Try the free project:** [Context Diet MCP Lite on GitHub](https://github.com/coreverda-oss/context-diet-mcp-lite) · [Public MCP directory listing](https://mcpservers.org/servers/coreverda-oss/context-diet-mcp-lite).

**Need a different feature set?** [Context Diet MCP](https://coreverda.gumroad.com/l/context-diet-mcp) is a **separate paid product**. Verify its current price, licence, delivery, full feature set and checkout total before purchasing; Lite does not include response compaction or unlimited wrapped servers.

*Coreverda Business Lab — educational, reproducible examples; no client data, verified savings guarantee, or paid endorsement.*
