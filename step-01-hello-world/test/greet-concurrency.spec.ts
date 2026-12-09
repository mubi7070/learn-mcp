import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vitest";
import { greetRequest, readJsonRpc } from "./helpers";

describe("greet under concurrency", () => {
  it("answers 20 concurrent calls, each with its own name", async () => {
    const names = Array.from({ length: 20 }, (_, i) => `User${i + 1}`);

    // Fire all 20 at once through the Worker's real fetch handler, so they
    // overlap inside the same Worker isolate.
    const replies = await Promise.all(
      names.map((name, i) => exports.default.fetch(greetRequest(i + 1, name)).then(readJsonRpc)),
    );

    replies.forEach((reply, i) => {
      const name = names[i];
      // The reply must belong to this request (same JSON-RPC id)...
      expect(reply).toMatchObject({ jsonrpc: "2.0", id: i + 1 });
      // ...and greet this request's name, and nobody else's.
      expect(reply).toMatchObject({
        result: {
          structuredContent: { greeting: `Hello, ${name}! Welcome to Stockroom's MCP server.` },
        },
      });
      const text = JSON.stringify(reply);
      for (const other of names) {
        // Match whole names only, so "User1" doesn't match inside "User10".
        if (other !== name) expect(text).not.toMatch(new RegExp(`\\b${other}\\b`));
      }
    });
  });
});
