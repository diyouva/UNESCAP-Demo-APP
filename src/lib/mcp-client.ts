/**
 * Minimal MCP Streamable HTTP client.
 * Calls the MCP server directly from the browser (CORS is enabled on the server).
 */

const MCP_URL = import.meta.env.VITE_MCP_SERVER_URL ?? "http://localhost:8000/mcp";

const SSE_HEADERS: HeadersInit = {
  "Content-Type": "application/json",
  Accept: "application/json, text/event-stream",
};

/** Parse an SSE text body and return the first `data:` payload as parsed JSON. */
function parseSSE(text: string): unknown {
  for (const line of text.split("\n")) {
    if (line.startsWith("data: ")) {
      return JSON.parse(line.slice(6));
    }
  }
  throw new Error("No data line found in SSE response");
}

interface MCPToolResult {
  result?: { content?: { text: string }[] };
  error?: { message?: string };
}

/**
 * Open an MCP session, call classify_regulation, and return the parsed result.
 */
export async function classifyRegulation(
  regulationJson: string,
  regulationTitle: string
): Promise<unknown> {
  // 1. Initialize
  const initRes = await fetch(MCP_URL, {
    method: "POST",
    headers: SSE_HEADERS,
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: {
        protocolVersion: "2025-03-26",
        capabilities: {},
        clientInfo: { name: "rdtii-demo", version: "0.1.0" },
      },
    }),
  });

  const sessionId = initRes.headers.get("mcp-session-id");
  await initRes.text(); // consume

  if (!sessionId) throw new Error("Failed to establish MCP session");

  // 2. Send initialized notification
  await fetch(MCP_URL, {
    method: "POST",
    headers: { ...SSE_HEADERS, "mcp-session-id": sessionId },
    body: JSON.stringify({
      jsonrpc: "2.0",
      method: "notifications/initialized",
    }),
  });

  // 3. Call tool
  const toolRes = await fetch(MCP_URL, {
    method: "POST",
    headers: { ...SSE_HEADERS, "mcp-session-id": sessionId },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 2,
      method: "tools/call",
      params: {
        name: "classify_regulation",
        arguments: {
          regulation_json: regulationJson,
          regulation_title: regulationTitle,
        },
      },
    }),
  });

  const toolText = await toolRes.text();
  const data = parseSSE(toolText) as MCPToolResult;

  if (data.error) throw new Error(data.error.message ?? "MCP tool error");
  if (!data.result?.content?.[0]?.text) throw new Error("Empty MCP result");

  return JSON.parse(data.result.content[0].text);
}
