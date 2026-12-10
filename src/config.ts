import { ConfigurationError } from './client.js';
export function readOnly(): boolean {
  return ['1', 'true', 'yes'].includes(process.env['PAYAM_RESAN_READONLY']?.trim().toLowerCase() ?? '');
}
export function defaultSender(): string | undefined {
  return process.env['PAYAM_RESAN_SENDER']?.trim() || undefined;
}
export function maxMessages(): number {
  const raw = process.env['PAYAM_RESAN_MAX_MESSAGES']?.trim();
  if (!raw) return 1000;
  const cap = Number(raw);
  if (!Number.isSafeInteger(cap) || cap < 0) {
    throw new ConfigurationError('PAYAM_RESAN_MAX_MESSAGES باید یک عدد صحیح نامنفی باشد.');
  }
  return cap;
}
