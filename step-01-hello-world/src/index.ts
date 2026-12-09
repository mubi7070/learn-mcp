import { createMcpHandler } from "agents/mcp/server";
import { createServer } from "./server";

// Created once, when the Worker starts. The handler holds only configuration
// (the route and the factory), never data from a request, so it is safe to
// share between requests. It serves Streamable HTTP at /mcp by default and
// calls createServer for every request, so no McpServer outlives a request.
const handler = createMcpHandler(createServer);

// Wrap the handler in an object with fetch(): Wrangler treats a function
// default export as a WorkerEntrypoint class, not as a fetch handler.
export default {
  fetch(request, env, ctx) {
    return handler(request, env, ctx);
  },
} satisfies ExportedHandler<Env>;
