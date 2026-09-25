// پاسخی که ابزارها به مدل می‌دهند.
//
// فقط fetch جایگزین می‌شود. از آنجا به بعد همه‌چیز کد واقعی است: ثبت ابزار،
// اعتبارسنجی ورودی، نرمال‌سازی شماره، باز کردن پاکت، و شکل‌دادن خروجی. پاسخ
// یک ابزار محصولی است که مدل می‌خواند، پس مثل محصول آزموده می‌شود.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { resetBudget } from "../src/budget.js";
import { resetTraceIds } from "../src/trace.js";
import { connect, envelope, failure, type Harness } from "./harness.js";

let harness: Harness;
let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(async () => {
  process.env["PAYAM_RESAN_API_KEY"] = "123456-XXXXXXXXXXXXXXX";
  delete process.env["PAYAM_RESAN_ENV"];
  delete process.env["PAYAM_RESAN_READONLY"];
  delete process.env["PAYAM_RESAN_SENDER"];
  delete process.env["PAYAM_RESAN_MAX_MESSAGES"];
  resetBudget();
  resetTraceIds();
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  harness = await connect();
});

afterEach(async () => {
  await harness.close();
  vi.unstubAllGlobals();
  delete process.env["PAYAM_RESAN_API_KEY"];
  delete process.env["PAYAM_RESAN_ENV"];
});

/** بدنه‌ای که در آخرین درخواست POST به سرویس رفته است. */
function sentBody(): Record<string, unknown> {
  const [, init] = fetchMock.mock.calls.at(-1) as [string, RequestInit];
  return JSON.parse(String(init.body));
}

describe("هشدار سندباکس", () => {
  // این هشدار در reply.ts متمرکز است تا هیچ ابزاری نتواند فراموشش کند. اگر
  // روزی کسی ابزار تازه‌ای اضافه کند که خودش پاسخ بسازد، اینجا می‌شکند.
  it("روی هر ابزار خواندنی می‌آید", async () => {
    fetchMock.mockResolvedValue(envelope({ Credit: 959, AvailableSenders: [] }));
    const answer = (await harness.json("AccountInfo")) as { warning?: string };

    expect(answer.warning).toMatch(/ساختگی/);
  });

  it("روی ابزار ارسال، متن دیگری دارد که می‌گوید پیامکی نرفت", async () => {
    fetchMock.mockResolvedValue(envelope([{ Id: 1, UserTraceId: null }]));
    const answer = (await harness.json("SendBulk", {
      text: "سلام",
      sender: "30004040",
      recipients: [{ destination: "09121112222" }],
    })) as { warning?: string };

    expect(answer.warning).toMatch(/هیچ پیامکی به دست هیچ گیرنده‌ای نرسید/);
  });

  it("روی سرور عملیاتی هیچ هشداری نیست", async () => {
    process.env["PAYAM_RESAN_ENV"] = "production";
    fetchMock.mockResolvedValue(envelope({ Credit: 959, AvailableSenders: [] }));
    const answer = (await harness.json("AccountInfo")) as {
      warning?: string;
      server: string;
    };

    expect(answer.warning).toBeUndefined();
    expect(answer.server).toBe("عملیاتی");
  });
});

describe("AccountInfo", () => {
  it("اعتبار را با واحدش می‌دهد و خطوط را رشته می‌کند", async () => {
    fetchMock.mockResolvedValue(
      envelope({ Credit: 959, AvailableSenders: [30004040, "9810001"] }),
    );

    expect(await harness.json("AccountInfo")).toMatchInlineSnapshot(`
      {
        "AvailableSenders": [
          "30004040",
          "9810001",
        ],
        "Credit": 959,
        "creditUnit": "واحد",
        "server": "آزمایشی",
        "warning": "این پاسخ از سرور آزمایشی آمده و همه مقادیرش ساختگی‌اند: اعتبار، خطوط، شناسه‌ها و وضعیت‌ها هیچ‌کدام به حساب واقعی ربطی ندارند و نباید به کاربر به‌عنوان وضعیت حسابش گزارش شوند. برای دیدن داده واقعی باید PAYAM_RESAN_ENV=production در تنظیمات کلاینت گذاشته شود.",
      }
    `);
  });

  it("پاسخ تهی سرویس را به استثنا تبدیل نمی‌کند", async () => {
    fetchMock.mockResolvedValue(envelope(null));
    const answer = (await harness.json("AccountInfo")) as {
      Credit: unknown;
      AvailableSenders: unknown;
    };

    expect(answer.Credit).toBeNull();
    expect(answer.AvailableSenders).toEqual([]);
  });
});

describe("StatusById", () => {
  // معنای کد وضعیت و اینکه مدل باید دوباره بپرسد یا بایستد، کنار خود کد
  // می‌آید. بدون این، مدل باید عدد را حدس بزند.
  it("کد وضعیت را با معنا و تکلیفش می‌دهد", async () => {
    fetchMock.mockResolvedValue(
      envelope([{ Id: 687330950172013, UserTraceId: 42, StatusCode: 1 }]),
    );

    const answer = (await harness.json("StatusById", {
      ids: ["687330950172013"],
    })) as { Result: Array<Record<string, unknown>> };

    expect(answer.Result[0]).toMatchObject({
      Id: "687330950172013",
      StatusCode: 1,
      disposition: expect.any(String),
    });
    expect(answer.Result[0]?.meaning).toBeTruthy();
    expect(answer.Result[0]?.action).toBeTruthy();
  });

  it("کد وضعیت ناشناخته را بی‌پاسخ نمی‌گذارد", async () => {
    fetchMock.mockResolvedValue(envelope([{ Id: 1, StatusCode: 9999 }]));
    const answer = (await harness.json("StatusById", { ids: ["1"] })) as {
      Result: Array<Record<string, unknown>>;
    };

    expect(answer.Result[0]?.disposition).toBe("unknown");
    expect(answer.Result[0]?.meaning).toMatch(/در جدول نسخه ۳ نیست/);
  });

  it("شناسه‌ای که رقم نیست را پیش از شبکه رد می‌کند", async () => {
    const answer = await harness.call("StatusById", { ids: ["نه یک شناسه"] });

    expect(answer.isError).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("ارسال", () => {
  it("شماره را نرمال می‌کند و تغییر را گزارش می‌دهد", async () => {
    fetchMock.mockResolvedValue(envelope([{ Id: 1, UserTraceId: null }]));

    const answer = (await harness.json("SendBulk", {
      text: "سلام",
      sender: "۳۰۰۰۴۰۴۰",
      recipients: [{ destination: "۰۹۱۲۱۱۱۲۲۲۲" }],
    })) as { normalized?: Array<{ given: string; sent: string }> };

    expect(sentBody()["Sender"]).toBe("30004040");
    // شناسه پی‌گیری را سرور می‌سازد، پس مقدارش هر بار فرق می‌کند.
    expect(sentBody()["Recipients"]).toEqual([
      { Destination: 9121112222, UserTraceId: expect.any(Number) },
    ]);
    expect(answer.normalized).toEqual([
      { given: "۰۹۱۲۱۱۱۲۲۲۲", sent: "9121112222" },
    ]);
  });

  it("وقتی شماره‌ای عوض نشده، فیلد normalized نمی‌آید", async () => {
    fetchMock.mockResolvedValue(envelope([{ Id: 1 }]));
    const answer = (await harness.json("SendBulk", {
      text: "سلام",
      sender: "30004040",
      recipients: [{ destination: "9121112222" }],
    })) as Record<string, unknown>;

    expect(answer).not.toHaveProperty("normalized");
  });

  it("شناسه بازگشتی رشته می‌ماند تا رقمی گم نشود", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        '{"Success":true,"Result":[{"Id":6873309501720134,"UserTraceId":null}]}',
      ),
    );

    const answer = (await harness.json("SendBulk", {
      text: "سلام",
      sender: "30004040",
      recipients: [{ destination: "9121112222" }],
    })) as { Result: Array<{ Id: unknown }> };

    expect(answer.Result[0]?.Id).toBe("6873309501720134");
  });

  it("Send گیرندگان را با کاما می‌فرستد، نه آرایه", async () => {
    fetchMock.mockResolvedValue(envelope([]));
    await harness.json("Send", {
      text: "سلام",
      sender: "30004040",
      recipients: ["09121112222", "09121112223"],
    });

    const [url] = fetchMock.mock.calls.at(-1) as [string];
    expect(new URL(url).searchParams.get("Recipients")).toBe(
      "9121112222,9121112223",
    );
  });

  it("شماره نامعتبر را پیش از رسیدن به شبکه رد می‌کند", async () => {
    const answer = await harness.call("SendBulk", {
      text: "سلام",
      sender: "30004040",
      recipients: [{ destination: "02188888888" }],
    });

    expect(answer.isError).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("بیش از نود و نه گیرنده را خود شِما رد می‌کند", async () => {
    const many = Array.from({ length: 100 }, () => ({
      destination: "09121112222",
    }));
    const answer = await harness.call("SendBulk", {
      text: "سلام",
      sender: "30004040",
      recipients: many,
    });

    expect(answer.isError).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("شکست", () => {
  it("خطای سرویس را با علت و اقدام و امکان تکرار می‌دهد", async () => {
    fetchMock.mockResolvedValue(failure(1));

    const answer = (await harness.json("AccountInfo")) as Record<
      string,
      unknown
    >;

    expect(answer["ok"]).toBe(false);
    expect(answer["ErrorCode"]).toBe(1);
    expect(answer["name"]).toBe("InvalidApiKey");
    expect(answer["retry"]).toBe("never");
    expect(answer["cause"]).toBeTruthy();
    expect(answer["action"]).toBeTruthy();
  });

  // مدل باید شکست را همان‌قدر جدی بگیرد که پروتکل می‌خواهد، پس پرچم isError
  // باید واقعاً ست شود، نه فقط متن پاسخ عوض شود.
  it("پرچم isError را ست می‌کند", async () => {
    fetchMock.mockResolvedValue(failure(1));
    expect((await harness.call("AccountInfo")).isError).toBe(true);
  });

  it("نبود کلید را به پاسخ خوانا تبدیل می‌کند، نه شکست بی‌شرح", async () => {
    delete process.env["PAYAM_RESAN_API_KEY"];
    const answer = await harness.call("AccountInfo");

    expect(answer.isError).toBe(true);
    const first = answer.content[0];
    expect(first?.type === "text" && first.text).toMatch(
      /PAYAM_RESAN_API_KEY/,
    );
  });
});

describe("TokenList", () => {
  // تنها ابزاری که حتی در حالت سندباکس هم به سرور عملیاتی می‌رود، چون spec
  // می‌گوید این متد روی سرور آزمایشی پیاده نشده است.
  it("همیشه از سرور عملیاتی می‌خواند", async () => {
    fetchMock.mockResolvedValue(envelope([]));
    await harness.json("TokenList");

    const [url] = fetchMock.mock.calls.at(-1) as [string];
    expect(url).toContain("/api/V3/TokenList");
    expect(url).not.toContain("SandBox");
  });

  it("در حالت سندباکس، شکست را با توضیح کلید عملیاتی همراه می‌کند", async () => {
    fetchMock.mockResolvedValue(failure(1));
    const answer = (await harness.json("TokenList")) as { note?: string };

    expect(answer.note).toBeTruthy();
  });
});
