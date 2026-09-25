// لایه تماس با وب‌سرویس. اینجا فقط خود fetch جایگزین می‌شود و هیچ کد خودی
// mock نمی‌شود، چون چیزی که باید آزموده شود دقیقاً همان است: ما چه درخواستی
// می‌سازیم و پاسخ سرویس را چطور باز می‌کنیم.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ConfigurationError, call, chosenServer, toId } from "../src/client.js";

const key = "123456-XXXXXXXXXXXXXXX";

/** پاسخ موفق سرویس، با پاکت استاندارد. */
function envelope(result: unknown, status = 200): Response {
  return new Response(JSON.stringify({ Success: true, Result: result }), {
    status,
  });
}

/** آخرین درخواستی که کد ما ساخته است. */
function lastCall(mock: ReturnType<typeof vi.fn>) {
  const [url, init] = mock.mock.calls.at(-1) as [string, RequestInit];
  return { url, init };
}

let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  process.env["PAYAM_RESAN_API_KEY"] = key;
  delete process.env["PAYAM_RESAN_ENV"];
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  delete process.env["PAYAM_RESAN_API_KEY"];
  delete process.env["PAYAM_RESAN_ENV"];
});

describe("chosenServer", () => {
  it("بدون متغیر محیطی، آزمایشی است", () => {
    expect(chosenServer()).toBe("sandbox");
  });

  it("با production عملیاتی می‌شود", () => {
    process.env["PAYAM_RESAN_ENV"] = "production";
    expect(chosenServer()).toBe("production");
  });

  it("بزرگی و کوچکی حروف و فاصله اضافه را می‌بخشد", () => {
    process.env["PAYAM_RESAN_ENV"] = "  PRODUCTION  ";
    expect(chosenServer()).toBe("production");
  });

  // مهم‌ترین آزمون این فایل: یک غلط تایپی نباید پیامک واقعی بفرستد.
  it.each(["prod", "Production!", "live", "1", "true", ""])(
    "مقدار %o آزمایشی می‌ماند",
    (value) => {
      process.env["PAYAM_RESAN_ENV"] = value;
      expect(chosenServer()).toBe("sandbox");
    },
  );
});

describe("نبود کلید", () => {
  it("پیش از هر تماس شبکه‌ای خطا می‌دهد", async () => {
    delete process.env["PAYAM_RESAN_API_KEY"];
    await expect(call("AccountInfo")).rejects.toThrow(ConfigurationError);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("کلید از فاصله خالی را هم نبود کلید حساب می‌کند", async () => {
    process.env["PAYAM_RESAN_API_KEY"] = "   ";
    await expect(call("AccountInfo")).rejects.toThrow(/PAYAM_RESAN_API_KEY/);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("ساخت درخواست", () => {
  it("POST کلید را در بدنه می‌گذارد، نه در نشانی", async () => {
    fetchMock.mockResolvedValue(envelope({}));
    await call("SendBulk", { Text: "سلام" });

    const { url, init } = lastCall(fetchMock);
    expect(url).toBe("https://api.sms-webservice.com/api/V3SandBox/SendBulk");
    expect(url).not.toContain(key);
    expect(JSON.parse(String(init.body))).toEqual({
      ApiKey: key,
      Text: "سلام",
    });
  });

  it("GET کلید و پارامترها را در نشانی می‌گذارد", async () => {
    fetchMock.mockResolvedValue(envelope([]));
    await call("Send", { Text: "hi", Recipients: "9121112222" }, { verb: "GET" });

    const { url, init } = lastCall(fetchMock);
    expect(init.body).toBeUndefined();
    const query = new URL(url).searchParams;
    expect(query.get("ApiKey")).toBe(key);
    expect(query.get("Recipients")).toBe("9121112222");
  });

  // اگر متن دو بار رمزگذاری شود، گیرنده روی گوشی‌اش %D8%B3 می‌بیند.
  it("GET متن فارسی را دقیقاً یک بار رمزگذاری می‌کند", async () => {
    fetchMock.mockResolvedValue(envelope([]));
    await call("Send", { Text: "سلام دنیا" }, { verb: "GET" });

    const { url } = lastCall(fetchMock);
    expect(new URL(url).searchParams.get("Text")).toBe("سلام دنیا");
  });

  it("پارامتر تهی را اصلاً در نشانی نمی‌آورد", async () => {
    fetchMock.mockResolvedValue(envelope([]));
    await call("Send", { Text: "hi", UserTraceId: undefined }, { verb: "GET" });

    expect(new URL(lastCall(fetchMock).url).searchParams.has("UserTraceId"))
      .toBe(false);
  });

  it("سرور را می‌شود برای یک تماس بازنویسی کرد", async () => {
    fetchMock.mockResolvedValue(envelope([]));
    await call("TokenList", {}, { on: "production" });

    expect(lastCall(fetchMock).url).toBe(
      "https://api.sms-webservice.com/api/V3/TokenList",
    );
  });

  it("خط شناسایی می‌فرستد", async () => {
    fetchMock.mockResolvedValue(envelope({}));
    await call("AccountInfo");

    const headers = lastCall(fetchMock).init.headers as Record<string, string>;
    expect(headers["user-agent"]).toMatch(/^payam-resan-mcp\/\d+\.\d+\.\d+$/);
  });
});

describe("خواندن پاسخ", () => {
  // شناسه‌های سرویس int64 هستند. اگر JSON.parse به آنها برسد، رقم آخر گم
  // می‌شود و شناسه‌ای که کاربر نگه می‌دارد دیگر پیدا نمی‌شود.
  it("شناسه شانزده‌رقمی را بدون گم شدن رقم می‌خواند", async () => {
    fetchMock.mockResolvedValue(
      new Response('{"Success":true,"Result":[{"Id":6873309501720134}]}'),
    );
    const answer = await call<Array<{ Id: unknown }>>("SendBulk");

    expect(answer.ok).toBe(true);
    if (answer.ok) expect(answer.result[0]?.Id).toBe("6873309501720134");
  });

  it("عدد کوتاه را به رشته تبدیل نمی‌کند", async () => {
    fetchMock.mockResolvedValue(
      new Response('{"Success":true,"Result":{"Credit":959}}'),
    );
    const answer = await call<{ Credit: unknown }>("AccountInfo");

    if (answer.ok) expect(answer.result.Credit).toBe(959);
  });

  it("Success نادرست را با متن جدول کدها برمی‌گرداند", async () => {
    fetchMock.mockResolvedValue(
      new Response('{"Success":false,"ErrorCode":1,"Error":null}'),
    );
    const answer = await call("AccountInfo");

    expect(answer.ok).toBe(false);
    if (!answer.ok) {
      expect(answer.code).toBe(1);
      expect(answer.detail?.name).toBe("InvalidApiKey");
      expect(answer.detail?.retry).toBe("never");
      expect(answer.message).toBeTruthy();
    }
  });

  it("متن خود سرویس بر متن جدول مقدم است", async () => {
    fetchMock.mockResolvedValue(
      new Response('{"Success":false,"ErrorCode":1,"Error":"متن سرویس"}'),
    );
    const answer = await call("AccountInfo");

    if (!answer.ok) expect(answer.message).toBe("متن سرویس");
  });

  it("کد خطای ناشناخته را هم بی‌پاسخ نمی‌گذارد", async () => {
    fetchMock.mockResolvedValue(
      new Response('{"Success":false,"ErrorCode":9999}'),
    );
    const answer = await call("AccountInfo");

    if (!answer.ok) expect(answer.detail?.code).toBe(100);
  });

  // قاعده «همیشه ۲۰۰» فقط برای متدهای موجود برقرار است.
  it("۴۰۴ بدون پاکت را به پیام خوانا تبدیل می‌کند", async () => {
    fetchMock.mockResolvedValue(
      new Response('{"Message":"No HTTP resource was found"}', { status: 404 }),
    );
    const answer = await call("TokenList");

    expect(answer.ok).toBe(false);
    if (!answer.ok) expect(answer.message).toBe("No HTTP resource was found");
  });

  it("پاسخ غیر JSON را به پیام خوانا تبدیل می‌کند", async () => {
    fetchMock.mockResolvedValue(new Response("<html>502</html>", { status: 502 }));
    const answer = await call("AccountInfo");

    expect(answer.ok).toBe(false);
    if (!answer.ok) expect(answer.message).toMatch(/JSON معتبر نبود/);
  });

  it("شکست شبکه را به پیام خوانا تبدیل می‌کند، نه استثنا", async () => {
    fetchMock.mockRejectedValue(new Error("connect ECONNREFUSED"));
    const answer = await call("AccountInfo");

    expect(answer.ok).toBe(false);
    if (!answer.ok) {
      expect(answer.code).toBeNull();
      expect(answer.message).toMatch(/ECONNREFUSED/);
    }
  });
});

describe("toId", () => {
  it("رشته رقمی را به عدد می‌دهد", () => {
    expect(toId("9121112222")).toBe(9121112222);
  });

  // اگر رفت و برگشت یکی نباشد، عددی که فرستاده می‌شود همانی نیست که خواسته شده.
  it.each([
    ["بلندتر از دقت جاوااسکریپت", "687330950172013456"],
    ["صفر ابتدایی", "0912"],
    ["غیر رقمی", "12a3"],
    ["خالی", ""],
  ])("%s را رد می‌کند", (_name, given) => {
    expect(() => toId(given)).toThrow(ConfigurationError);
  });
});
