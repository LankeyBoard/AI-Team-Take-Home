// MCP server. This is yours to edit.
//
// Run:      npm start          (stdio transport)
// Inspect:  npm run inspect
//
// `hello` below only shows the shape of a tool: a name, a description, a zod
// schema for the inputs, and a handler. Delete it, keep it, or build whatever
// tools you think the agent needs. Put logic in your own modules and import it here.

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { RealClock } from "./clock.js";
import { FlakySender } from "./downstream.js";

export const server = new McpServer({ name: "notifications", version: "0.1.0" });

export const clock = new RealClock();
export const flakySend = new FlakySender({ clock }).send; // the unreliable downstream; see downstream.ts

server.tool(
  "hello",
  "Example tool. Greets someone by name.",
  { name: z.string() },
  async ({ name }) => ({ content: [{ type: "text", text: `Hello, ${name}!` }] }),
);

// Only start the stdio transport when run directly, so tests can import this file.
if (import.meta.url === `file://${process.argv[1]}`) {
  await server.connect(new StdioServerTransport());
}
