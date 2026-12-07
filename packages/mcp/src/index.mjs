#!/usr/bin/env node
// YaYKit MCP server (stdio). Lets AI assistants search YaYKit and fetch
// components, blocks and templates. Set YAYKIT_REGISTRY to a URL or a local
// registry.json to use your own copy (default: https://yaykit.dev/registry.json).
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { loadRegistry } from "./registry.mjs";
import { createServer } from "./tools.mjs";

let cache;
const server = createServer(async () => (cache ??= await loadRegistry()));
await server.connect(new StdioServerTransport());
