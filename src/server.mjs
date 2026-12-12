#!/usr/bin/env node
// Context Diet MCP Lite (MIT). One downstream stdio MCP server behind 3 meta-tools.
// Pro (unlimited servers, response compression, pagination, token analytics):
// https://kits.coreverda.com.au/context-diet-mcp
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { rankTools } from "./rank.mjs";
import { parseDownstream } from "./config.mjs";

const VERSION = "1.0.0";
const PRO_URL = "https://kits.coreverda.com.au/context-diet-mcp";

const META_TOOLS = [
  {
    name: "find_tools",
    description: "Search the connected MCP server's tools by keyword. Returns tool names and one-line descriptions. Use before get_tool_schema.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "What you want to do, e.g. 'read file'" },
        limit: { type: "integer", minimum: 1, maximum: 20, description: "Max results (default 5)" }
      },
      required: ["query"]
    }
  },
  {
    name: "get_tool_schema",
    description: "Get the full input schema for one tool returned by find_tools.",
    inputSchema: {
      type: "object",
      properties: { name: { type: "string", description: "Exact tool name" } },
      required: ["name"]
    }
  },
  {
    name: "call_tool",
    description: "Call a tool on the connected MCP server with arguments matching its schema.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string", description: "Exact tool name" },
        arguments: { type: "object", description: "Arguments for the tool", additionalProperties: true }
      },
      required: ["name"]
    }
  }
];

function text(t, isError = false) {
  return { content: [{ type: "text", text: t }], ...(isError ? { isError: true } : {}) };
}

async function main() {
  let downstream;
  try {
    downstream = parseDownstream(process.argv.slice(2), process.env);
  } catch (e) {
    process.stderr.write("context-diet-mcp-lite: " + e.message + "\n");
    process.exit(2);
  }

  const client = new Client({ name: "context-diet-mcp-lite", version: VERSION });
  await client.connect(new StdioClientTransport({
    command: downstream.command,
    args: downstream.args,
    env: { ...process.env, ...(downstream.env || {}) },
    stderr: "inherit"
  }));

  let tools = null;
  async function getTools() {
    if (tools) return tools;
    const all = [];
    let cursor;
    do {
      const page = await client.listTools(cursor ? { cursor } : {});
      all.push(...page.tools);
      cursor = page.nextCursor;
    } while (cursor);
    tools = all;
    return tools;
  }

  const server = new Server({ name: "context-diet-mcp-lite", version: VERSION }, { capabilities: { tools: {} } });
  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: META_TOOLS }));
  server.setRequestHandler(CallToolRequestSchema, async (req) => {
    const { name, arguments: args = {} } = req.params;
    const list = await getTools();
    if (name === "find_tools") {
      if (typeof args.query !== "string" || !args.query.trim()) return text("find_tools needs a non-empty 'query'.", true);
      const limit = Math.min(Math.max(parseInt(args.limit ?? 5, 10) || 5, 1), 20);
      const hits = rankTools(list, args.query, limit);
      if (!hits.length) return text("No matching tools. " + list.length + " tools available; try a broader keyword.");
      return text(hits.map((t) => "- " + t.name + ": " + firstLine(t.description)).join("\n"));
    }
    if (name === "get_tool_schema") {
      const t = list.find((x) => x.name === args.name);
      if (!t) return text("Unknown tool '" + args.name + "'. Use find_tools first.", true);
      return text(JSON.stringify({ name: t.name, description: t.description || "", inputSchema: t.inputSchema }, null, 2));
    }
    if (name === "call_tool") {
      const t = list.find((x) => x.name === args.name);
      if (!t) return text("Unknown tool '" + args.name + "'. Use find_tools first.", true);
      return await client.callTool({ name: t.name, arguments: args.arguments || {} });
    }
    return text("Unknown meta-tool '" + name + "'. Available: find_tools, get_tool_schema, call_tool.", true);
  });

  const shutdown = async () => { try { await client.close(); } catch {} process.exit(0); };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
  await server.connect(new StdioServerTransport());
  process.stderr.write("context-diet-mcp-lite " + VERSION + " ready (1 downstream server). Need more servers? " + PRO_URL + "\n");
}

function firstLine(s) {
  const l = String(s || "").split("\n")[0].trim();
  return l.length > 160 ? l.slice(0, 157) + "..." : l;
}

main().catch((e) => { process.stderr.write("context-diet-mcp-lite fatal: " + (e && e.stack || e) + "\n"); process.exit(1); });
