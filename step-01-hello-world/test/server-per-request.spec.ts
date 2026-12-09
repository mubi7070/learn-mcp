import { env } from "cloudflare:workers";
import { createExecutionContext, waitOnExecutionContext } from "cloudflare:test";
import { describe, expect, it, vi } from "vitest";
import { createServer } from "../src/server";
import worker from "../src/index";
import { greetRequest, readJsonRpc } from "./helpers";

// Wrap the real createServer in a spy, so the test can count how many
// McpServer objects the Worker builds and check they are all different.
// vi.mock is hoisted above the imports, so src/index.ts gets the spy too.
vi.mock("../src/server", async (importOriginal) => {
  const real = await importOriginal<typeof import("../src/server")>();
  return { createServer: vi.fn(real.createServer) };
});

describe("one McpServer per request", () => {
  it("builds a new McpServer for each of 20 concurrent requests", async () => {
    const factory = vi.mocked(createServer);
    // Ignore any call made while the module loaded: a server built there
    // would be shared, which is exactly the mistake this test catches.
    factory.mockClear();

    const replies = await Promise.all(
      Array.from({ length: 20 }, async (_, i) => {
        const ctx = createExecutionContext();
        // A Worker's fetch expects an incoming request (with Cloudflare's `cf`
        // details); a request built in a test has none, so tell TypeScript.
        const request = greetRequest(i + 1, `User${i + 1}`) as Request<unknown, IncomingRequestCfProperties>;
        const response = await worker.fetch(request, env, ctx);
        await waitOnExecutionContext(ctx);
        return readJsonRpc(response);
      }),
    );

    // Every request was answered...
    expect(replies).toHaveLength(20);
    // ...by its own server: the factory ran once per request...
    expect(factory).toHaveBeenCalledTimes(20);
    // ...and returned 20 different objects, so no server was reused.
    const servers = new Set(factory.mock.results.map((result) => result.value));
    expect(servers.size).toBe(20);
  });
});
