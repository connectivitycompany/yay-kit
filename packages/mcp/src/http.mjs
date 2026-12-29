// The hosted YaYKit MCP endpoint: answers MCP over Streamable HTTP using
// web-standard Request/Response, so it runs in a Next.js route handler,
// Cloudflare, Deno or Bun. Stateless: every request gets a fresh server.
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { createServer } from "./tools.mjs";

/**
 * @param {Request} request
 * @param {() => Promise<any>} registry
 * @param {string} [base]
 */
export const handleMcpRequest = async (request, registry, base) => {
  const server = createServer(registry, base);
  const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  await server.connect(transport);
  // stateless: the server and transport are dropped after this response
  return transport.handleRequest(request);
};
