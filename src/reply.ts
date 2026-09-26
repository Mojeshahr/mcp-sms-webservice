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

// موفقیت هم متن می‌دهد هم structuredContent، و هر دو از یک شیء ساخته می‌شوند
// تا نتوانند از هم دور بیفتند. شکست فقط متن می‌دهد: پروتکل نتیجه‌های isError
// را از اعتبارسنجی شِمای خروجی معاف می‌کند، و شکل خطا با شکل موفقیت یکی نیست.
function block(
  payload: Record<string, unknown>,
  isError: boolean,
): CallToolResult {
  return {
    content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
    ...(isError ? { isError: true } : { structuredContent: payload }),
  };
}

// هشدار سندباکس اینجا ساخته می‌شود، نه در ابزارها. اولین بار که این کار به
// خود ابزارها سپرده شد، ابزارهای خواندنی از قلم افتادند و مدل اعتبار ساختگی
// سندباکس را به‌عنوان اعتبار واقعی حساب گزارش کرد. حالا هیچ ابزاری نمی‌تواند
// فراموشش کند.
function sandboxWarning(sent: boolean): string {
  return sent
    ? "این ارسال روی سرور آزمایشی انجام شد. هیچ پیامکی به دست هیچ گیرنده‌ای " +
        "نرسید و اعتباری مصرف نشد. شناسه‌های این پاسخ هم ساختگی‌اند. برای ارسال " +
        "واقعی باید PAYAM_RESAN_ENV=production در تنظیمات کلاینت گذاشته شود."
    : "این پاسخ از سرور آزمایشی آمده و همه مقادیرش ساختگی‌اند: اعتبار، خطوط، " +
        "شناسه‌ها و وضعیت‌ها هیچ‌کدام به حساب واقعی ربطی ندارند و نباید به کاربر " +
        "به‌عنوان وضعیت حسابش گزارش شوند. برای دیدن داده واقعی باید " +
        "PAYAM_RESAN_ENV=production در تنظیمات کلاینت گذاشته شود.";
}

// هر پاسخ می‌گوید روی کدام سرور اجرا شده، و هشدار پیش از داده می‌آید تا مدل
// پیش از خواندن عددها بداند با چه چیزی طرف است.
function answered(
  server: ServerName,
  payload: Record<string, unknown>,
  sent: boolean,
): CallToolResult {
  return block(
    {
      ...(server === "sandbox" ? { warning: sandboxWarning(sent) } : {}),
      server: serverLabel[server],
      ...payload,
    },
    false,
  );
}

/**
 * پاسخ یک ارسال آزمایشی.
 *
 * هیچ‌وقت از سرور نمی‌آید، پس نه هشدار سندباکس دارد و نه فیلد server: روی هر
 * دو سرور یک چیز است، چون اصلاً تماسی گرفته نشده.
 */
export function planned(payload: Record<string, unknown>): CallToolResult {
  return block(payload, false);
}

// پاسخ ابزارهای خواندنی.
export function done(
  server: ServerName,
  payload: Record<string, unknown>,
): CallToolResult {
  return answered(server, payload, false);
}

// پاسخ ابزارهایی که ارسال می‌کنند. جدا بودنشان برای همان یک جمله هشدار است.
export function doneSent(
  server: ServerName,
  payload: Record<string, unknown>,
): CallToolResult {
  return answered(server, payload, true);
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
