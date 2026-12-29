/** Answer one MCP request (Streamable HTTP, stateless) with the YaYKit tools. */
export const handleMcpRequest: (request: Request, registry: () => Promise<unknown>, base?: string) => Promise<Response>;
