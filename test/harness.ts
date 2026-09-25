// بستر آزمون ابزارها.
//
// ابزارها از راه خود پروتکل صدا زده می‌شوند، نه با فراخوانی مستقیم تابع. این‌طور
// اعتبارسنجی ورودی و شکل CallToolResult و هر کاری که SDK در میانه می‌کند هم
// آزموده می‌شود، نه فقط بدنه ابزار.

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";

import { createServer } from "../src/server.js";

export interface Harness {
  readonly client: Client;
  call(name: string, args?: Record<string, unknown>): Promise<CallToolResult>;
  /** بدنه پاسخ ابزار، که همیشه یک شیء JSON در یک بلوک متنی است. */
  json(name: string, args?: Record<string, unknown>): Promise<unknown>;
  close(): Promise<void>;
}

export async function connect(): Promise<Harness> {
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  const server = createServer();
  const client = new Client({ name: "test", version: "0.0.0" });

  await Promise.all([server.connect(serverSide), client.connect(clientSide)]);

  async function call(name: string, args: Record<string, unknown> = {}) {
    return (await client.callTool({
      name,
      arguments: args,
    })) as CallToolResult;
  }

  return {
    client,
    call,
    async json(name, args) {
      const answer = await call(name, args);
      const first = answer.content[0];
      if (first?.type !== "text") {
        throw new Error(`پاسخ ${name} بلوک متنی ندارد.`);
      }
      return JSON.parse(first.text);
    },
    async close() {
      await client.close();
      await server.close();
    },
  };
}

/** پاسخ موفق سرویس، با همان پاکتی که وب‌سرویس می‌دهد. */
export function envelope(result: unknown): Response {
  return new Response(JSON.stringify({ Success: true, Result: result }));
}

/** شکست سرویس، که باز هم با کد ۲۰۰ می‌آید. */
export function failure(code: number, message: string | null = null): Response {
  return new Response(
    JSON.stringify({ Success: false, ErrorCode: code, Error: message }),
  );
}
