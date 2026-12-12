import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { rankTools } from "../src/rank.mjs";
import { parseDownstream } from "../src/config.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const SERVER = join(here, "..", "src", "server.mjs");
const MOCK = join(here, "fixtures", "mock-server.mjs");
let client;

before(async () => {
  client = new Client({ name: "test-client", version: "1.0.0" });
  await client.connect(new StdioClientTransport({ command: process.execPath, args: [SERVER, "--", process.execPath, MOCK], stderr: "ignore" }));
});
after(async () => { await client?.close(); });

const txt = (r) => r.content.map((c) => c.text).join("\n");

test("exposes exactly 3 meta-tools instead of the 12 downstream tools", async () => {
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map((t) => t.name).sort(), ["call_tool", "find_tools", "get_tool_schema"]);
});

test("find_tools ranks relevant downstream tools", async () => {
  const r = await client.callTool({ name: "find_tools", arguments: { query: "invoice", limit: 5 } });
  const out = txt(r);
  assert.match(out, /create_invoice/);
  assert.match(out, /list_invoices/);
  assert.doesNotMatch(out, /deploy_service/);
});

test("find_tools respects limit and reports no matches", async () => {
  const r = await client.callTool({ name: "find_tools", arguments: { query: "file", limit: 1 } });
  assert.equal(txt(r).split("\n").length, 1);
  const none = await client.callTool({ name: "find_tools", arguments: { query: "zzzqqq" } });
  assert.match(txt(none), /No matching tools\. 12 tools available/);
});

test("get_tool_schema returns the full downstream input schema", async () => {
  const r = await client.callTool({ name: "get_tool_schema", arguments: { name: "add" } });
  const s = JSON.parse(txt(r));
  assert.equal(s.name, "add");
  assert.deepEqual(s.inputSchema.required, ["a", "b"]);
});

test("call_tool forwards arguments and returns the downstream result", async () => {
  const r = await client.callTool({ name: "call_tool", arguments: { name: "add", arguments: { a: 2, b: 40 } } });
  assert.equal(txt(r), "42");
  const e = await client.callTool({ name: "call_tool", arguments: { name: "echo", arguments: { text: "hi" } } });
  assert.equal(txt(e), "echo:hi");
});

test("downstream errors and unknown tools come back as isError", async () => {
  const f = await client.callTool({ name: "call_tool", arguments: { name: "fail" } });
  assert.equal(f.isError, true);
  const u = await client.callTool({ name: "call_tool", arguments: { name: "nope" } });
  assert.equal(u.isError, true);
  assert.match(txt(u), /Unknown tool/);
  const g = await client.callTool({ name: "get_tool_schema", arguments: { name: "nope" } });
  assert.equal(g.isError, true);
});

test("meta-tool listing is smaller than the downstream listing", async () => {
  const meta = JSON.stringify((await client.listTools()).tools).length;
  const down = new Client({ name: "direct", version: "1.0.0" });
  await down.connect(new StdioClientTransport({ command: process.execPath, args: [MOCK], stderr: "ignore" }));
  const direct = JSON.stringify((await down.listTools()).tools).length;
  await down.close();
  assert.ok(meta < direct, "meta " + meta + " should be < direct " + direct);
});

test("config: Lite accepts one server and rejects more than one", () => {
  const dir = mkdtempSync(join(tmpdir(), "cdl-"));
  const one = join(dir, "one.json");
  writeFileSync(one, JSON.stringify({ mcpServers: { fs: { command: "node", args: ["x.mjs"] } } }));
  assert.deepEqual(parseDownstream(["--config", one], {}), { command: "node", args: ["x.mjs"], env: undefined });
  const two = join(dir, "two.json");
  writeFileSync(two, JSON.stringify({ mcpServers: { a: { command: "a" }, b: { command: "b" } } }));
  assert.throws(() => parseDownstream(["--config", two], {}), /Lite supports 1 downstream server/);
  assert.deepEqual(parseDownstream(["--", "npx", "-y", "pkg"], {}), { command: "npx", args: ["-y", "pkg"] });
  assert.throws(() => parseDownstream([], {}), /no downstream server/);
});

test("server exits with code 2 and usage when no downstream is given", () => {
  const r = spawnSync(process.execPath, [SERVER], { encoding: "utf8", timeout: 10000 });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /Usage/);
});

test("rankTools unit: name matches outrank description matches", () => {
  const tools = [
    { name: "x", description: "read things" },
    { name: "read_file", description: "files" }
  ];
  assert.equal(rankTools(tools, "read")[0].name, "read_file");
  assert.deepEqual(rankTools(tools, ""), []);
});
