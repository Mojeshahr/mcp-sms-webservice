import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { ElicitRequestSchema, type CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { createServer } from '../src/server.js';
export async function connect(approval: boolean | 'decline' | 'cancel' | 'unsupported' | 'url-only' = 'unsupported') {
  const client = new Client({ name: 'test', version: '1' }, {
    capabilities: approval === 'unsupported' ? {} : approval === 'url-only'
      ? { elicitation: { url: {} } } : { elicitation: { form: {} } },
  });
  const approvals: unknown[] = [];
  if (approval !== 'unsupported' && approval !== 'url-only') client.setRequestHandler(ElicitRequestSchema, async request => {
    approvals.push(request.params);
    return typeof approval === 'boolean' ? { action: 'accept', content: { approve: approval } }
      : { action: approval };
  });
  const [a, b] = InMemoryTransport.createLinkedPair();
  const server = createServer();
  await Promise.all([client.connect(a), server.connect(b)]);
  return { client, approvals,
    call: (name: string, args: Record<string, unknown> = {}) => client.callTool({ name, arguments: args }) as Promise<CallToolResult>,
    close: async () => { await client.close(); await server.close(); },
  };
}
export function json(answer: CallToolResult): Record<string, any> {
  const first = answer.content[0];
  if (first?.type !== 'text') throw new Error('No text result');
  try { return JSON.parse(first.text); } catch { throw new Error(first.text); }
}
export const envelope = (result: unknown) => new Response(JSON.stringify({ success: true,
  errorCode: null, error: null, moreInfo: null, result }));
export const failure = (errorCode: number) => new Response(JSON.stringify({ success: false,
  errorCode, error: 'رد درخواست', moreInfo: 'جزئیات سقف', result: null }));
