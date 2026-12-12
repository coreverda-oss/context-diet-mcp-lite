// Mock downstream MCP server with 12 tools, used by the tests.
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";

const obj = (props, required = []) => ({ type: "object", properties: props, required });
const tools = [
  { name: "read_file", description: "Read the contents of a text file from disk.", inputSchema: obj({ path: { type: "string" } }, ["path"]) },
  { name: "write_file", description: "Write text to a file on disk.", inputSchema: obj({ path: { type: "string" }, content: { type: "string" } }, ["path", "content"]) },
  { name: "list_directory", description: "List files in a directory.", inputSchema: obj({ path: { type: "string" } }, ["path"]) },
  { name: "add", description: "Add two numbers.", inputSchema: obj({ a: { type: "number" }, b: { type: "number" } }, ["a", "b"]) },
  { name: "create_invoice", description: "Create a customer invoice.", inputSchema: obj({ customer: { type: "string" }, amount: { type: "number" } }, ["customer", "amount"]) },
  { name: "list_invoices", description: "List invoices for a customer.", inputSchema: obj({ customer: { type: "string" } }) },
  { name: "send_email", description: "Send an email message.", inputSchema: obj({ to: { type: "string" }, body: { type: "string" } }, ["to", "body"]) },
  { name: "search_contacts", description: "Search CRM contacts by name.", inputSchema: obj({ q: { type: "string" } }, ["q"]) },
  { name: "deploy_service", description: "Deploy a service to production.", inputSchema: obj({ service: { type: "string" } }, ["service"]) },
  { name: "get_logs", description: "Fetch recent service logs.", inputSchema: obj({ service: { type: "string" } }, ["service"]) },
  { name: "echo", description: "Echo back the input text.", inputSchema: obj({ text: { type: "string" } }, ["text"]) },
  { name: "fail", description: "Always returns an error result.", inputSchema: obj({}) }
];

const server = new Server({ name: "mock-downstream", version: "0.0.1" }, { capabilities: { tools: {} } });
server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools }));
server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const { name, arguments: a = {} } = req.params;
  if (name === "add") return { content: [{ type: "text", text: String(a.a + a.b) }] };
  if (name === "echo") return { content: [{ type: "text", text: "echo:" + a.text }] };
  if (name === "fail") return { content: [{ type: "text", text: "boom" }], isError: true };
  return { content: [{ type: "text", text: "ok:" + name }] };
});
await server.connect(new StdioServerTransport());
