// تماس با وب‌سرویس پیامکی: انتخاب سرور، فرستادن درخواست، و باز کردن پاکت پاسخ.
//
// سه چیز اینجا حل می‌شود که اگر حل نشوند در تک‌تک ابزارها تکرار می‌شدند:
// انتخاب سرور آزمایشی به‌عنوان پیش‌فرض، خواندن Success به‌جای کد وضعیت HTTP،
// و تبدیل عدد خطا به متنی که مدل بتواند بر اساسش تصمیم بگیرد.

import { describeError, type ErrorCode } from "./codes.js";
import { version } from "./version.js";

export const servers = {
  sandbox: "https://api.sms-webservice.com/api/V3SandBox",
  production: "https://api.sms-webservice.com/api/V3",
} as const;

export type ServerName = keyof typeof servers;

export const serverLabel: Record<ServerName, string> = {
  sandbox: "آزمایشی",
  production: "عملیاتی",
};

// پیش‌فرض سندباکس است و عوض کردنش باید عمدی باشد. هر مقدار دیگری، از جمله
// غلط املایی، سندباکس می‌ماند؛ اشتباه تایپی نباید پیامک واقعی بفرستد.
export function chosenServer(): ServerName {
  return process.env["PAYAM_RESAN_ENV"]?.trim().toLowerCase() === "production"
    ? "production"
    : "sandbox";
}

export class ConfigurationError extends Error {}

function apiKey(): string {
  const key = process.env["PAYAM_RESAN_API_KEY"]?.trim();
  if (!key) {
    throw new ConfigurationError(
      "متغیر محیطی PAYAM_RESAN_API_KEY تنظیم نشده است. کلید را از پنل کاربری " +
        "پیام رسان بگیرید و در تنظیمات کلاینت MCP بگذارید، نه در متن گفتگو.",
    );
  }
  return key;
}

export interface Ok<T> {
  readonly ok: true;
  readonly server: ServerName;
  readonly result: T;
}

export interface Failed {
  readonly ok: false;
  readonly server: ServerName;
  readonly code: number | null;
  readonly message: string;
  readonly detail: ErrorCode | null;
}

export type Answer<T> = Ok<T> | Failed;

// JSON.parse هر عدد را double می‌کند و شناسه‌های سرویس int64 هستند. عددهای
// صحیح شانزده‌رقم به بالا پیش از تجزیه به رشته تبدیل می‌شوند تا رقم آخرشان
// گم نشود. کوتاه‌ترها زیر سقف دقت جاوااسکریپت‌اند و دست‌نخورده می‌مانند.
function quoteLongIntegers(text: string): string {
  return text.replace(/([:[,]\s*)(\d{16,})(?=\s*[,\]}])/g, '$1"$2"');
}

interface Envelope {
  Success?: boolean;
  ErrorCode?: number | null;
  Error?: string | null;
  Result?: unknown;
  // مسیر ناموجود پاکت ندارد و فقط همین را برمی‌گرداند.
  Message?: string;
}

export async function call<T>(
  method: string,
  body: Record<string, unknown> = {},
  options: { on?: ServerName; verb?: "GET" | "POST" } = {},
): Promise<Answer<T>> {
  const server = options.on ?? chosenServer();
  const verb = options.verb ?? "POST";

  // پیش از بلوک شبکه خوانده می‌شود. اگر داخلش بماند، نبودن کلید به‌عنوان
  // شکست اتصال گزارش می‌شود و کاربر دنبال مشکل شبکه می‌گردد.
  const key = apiKey();

  let url = `${servers[server]}/${method}`;

  // در متدهای GET کلید و پارامترها داخل نشانی می‌نشینند. URLSearchParams
  // دقیقاً یک بار رمزگذاری می‌کند؛ اگر متن پیش از این هم رمزگذاری شود،
  // پیامک با نویسه‌های %D8 روی گوشی گیرنده ظاهر می‌شود.
  if (verb === "GET") {
    const query = new URLSearchParams({ ApiKey: key });
    for (const [name, value] of Object.entries(body)) {
      if (value !== undefined && value !== null) {
        query.set(name, String(value));
      }
    }
    url = `${url}?${query.toString()}`;
  }

  let answer: Response;
  try {
    answer = await fetch(url, {
      method: verb,
      headers: {
        // خط شناسایی، تا در لاگ سرویس معلوم باشد ترافیک از کجا می‌آید.
        "user-agent": `payam-resan-mcp/${version}`,
        ...(verb === "POST" ? { "content-type": "application/json" } : {}),
      },
      ...(verb === "POST"
        ? { body: JSON.stringify({ ApiKey: key, ...body }) }
        : {}),
      signal: AbortSignal.timeout(30_000),
    });
  } catch (reason) {
    const why = reason instanceof Error ? reason.message : String(reason);
    return {
      ok: false,
      server,
      code: null,
      message: `درخواست به ${method} به سرانجام نرسید: ${why}`,
      detail: null,
    };
  }

  const raw = await answer.text();

  let parsed: Envelope;
  try {
    parsed = JSON.parse(quoteLongIntegers(raw)) as Envelope;
  } catch {
    return {
      ok: false,
      server,
      code: null,
      message: `پاسخ ${method} با کد ${answer.status} برگشت و JSON معتبر نبود.`,
      detail: null,
    };
  }

  // قاعده «همیشه ۲۰۰» فقط برای متدهای موجود برقرار است. نشانی اشتباه ۴۰۴ با
  // بدنه‌ای می‌دهد که فقط Message دارد، و کدی که مستقیم سراغ Success برود
  // اینجا به‌جای پیام خوانا استثنا می‌خورد.
  if (!answer.ok && parsed.Success === undefined) {
    return {
      ok: false,
      server,
      code: null,
      message:
        parsed.Message ??
        `سرویس به ${method} کد ${answer.status} داد و پاکت پاسخ نداشت.`,
      detail: null,
    };
  }

  if (parsed.Success !== true) {
    const code = parsed.ErrorCode ?? null;
    const detail = code === null ? null : describeError(code);
    return {
      ok: false,
      server,
      code,
      // متن خود سرویس مقدم است؛ اگر نبود، متن جدول کدها.
      message: parsed.Error ?? detail?.fa ?? `${method} ناموفق بود.`,
      detail,
    };
  }

  return { ok: true, server, result: parsed.Result as T };
}

// شناسه‌های سرویس int64 هستند و مدل آنها را رشته می‌دهد. تبدیل باید رفت و
// برگشتش یکی باشد، وگرنه عددی که فرستاده می‌شود همانی نیست که خواسته شده.
export function toId(value: string): number {
  const asNumber = Number(value);
  if (!Number.isSafeInteger(asNumber) || String(asNumber) !== value) {
    throw new ConfigurationError(
      `شناسه ${value} در محدوده‌ای نیست که بدون تغییر رقم‌هایش قابل ارسال باشد.`,
    );
  }
  return asNumber;
}
