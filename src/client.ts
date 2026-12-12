import { version } from './version.js';
export class ConfigurationError extends Error {}
export const servers = {
  sandbox: 'https://www.payam-resan.com/uapi/v4/sandbox',
  production: 'https://www.payam-resan.com/uapi/v4',
} as const;
export type ServerName = keyof typeof servers;
export const serverLabel = { sandbox: 'آزمایشی', production: 'عملیاتی' };
export function chosenServer(): ServerName {
  return process.env['PAYAM_RESAN_ENV'] === 'production' ? 'production' : 'sandbox';
}
export function apiKey(): string {
  const key = process.env['PAYAM_RESAN_API_KEY']?.trim();
  if (!key) throw new ConfigurationError('PAYAM_RESAN_API_KEY را در تنظیمات کلاینت قرار دهید، نه در گفتگو.');
  return key;
}
export type Answer = {
  ok: boolean; server: ServerName; result: unknown; code: number | null;
  message: string | null; moreInfo: string | null; httpStatus: number | null;
  retryAfter: string | null; uncertain: boolean;
};
export async function call(path: string, body: Record<string, unknown> = {},
  verb: 'GET' | 'POST' = 'POST', signal?: AbortSignal): Promise<Answer> {
  const server = chosenServer();
  if (server === 'sandbox' && path === 'SendMultiple') {
    throw new ConfigurationError('SendMultiple در سندباکس نسخه ۴ ارائه نمی‌شود. به production تغییر خودکار داده نمی‌شود. dryRun قابل استفاده است.');
  }
  const key = apiKey();
  let url = `${servers[server]}/${path}`;
  if (verb === 'GET') {
    const query = new URLSearchParams({ ApiKey: key });
    for (const [name, value] of Object.entries(body)) {
      if (value !== undefined && value !== null) query.set(name, String(value));
    }
    url += `?${query}`;
  }
  const base: Answer = { ok: false, server, result: null, code: null, message: null,
    moreInfo: null, httpStatus: null, retryAfter: null, uncertain: true };
  try {
    const response = await fetch(url, {
      method: verb,
      headers: { 'user-agent': `payam-resan-mcp/${version}`, 'source-app': 'payam-resan-mcp',
        ...(verb === 'POST' ? { 'content-type': 'application/json' } : {}) },
      ...(verb === 'POST' ? { body: JSON.stringify({ ...body, apiKey: key }) } : {}),
      signal: AbortSignal.any([AbortSignal.timeout(30_000), ...(signal ? [signal] : [])]),
    });
    base.httpStatus = response.status;
    base.retryAfter = response.headers.get('retry-after');
    // Body-reading failures/timeouts belong to the same uncertainty boundary.
    const raw: unknown = JSON.parse(await response.text());
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return { ...base, message: 'پاکت پاسخ نسخه ۴ معتبر نیست.' };
    }
    const envelope = raw as Record<string, unknown>;
    if (typeof envelope['success'] !== 'boolean' ||
        !['errorCode', 'error', 'moreInfo', 'result'].every(key => Object.hasOwn(envelope, key))) {
      return { ...base, message: `پاسخ HTTP ${response.status} یا پاکت نسخه ۴ نامعتبر است.` };
    }
    if (envelope['success'] === true) {
      if (!response.ok) {
        return { ...base, message: `پاسخ HTTP ${response.status} با پاکت موفق سازگار نیست.` };
      }
      if (envelope['errorCode'] !== null || envelope['error'] !== null ||
          (envelope['moreInfo'] !== null && typeof envelope['moreInfo'] !== 'string')) {
        return { ...base, message: 'پاکت موفق نسخه ۴ معتبر نیست.' };
      }
      return { ...base, ok: true, result: envelope['result'],
        moreInfo: envelope['moreInfo'] as string | null, uncertain: false };
    }
    const code = typeof envelope['errorCode'] === 'number' ? envelope['errorCode'] : null;
    const validFailure = code !== null && Number.isInteger(code) &&
      (envelope['error'] === null || typeof envelope['error'] === 'string') &&
      (envelope['moreInfo'] === null || typeof envelope['moreInfo'] === 'string') &&
      envelope['result'] === null;
    const rejected = validFailure && ((code >= 1 && code <= 6) || (code >= 8 && code <= 24));
    // Keep diagnostics from a valid failure envelope even on HTTP errors, but
    // don't infer a definite rejection from malformed data or an HTTP error.
    return { ...base, code, uncertain: !response.ok || !rejected,
      message: typeof envelope['error'] === 'string' ? envelope['error'] : 'درخواست ناموفق بود.',
      moreInfo: typeof envelope['moreInfo'] === 'string' ? envelope['moreInfo'] : null };
  } catch {
    // Fetch exceptions can contain GET URLs with credentials/OTP. Never echo them.
    return { ...base, message: 'درخواست کامل نشد یا پاسخ JSON معتبر نبود. نتیجه ممکن است نامشخص باشد؛ خودکار تکرار نکنید.' };
  }
}
