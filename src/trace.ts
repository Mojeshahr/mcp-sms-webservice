import { randomBytes } from 'node:crypto';
// Numeric strings, independent across processes and restarts. Never pass through Number.
export function nextTraceId(): string {
  return (randomBytes(8).readBigUInt64BE() & ((1n << 63n) - 1n)).toString();
}
