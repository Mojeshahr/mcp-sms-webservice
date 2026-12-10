import { ConfigurationError } from './client.js';
import { maxMessages } from './config.js';
// Process-local recipient-message reservations, not parts, pulses or money.
let spent = 0;
export const spentSoFar = () => spent;
export const remaining = () => Math.max(0, maxMessages() - spent);
export function reserve(count) {
    if (!Number.isSafeInteger(count) || count < 0)
        throw new ConfigurationError('تعداد رزرو بودجه باید عدد صحیح نامنفی باشد.');
    const cap = maxMessages();
    const left = Math.max(0, cap - spent);
    if (count > left)
        throw new ConfigurationError(left === 0
            ? `بودجه این فرایند تمام شده: ${spent} از ${cap}. تکرار ارسال مجاز نیست؛ ادامه نیازمند تصمیم کاربر است.`
            : `این فراخوان ${count} گیرنده-پیام دارد و از مانده بودجه (${left} از ${cap}) بیشتر است. حداکثر ${left} گیرنده دیگر مجاز است. تکرار همین فراخوان جواب نمی‌دهد.`);
    spent += count; // Synchronous reservation before any network/approval await.
}
export function refund(count) { spent = Math.max(0, spent - count); }
/** Tests only; real reservations last until process exit. */
export function resetBudget() { spent = 0; }
