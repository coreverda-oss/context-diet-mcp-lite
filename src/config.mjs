// Downstream server config for Lite: exactly one stdio server (MIT).
import { readFileSync } from "node:fs";

const PRO_URL = "https://kits.coreverda.com.au/context-diet-mcp";

export function parseDownstream(argv, env) {
  // 1) context-diet-mcp-lite -- <command> [args...]
  const dd = argv.indexOf("--");
  if (dd !== -1 && argv.length > dd + 1) {
    return { command: argv[dd + 1], args: argv.slice(dd + 2) };
  }
  // 2) context-diet-mcp-lite --config path.json   (or CONTEXT_DIET_CONFIG=path.json)
  const ci = argv.indexOf("--config");
  const path = ci !== -1 ? argv[ci + 1] : env.CONTEXT_DIET_CONFIG;
  if (path) {
    const cfg = JSON.parse(readFileSync(path, "utf8"));
    const servers = cfg.mcpServers || {};
    const names = Object.keys(servers);
    if (names.length === 0) throw new Error("config has no mcpServers entry");
    if (names.length > 1) {
      throw new Error("Lite supports 1 downstream server; config lists " + names.length + " (" + names.join(", ") + "). Unlimited servers: " + PRO_URL);
    }
    const s = servers[names[0]];
    if (!s.command) throw new Error("server '" + names[0] + "' needs a 'command' (stdio only in Lite)");
    return { command: s.command, args: s.args || [], env: s.env };
  }
  throw new Error("no downstream server. Usage: context-diet-mcp-lite -- <command> [args...]  or  --config ./context-diet.json");
}
