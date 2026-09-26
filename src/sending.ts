// چیزهایی که هر شش ابزار ارسال لازم دارند.
//
// هدف این فایل یک چیز است: هیچ ابزاری نتواند یکی از این مراحل را از قلم
// بیندازد. همان درسی که هشدار سندباکس داد؛ وقتی کار به خود ابزارها سپرده
// شد، ابزارهای خواندنی از قلم افتادند.

import { z } from "zod";

import { ConfigurationError, chosenServer, serverLabel } from "./client.js";
import { defaultSender } from "./config.js";
import { normalizeSender } from "./numbers.js";
import { remaining, reserve, spentSoFar } from "./budget.js";
import { planned } from "./reply.js";
import { nextTraceId } from "./trace.js";

/**
 * شِمای خط فرستنده.
 *
 * اگر PAYAM_RESAN_SENDER گذاشته شده باشد این پارامتر اختیاری می‌شود، وگرنه
 * لازم می‌ماند. شِما در زمان ثبت ابزار ساخته می‌شود، پس مدل دقیقاً همان
 * چیزی را می‌بیند که این نصب واقعاً می‌خواهد و لازم نیست حدس بزند.
 */
export function senderField(what: string) {
  const preset = defaultSender();
  const field = z.string().min(1);

  return preset === undefined
    ? field.describe(`${what} فهرست را AccountInfo می‌دهد.`)
    : field
        .optional()
        .describe(
          `${what} اگر ندهید، خط پیش‌فرض این نصب به کار می‌رود: ${preset}`,
        );
}

/**
 * خط فرستنده‌ای که باید واقعاً به سرویس برود.
 *
 * نبودن هر دو، خطای پیکربندی است نه خطای سرویس. بدون این، سرویس فقط
 * «فرستنده نامعتبر» می‌دهد و کاربر دنبال ایراد در جای اشتباه می‌گردد.
 */
export function resolveSender(given: string | undefined): string {
  const chosen = given ?? defaultSender();
  if (chosen === undefined) {
    throw new ConfigurationError(
      "خط فرستنده داده نشده و PAYAM_RESAN_SENDER هم در تنظیمات کلاینت نیست. " +
        "یکی از خطوط فعال حساب را بدهید؛ فهرست را AccountInfo می‌دهد.",
    );
  }
  return normalizeSender(chosen);
}

/** شناسه پی‌گیری این گیرنده: همان که داده شده، یا یکی که خودمان می‌سازیم. */
export function traceIdFor(given: string | undefined): {
  value: string;
  mint: boolean;
} {
  return given === undefined
    ? { value: nextTraceId(), mint: true }
    : { value: given, mint: false };
}

/**
 * پیش از هر تماسی: بودجه را رزرو کن.
 *
 * رد شدن اینجا اتفاق می‌افتد، پیش از شبکه، پس هیچ پیامکی نمی‌رود و هیچ
 * اعتباری مصرف نمی‌شود.
 */
export function spend(count: number): void {
  reserve(count);
}

/** گزارش بودجه که به هر پاسخ ارسال می‌چسبد. */
export function budgetLine(): Record<string, unknown> {
  return { budget: { sent: spentSoFar(), remaining: remaining() } };
}

/**
 * پاسخ dryRun: هر چیزی که ارسال واقعی می‌کرد، بدون تماس شبکه.
 *
 * سندباکس جای این را نمی‌گیرد. سندباکس هم یک تماس شبکه است، هم شناسه
 * ساختگی می‌دهد، و هم بودجه را درگیر نمی‌کند. اینجا هیچ‌کدام اتفاق نمی‌افتد.
 */
export function dryRunReport(detail: Record<string, unknown>) {
  return planned({
    dryRun: true,
    // پیش‌نمایشی که نگوید برای کدام سرور است، نیمی از کارش را نکرده: کاربر
    // باید بداند ارسال واقعی پیامک می‌فرستد یا به سندباکس می‌رود.
    server: serverLabel[chosenServer()],
    note:
      "هیچ چیزی فرستاده نشد و هیچ اعتباری مصرف نشد. این فقط نشان می‌دهد ارسال " +
      "واقعی چه شکلی می‌بود. برای فرستادن، همین فراخوان را بدون dryRun تکرار " +
      "کنید.",
    ...detail,
    ...budgetLine(),
  });
}
