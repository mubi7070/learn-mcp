// Shared helpers for building MCP requests and reading replies in tests.

// Every 2026-07-28 request carries its protocol version and the client's
// capabilities itself, because there is no session or handshake.
const PROTOCOL_VERSION = "2026-07-28";

/** Builds one 2026-07-28 tools/call request for `greet`. */
export function greetRequest(id: number, name: string): Request {
  return new Request("http://localhost/mcp", {
    method: "POST",
    headers: {
      // createMcpHandler only answers allowed hostnames (localhost, workers.dev).
      // A real client always sends Host; an in-test request doesn't, so set it.
      Host: "localhost",
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      "MCP-Protocol-Version": PROTOCOL_VERSION,
      // The 2026-07-28 transport repeats the method and tool name in headers.
      "Mcp-Method": "tools/call",
      "Mcp-Name": "greet",
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id,
      method: "tools/call",
      params: {
        name: "greet",
        arguments: { name },
        _meta: {
          "io.modelcontextprotocol/protocolVersion": PROTOCOL_VERSION,
          "io.modelcontextprotocol/clientCapabilities": {},
        },
      },
    }),
  });
}

/** Reads a JSON-RPC reply, whether it came back as plain JSON or as one SSE event. */
export async function readJsonRpc(response: Response): Promise<unknown> {
  const text = await response.text();
  // Show the body if the status is wrong, so a failure says why.
  if (response.status !== 200) throw new Error(`HTTP ${response.status}: ${text}`);
  if (!(response.headers.get("Content-Type") ?? "").includes("text/event-stream")) {
    return JSON.parse(text);
  }
  const dataLine = text.split("\n").find((line) => line.startsWith("data:"));
  if (!dataLine) throw new Error(`No data line in SSE response: ${text}`);
  return JSON.parse(dataLine.slice("data:".length));
}
