#!/usr/bin/env node
// YaYKit MCP server (stdio), and the YaYKit command line when it's given a
// command (`npx @yaykit/mcp add button`). Set YAYKIT_REGISTRY to a URL or a local
// registry.json to use your own copy (default: https://yay-kit.vercel.app/registry.json).
import { loadRegistry } from "./registry.mjs";

let cache;
const registry = async () => (cache ??= await loadRegistry());

if (process.argv.length > 2) {
  const { run } = await import("./cli.mjs");
  try {
    process.exitCode = await run(process.argv.slice(2), { registry });
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
} else {
  const [{ StdioServerTransport }, { createServer }] = await Promise.all([import("@modelcontextprotocol/sdk/server/stdio.js"), import("./tools.mjs")]);
  await createServer(registry).connect(new StdioServerTransport());
}
