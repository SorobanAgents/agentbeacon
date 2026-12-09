#!/usr/bin/env node
/**
 * AgentBeacon Standalone MCP STDIO Server (JSON-RPC 2.0)
 * Exposes agentbeacon_broadcast and agentbeacon_tune tools for Cursor, Claude Desktop, and Windsurf.
 */

import * as readline from "node:readline";
import { AgentBeaconCore } from "../engine/beacon-core.js";
import { FrequencyHarmonic } from "../types/index.js";

const VALID_FREQUENCIES: FrequencyHarmonic[] = [432, 528, 639, 741, 852, 888, 963];

export interface JsonRpcRequest {
  jsonrpc: "2.0";
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}

export interface JsonRpcResponse {
  jsonrpc: "2.0";
  id: string | number | null;
  result?: unknown;
  error?: { code: number; message: string };
}

export class AgentBeaconMcpServer {
  private core: AgentBeaconCore;

  constructor(core?: AgentBeaconCore) {
    this.core = core || new AgentBeaconCore();
  }

  public handleRequest(req: JsonRpcRequest): JsonRpcResponse {
    const id = req.id ?? null;

    if (req.method === "initialize") {
      return {
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: "2024-11-05",
          serverInfo: { name: "agentbeacon-mcp", version: "0.1.0" },
          capabilities: { tools: {} },
        },
      };
    }

    if (req.method === "tools/list") {
      return {
        jsonrpc: "2.0",
        id,
        result: {
          tools: [
            {
              name: "agentbeacon_broadcast",
              description: "Generate and broadcast the current AgentBeacon A2A discovery card.",
              inputSchema: {
                type: "object",
                properties: {
                  publicKey: { type: "string", description: "Optional Stellar public key override" },
                },
              },
            },
            {
              name: "agentbeacon_tune",
              description: "Tune the AgentBeacon harmonic frequency (432, 528, 639, 741, 852, 888, or 963 Hz).",
              inputSchema: {
                type: "object",
                properties: {
                  frequencyHz: { type: "number", enum: VALID_FREQUENCIES },
                },
                required: ["frequencyHz"],
              },
            },
          ],
        },
      };
    }

    if (req.method === "tools/call") {
      const name = String(req.params?.name ?? "");
      const args = (req.params?.arguments ?? {}) as Record<string, unknown>;

      if (name === "agentbeacon_broadcast") {
        const pk = typeof args.publicKey === "string" && args.publicKey.length > 0 ? args.publicKey : undefined;
        const active = pk ? new AgentBeaconCore(pk, this.core.generateBeaconCard().frequencyHz) : this.core;
        const card = active.generateBeaconCard();
        return {
          jsonrpc: "2.0",
          id,
          result: {
            content: [{ type: "text", text: JSON.stringify(card) }],
            structuredContent: card,
          },
        };
      }

      if (name === "agentbeacon_tune") {
        const freq = Number(args.frequencyHz) as FrequencyHarmonic;
        if (!VALID_FREQUENCIES.includes(freq)) {
          return {
            jsonrpc: "2.0",
            id,
            error: { code: -32602, message: `Invalid frequencyHz: ${args.frequencyHz}. Must be one of ${VALID_FREQUENCIES.join(", ")}` },
          };
        }
        const prev = this.core.generateBeaconCard();
        this.core = new AgentBeaconCore(prev.agentPublicKey, freq);
        const tuned = this.core.generateBeaconCard();
        return {
          jsonrpc: "2.0",
          id,
          result: {
            content: [{ type: "text", text: JSON.stringify(tuned) }],
            structuredContent: tuned,
          },
        };
      }

      return {
        jsonrpc: "2.0",
        id,
        error: { code: -32601, message: `Unknown tool: ${name}` },
      };
    }

    return {
      jsonrpc: "2.0",
      id,
      error: { code: -32601, message: `Method not found: ${req.method}` },
    };
  }
}

if (typeof process !== "undefined" && process.argv[1]?.endsWith("mcp-stdio.js")) {
  const server = new AgentBeaconMcpServer();
  const rl = readline.createInterface({ input: process.stdin, terminal: false });
  rl.on("line", (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const req = JSON.parse(trimmed) as JsonRpcRequest;
      const resp = server.handleRequest(req);
      process.stdout.write(JSON.stringify(resp) + "
");
    } catch {
      process.stdout.write(
        JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }) + "
"
      );
    }
  });
}
