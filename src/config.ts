// تنظیماتی که کلاینت MCP در محیط سرور می‌گذارد.
//
// هر متغیر اینجا یک بار خوانده و معنا می‌شود، تا در ابزارها فقط نتیجه دیده
// شود. کلید و انتخاب سرور در client.ts می‌مانند، چون آنجا مصرف می‌شوند.

import { ConfigurationError } from "./client.js";

/**
 * حالت فقط‌خواندنی. با این، شش ابزار ارسال اصلاً ثبت نمی‌شوند و در فهرست
 * ابزارهای مدل نمی‌آیند. پنهان کردن بهتر از رد کردن است: ابزاری که در فهرست
 * نیست، مدل وسوسه نمی‌شود صدایش بزند و بعد خطا بگیرد.
 *
 * پیش‌فرض خاموش است، پس کسی که چیزی تنظیم نکرده همان رفتار قبلی را می‌بیند.
 */
export function readOnly(): boolean {
  const value = process.env["PAYAM_RESAN_READONLY"]?.trim().toLowerCase();
  return value === "1" || value === "true" || value === "yes";
}

/**
 * خط فرستنده پیش‌فرض. اگر گذاشته شده باشد، پارامتر sender در ابزارهای ارسال
 * اختیاری می‌شود و نبودنش یعنی همین خط. اگر گذاشته نشده باشد، هر ارسالی
 * خودش باید خط را بگوید و مدل حق ندارد خطی از خودش فرض کند.
 */
export function defaultSender(): string | undefined {
  const value = process.env["PAYAM_RESAN_SENDER"]?.trim();
  return value ? value : undefined;
}

/** کف بودجه: بزرگ‌ترین تعداد گیرنده‌ای که یک فراخوان مشروع می‌تواند داشته باشد. */
export const mostInOneCall = 99;

/** بودجه پیش‌فرض، حدود ده فراخوان پر. */
const defaultBudget = 1000;

/**
 * سقف کل پیامکی که این فرایند می‌فرستد.
 *
 * واحد عمداً پیامک است، نه فراخوان. آنچه باید بسته شود اعتبار کاربر است، و
 * یک فراخوان SendBulk تا نود و نه پیامک است. سقف برحسب فراخوان، خسارت را
 * نود و نه برابر دست‌کم می‌گیرد.
 *
 * کف مجاز، همان بیشینه یک فراخوان است. سقف کمتر از آن یعنی سروری که یک تماس
 * درست را هم نمی‌تواند انجام دهد، و چنین تنظیمی تقریباً همیشه اشتباه است.
 */
export function maxMessages(): number {
  const raw = process.env["PAYAM_RESAN_MAX_MESSAGES"]?.trim();
  if (!raw) return defaultBudget;

  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value < mostInOneCall) {
    throw new ConfigurationError(
      `PAYAM_RESAN_MAX_MESSAGES باید عددی صحیح و دست‌کم ${mostInOneCall} باشد، ` +
        `چون یک فراخوان ارسال تا ${mostInOneCall} گیرنده دارد و سقف کمتر از آن ` +
        `هر ارسالی را رد می‌کند. مقدار داده‌شده: ${raw}`,
    );
  }
  return value;
}
