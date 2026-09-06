// شکل پاسخی که ابزارها به مدل می‌دهند.
//
// هر پاسخ یک شیء JSON است با نام فیلدهای خود سرویس، به‌علاوه فیلدهایی که ما
// اضافه می‌کنیم و با حرف کوچک شروع می‌شوند. این‌طور کسی که صفحه مرجع را باز
// کرده همان نام‌ها را می‌بیند، و چیزی که ما افزوده‌ایم هم قابل تشخیص است.

import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";

import {
  ConfigurationError,
  serverLabel,
  type Failed,
  type ServerName,
} from "./client.js";

function block(payload: unknown, isError: boolean): CallToolResult {
  return {
    content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
    ...(isError ? { isError: true } : {}),
  };
}

// هر پاسخ می‌گوید روی کدام سرور اجرا شده. بدون این، کاربری که روی سندباکس
// است منتظر پیامکی می‌ماند که هرگز قرار نبوده برود.
export function done(
  server: ServerName,
  payload: Record<string, unknown>,
): CallToolResult {
  return block({ server: serverLabel[server], ...payload }, false);
}

// روی سندباکس هیچ پیامکی نمی‌رود. اگر پاسخ این را نگوید، کاربر تازه‌کار
// منتظر پیامکی می‌ماند که هرگز قرار نبوده برود و فکر می‌کند سرویس خراب است.
export function sandboxNote(server: ServerName): Record<string, string> {
  return server === "sandbox"
    ? {
        note:
          "روی سرور آزمایشی اجرا شد. هیچ پیامکی ارسال نشد و اعتباری مصرف نشد. " +
          "برای ارسال واقعی PAYAM_RESAN_ENV=production را در تنظیمات کلاینت بگذارید.",
      }
    : {};
}

export function failed(
  answer: Failed,
  extra: Record<string, unknown> = {},
): CallToolResult {
  return block(
    {
      server: serverLabel[answer.server],
      ...extra,
      ok: false,
      ErrorCode: answer.code,
      Error: answer.message,
      ...(answer.detail
        ? {
            name: answer.detail.name,
            cause: answer.detail.cause,
            action: answer.detail.action,
            retry: answer.detail.retry,
          }
        : {}),
    },
    true,
  );
}

// خطایی که پیش از رسیدن به شبکه گرفته شده: کلید نیست، یا ورودی قابل ارسال
// نیست. مدل باید همان‌قدر جدی بگیردش که خطای خود سرویس را.
export function refused(message: string): CallToolResult {
  return block({ ok: false, Error: message }, true);
}

// نبودن کلید و ورودی غیرقابل ارسال، خطای پیکربندی‌اند نه خرابی سرور. اگر
// استثنا بالا برود کلاینت فقط یک شکست بی‌شرح می‌بیند، پس اینجا به پاسخ
// خواندنی تبدیل می‌شود. هر استثنای دیگری عمداً رد می‌شود تا پنهان نماند.
export async function guarded(
  work: () => Promise<CallToolResult>,
): Promise<CallToolResult> {
  try {
    return await work();
  } catch (reason) {
    if (reason instanceof ConfigurationError) return refused(reason.message);
    throw reason;
  }
}
