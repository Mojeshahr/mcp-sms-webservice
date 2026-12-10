import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
const built = fileURLToPath(new URL('../dist/index.js', import.meta.url));
function run(env: NodeJS.ProcessEnv = {}) {
  return new Promise<{ stdout: string; stderr: string; code: number | null }>((resolve, reject) => {
    const child = spawn(process.execPath, [built], { env: { ...process.env,
      PAYAM_RESAN_ENV: '', PAYAM_RESAN_READONLY: '', PAYAM_RESAN_MAX_MESSAGES: '1000', ...env }, stdio: 'pipe' });
    let stdout = '', stderr = '';
    child.stdout.on('data', chunk => stdout += String(chunk));
    child.stderr.on('data', chunk => stderr += String(chunk));
    child.on('error', reject); child.on('close', code => resolve({ stdout, stderr, code }));
    // Wait for initialization before requesting tools, and for tools before closing stdin.
    let buffer = '', initialized = false, listed = false;
    child.stdout.on('data', chunk => {
      buffer += String(chunk);
      while (buffer.includes('\n')) {
        const index = buffer.indexOf('\n');
        const line = buffer.slice(0, index); buffer = buffer.slice(index + 1);
        try {
          const response = JSON.parse(line);
          if (response.id === 1 && !initialized) {
            initialized = true;
            child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
            child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list' }) + '\n');
          }
          if (response.id === 2 && !listed) { listed = true; child.stdin.end(); }
        } catch { child.stdin.end(); }
      }
    });
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {
      protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'smoke', version: '1' } } }) + '\n');
    const timeout = setTimeout(() => { child.kill(); reject(new Error('stdio handshake timed out')); }, 10_000);
    child.on('close', () => clearTimeout(timeout));
  });
}
describe('real stdio process', () => {
  it.each([['', 26], ['1', 9]] as const)('registers V4 tools, read-only=%s', async (mode, count) => {
    const result = await run({ PAYAM_RESAN_READONLY: mode });
    expect(result.code).toBe(0);
    const messages = result.stdout.trim().split('\n').map(line => JSON.parse(line));
    expect(messages.every(message => message.jsonrpc === '2.0')).toBe(true);
    expect(messages.find(message => message.id === 2).result.tools).toHaveLength(count);
    expect(messages.find(message => message.id === 1).result.serverInfo.version).toBe('0.3.0');
    expect(result.stderr).toContain('V4');
    expect(result.stdout).not.toContain('سرور MCP پیام رسان V4');
  });
  it('invalid cap fails before connecting without a stack trace', async () => {
    const result = await run({ PAYAM_RESAN_MAX_MESSAGES: '-1' });
    expect(result.code).toBe(1); expect(result.stdout).toBe('');
    expect(result.stderr).toContain('PAYAM_RESAN_MAX_MESSAGES'); expect(result.stderr).not.toContain(' at ');
  });
  it('read-and-prepare mode does not depend on a sending cap', async () => {
    expect((await run({ PAYAM_RESAN_READONLY: '1', PAYAM_RESAN_MAX_MESSAGES: 'bad' })).code).toBe(0);
  });
});
