// نرمال‌سازی شماره.
//
// سرویس شماره را بدون صفر ابتدایی می‌خواهد، یعنی 9121112222، و با کد کشور هم
// می‌پذیرد. ولی آدم‌ها 09121112222 و +989121112222 و 0912 111 2222 می‌نویسند و
// اعداد را هم فارسی تایپ می‌کنند. اگر همان‌طور که رسیده فرستاده شود، سرویس
// خطای شماره نامعتبر می‌دهد و کسی نمی‌فهمد چرا.

import { ConfigurationError } from "./client.js";

const persianDigits = /[۰-۹]/g;
const arabicDigits = /[٠-٩]/g;

export function toLatinDigits(value: string): string {
  return value
    .replace(persianDigits, (digit) =>
      String(digit.charCodeAt(0) - 0x06f0),
    )
    .replace(arabicDigits, (digit) => String(digit.charCodeAt(0) - 0x0660));
}

// شماره گیرنده. خروجی همیشه شکل ده‌رقمی است که سرویس می‌خواهد.
export function normalizeRecipient(given: string): string {
  let digits = toLatinDigits(given)
    .replace(/[\s\-().]/g, "")
    .replace(/^\+/, "");

  if (digits.startsWith("00")) digits = digits.slice(2);
  if (/^98\d{10}$/.test(digits)) digits = digits.slice(2);
  if (/^0\d{10}$/.test(digits)) digits = digits.slice(1);

  if (!/^9\d{9}$/.test(digits)) {
    throw new ConfigurationError(
      `شماره ${given} شکل شماره موبایل ایران را ندارد. ` +
        "پذیرفته می‌شود: 9121112222 یا 09121112222 یا 989121112222.",
    );
  }

  return digits;
}

// خط فرستنده. شکل ثابتی ندارد و از حسابی به حساب دیگر فرق می‌کند، پس فقط
// رقم‌ها تمیز می‌شوند. فهرست خطوط مجاز را GetAccountInfo می‌دهد.
export function normalizeSender(given: string): string {
  const digits = toLatinDigits(given).replace(/[\s\-().]/g, "");

  if (!/^\d{1,15}$/.test(digits)) {
    throw new ConfigurationError(
      `خط فرستنده ${given} فقط باید رقم باشد. خطوط حساب را با GetAccountInfo ببینید.`,
    );
  }

  return digits;
}

// آنچه در پاسخ به مدل گفته می‌شود: فقط شماره‌هایی که واقعاً عوض شده‌اند.
export function changes(
  given: readonly string[],
  sent: readonly string[],
): Array<{ given: string; sent: string }> {
  const moved: Array<{ given: string; sent: string }> = [];
  given.forEach((value, index) => {
    const after = sent[index];
    if (after !== undefined && after !== value) {
      moved.push({ given: value, sent: after });
    }
  });
  return moved;
}
