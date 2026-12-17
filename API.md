# CSV Compare reference

Run `node cli.mjs csvdiff < examples/csvdiff.json` from this checkout. Send a UTF-8 JSON object to stdin. Exit code 0 indicates a valid result, 1 indicates invalid data and 2 indicates a usage error. Maximum 512 KiB per string and 2 MiB per request line.

| Tool | Required fields | Result |
|---|---|---|
| `csvdiff` | `before`, `after`, `key` | Complete counts, up to 50 event references and a truncation flag |

**CSV comparison.** Optionally pass `ignoreColumns` as a JSON string containing an array of distinct, exact non-key headers, such as `"[\"updated_at\"]"`. Omit it to compare everything. Keep at least one non-key field when skipping columns. The result includes ignoredColumnCount and counts.ignored when exclusions are active. Matched rows differing only in those fields are ignored, distinct from unchanged. Mixed changes count as changed. Ignored events come last. Supply the same set of unique, trimmed, case-sensitive headers in any order. Maximum 128 columns, 128 characters per header or key name, 20,000 records and 16,384 characters per field. Keys are trimmed and case-sensitive. For a single key omit `secondKey`. When provided, it must name a different column present in both snapshots. Matching and duplicate checks then use the entire pair, preserving leading zeros and component boundaries. A blank value in either key column marks that row as blank. Changing a key can produce a removal and addition. Non-key values are compared as text after line-ending normalization. Duplicate counts include every repeated row on its own side. A single row opposite duplicates is ambiguous. Blank keys are separate. None of these are paired. Event references use one-based logical record numbers including the header and ignored empty lines. A quoted multiline field stays in one record. If truncated is true, some event details have been omitted. Counts remain complete.

## Stdio MCP

Configure the client to start the server using an absolute path. For clients using an mcpServers object, adapt this example.

```json
{
  "mcpServers": {
    "csvdiff": {
      "command": "node",
      "args": ["/absolute/path/to/server.mjs"]
    }
  }
}
```

For Codex TOML configuration, use the equivalent entry.

```toml
[mcp_servers.csvdiff]
command = "node"
args = ["/absolute/path/to/server.mjs"]
```

The client sends newline-delimited JSON-RPC 2.0 over stdio. Initialize, send notifications/initialized, then use tools/list and tools/call. The server supports ping and a read-only tool subset for 2025-11-25, 2025-06-18, 2025-03-26 and 2024-11-05. Send one message per line. Tool names and arguments match the CLI. Results use text content with serialized JSON and include structuredContent for 2025-06-18 and later. Check isError before consuming a result.

Inputs stay in memory. Use only authorized, non-sensitive test data with agents and keep credentials out of requests.
