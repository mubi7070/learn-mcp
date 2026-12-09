import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

/**
 * Builds a brand-new MCP server for ONE request.
 *
 * createMcpHandler calls this factory on every request, so each request gets
 * its own server and its own tool registrations. Nothing here is shared with
 * any other request, which is why many users can call the Worker at once
 * without seeing each other's data.
 */
export function createServer(): McpServer {
  const server = new McpServer({
    name: "learn-mcp-step-01",
    version: "0.1.0",
  });

  registerTools(server);
  return server;
}

/** Registers this server's tools on the given server. */
function registerTools(server: McpServer): void {
  // --- greet -------------------------------------------------------------
  server.registerTool(
    "greet",
    {
      title: "Greet someone",
      description:
        "Say hello to a person by name. Use this when the user asks you to greet, welcome or say hello to someone. Returns a short, friendly greeting.",
      inputSchema: z.object({
        name: z
          .string()
          .trim()
          .min(1)
          .max(100)
          .describe("The name of the person to greet, for example \"Ayesha\"."),
      }),
      outputSchema: z.object({
        greeting: z.string().describe("The greeting text."),
      }),
      // Reads nothing and changes nothing, so it is safe to call any time.
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    },
    async ({ name }) => {
      const greeting = `Hello, ${name}! Welcome to Stockroom's MCP server.`;
      return {
        content: [{ type: "text", text: greeting }],
        structuredContent: { greeting },
      };
    },
  );

  // --- get_time ----------------------------------------------------------
  server.registerTool(
    "get_time",
    {
      title: "Get the current time",
      description:
        "Get the current date and time, either in UTC or in a given IANA timezone. Use this whenever the user asks what time or date it is, anywhere. If the user names a city or country, pass its IANA timezone (for example Lahore -> \"Asia/Karachi\", London -> \"Europe/London\").",
      inputSchema: z.object({
        timezone: z
          .string()
          .trim()
          .min(1)
          .max(64)
          .optional()
          .describe(
            "An IANA timezone name such as \"Asia/Karachi\" or \"America/New_York\". Leave it out to get the time in UTC.",
          ),
      }),
      outputSchema: z.object({
        timezone: z.string().describe("The IANA timezone the time is shown in."),
        localTime: z.string().describe("The current date and time in that timezone, written for people."),
        utcIso: z.string().describe("The same moment in UTC, in ISO 8601 format."),
      }),
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    },
    async ({ timezone }) => {
      // A Worker has no "local" timezone of its own, so UTC is the honest default.
      const zone = timezone ?? "UTC";

      // Intl throws a RangeError for an unknown timezone. Catch it and return a
      // clear, recoverable error the model can fix, instead of crashing the call.
      let formatter: Intl.DateTimeFormat;
      try {
        formatter = new Intl.DateTimeFormat("en-US", {
          timeZone: zone,
          dateStyle: "full",
          timeStyle: "long",
        });
      } catch {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: `"${zone}" is not a valid IANA timezone. Use a name like "Asia/Karachi", "Europe/London" or "America/New_York", or leave timezone out to get UTC.`,
            },
          ],
        };
      }

      const now = new Date();
      const result = {
        timezone: formatter.resolvedOptions().timeZone,
        localTime: formatter.format(now),
        utcIso: now.toISOString(),
      };
      return {
        content: [{ type: "text", text: `It is ${result.localTime} (${result.timezone}).` }],
        structuredContent: result,
      };
    },
  );
}
