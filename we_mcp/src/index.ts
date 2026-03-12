import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { readdir, readFile } from "fs/promises";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, "..", "data");

const server = new McpServer({
  name: "we-mcp",
  version: "1.0.0",
});

server.registerTool(
  "list_record_ids",
  {
    description:
      "List the IDs of all records across all ingested JSON files in the data directory. Returns each file name alongside its record IDs.",
    inputSchema: {},
  },
  async () => {
    const files = (await readdir(DATA_DIR)).filter((f) => f.endsWith(".json"));

    if (files.length === 0) {
      return { content: [{ type: "text", text: "No JSON files found in data directory." }] };
    }

    const lines: string[] = [];

    for (const file of files) {
      const raw = await readFile(join(DATA_DIR, file), "utf-8");
      const parsed: unknown = JSON.parse(raw);

      const records = Array.isArray(parsed) ? parsed : [parsed];
      const ids = records
        .map((r) => (r && typeof r === "object" && "id" in r ? String((r as Record<string, unknown>).id) : null))
        .filter((id): id is string => id !== null);

      lines.push(`${file}: ${ids.length} record(s)`);
      ids.forEach((id) => lines.push(`  - ${id}`));
    }

    return { content: [{ type: "text", text: lines.join("\n") }] };
  }
);

server.registerTool(
  "get_record_schema",
  {
    description:
      "Returns the schema of records in the data directory, listing each field name and its value type. Merges fields across all records and files to produce a complete schema.",
    inputSchema: {},
  },
  async () => {
    const files = (await readdir(DATA_DIR)).filter((f) => f.endsWith(".json"));

    if (files.length === 0) {
      return { content: [{ type: "text", text: "No JSON files found in data directory." }] };
    }

    const schema: Record<string, Set<string>> = {};

    function getType(value: unknown): string {
      if (value === null) return "null";
      if (Array.isArray(value)) return "array";
      if (typeof value === "object") return "object";
      return typeof value;
    }

    for (const file of files) {
      const raw = await readFile(join(DATA_DIR, file), "utf-8");
      const parsed: unknown = JSON.parse(raw);
      const records = Array.isArray(parsed) ? parsed : [parsed];

      for (const record of records) {
        if (record && typeof record === "object" && !Array.isArray(record)) {
          for (const [key, value] of Object.entries(record as Record<string, unknown>)) {
            if (!schema[key]) schema[key] = new Set();
            schema[key].add(getType(value));
          }
        }
      }
    }

    const lines = Object.entries(schema).map(
      ([field, types]) => `  ${field}: ${[...types].join(" | ")}`
    );

    return { content: [{ type: "text", text: `Schema:\n${lines.join("\n")}` }] };
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("WE MCP server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
