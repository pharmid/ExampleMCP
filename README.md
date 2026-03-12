# MCP Server Integration Example

This shows how to include a local MCP server into your project.

## Setup

1. (Optional) For now, copy over `we_mcp` and `.mcp.json` in your target project. This is if you want to use this in another project.

## Querying

Claude Code will automatically recognize `.mcp.json` when you start Claude Code in this project. It will ask if you would like to connect to the MCP server at start up. You can verify if it's connected by running `/mcp`. It should be at the top of your list.

There are two Tools you can try in this project:

1. list_record_ids: "List the IDs of all records across all ingested JSON files in the data directory. Returns each file name alongside its record IDs."
2. get_record_schema: "Returns the schema of records in the data directory, listing each field name and its value type. Merges fields across all records and files to produce a complete schema."

These Tools have explicit command names or sentiments that can be used as vectors to encourage Claude to access the data. If we improve these sentiments and command names then we can greatly improve Claude's implicit ability to access the data.

## Modifying MCP Server

See `we_mcp/README.md` for more information. You will need to rebuild the server if you modify it.
