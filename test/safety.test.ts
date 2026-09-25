// لایه ایمنی ارسال: dryRun، شناسه پی‌گیری خودکار، بودجه، حالت فقط‌خواندنی،
// و خط فرستنده پیش‌فرض.
//
// هر چهار مورد فقط وقتی ارزش دارند که هیچ ابزاری نتواند دورشان بزند. پس جایی
// که ممکن است، به‌ازای هر شش ابزار ارسال آزموده می‌شوند، نه فقط روی یکی.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { resetBudget } from "../src/budget.js";
import { resetTraceIds } from "../src/trace.js";
import { connect, envelope, failure, type Harness } from "./harness.js";

const sendingTools = [
  "Send",
  "SendBulk",
  "SendMultiple",
  "SendTokenSingle",
  "SendTokenSingleByQuery",
  "SendTokenMulti",
] as const;

/** کمینه ورودی درست هر ابزار ارسال، برای یک گیرنده. */
function oneMessage(tool: string): Record<string, unknown> {
  switch (tool) {
    case "Send":
      return { text: "سلام", sender: "30004040", recipients: ["09121112222"] };
    case "SendBulk":
      return {
        text: "سلام",
        sender: "30004040",
        recipients: [{ destination: "09121112222" }],
      };
    case "SendMultiple":
      return {
        recipients: [
          { destination: "09121112222", text: "سلام", sender: "30004040" },
        ],
      };
    case "SendTokenMulti":
      return {
        templateKey: "verify",
        recipients: [{ destination: "09121112222", parameters: ["۱۲۳"] }],
      };
    default:
      return {
        templateKey: "verify",
        destination: "09121112222",
        parameters: ["۱۲۳"],
      };
  }
}

let harness: Harness;
let fetchMock: ReturnType<typeof vi.fn>;

async function open(env: Record<string, string> = {}) {
  for (const [name, value] of Object.entries(env)) process.env[name] = value;
  harness = await connect();
}

beforeEach(() => {
  process.env["PAYAM_RESAN_API_KEY"] = "123456-XXXXXXXXXXXXXXX";
  for (const name of [
    "PAYAM_RESAN_ENV",
    "PAYAM_RESAN_READONLY",
    "PAYAM_RESAN_SENDER",
    "PAYAM_RESAN_MAX_MESSAGES",
  ]) {
    delete process.env[name];
  }
  resetBudget();
  resetTraceIds();
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(async () => {
  await harness?.close();
  vi.unstubAllGlobals();
});

describe("dryRun", () => {
  it.each(sendingTools)("%s با dryRun به شبکه نمی‌رود", async (tool) => {
    await open();
    const answer = (await harness.json(tool, {
      ...oneMessage(tool),
      dryRun: true,
    })) as { dryRun: boolean };

    expect(answer.dryRun).toBe(true);
    expect(fetchMock, tool).not.toHaveBeenCalled();
  });

  it.each(sendingTools)("%s با dryRun بودجه را مصرف نمی‌کند", async (tool) => {
    await open();
    const answer = (await harness.json(tool, {
      ...oneMessage(tool),
      dryRun: true,
    })) as { budget: { sent: number } };

    expect(answer.budget.sent, tool).toBe(0);
  });

  it("نتیجه نرمال‌سازی را پیش از ارسال نشان می‌دهد", async () => {
    await open();
    const answer = (await harness.json("SendBulk", {
      text: "سلام",
      sender: "۳۰۰۰۴۰۴۰",
      recipients: [{ destination: "۰۹۱۲۱۱۱۲۲۲۲" }, { destination: "+989121112223" }],
      dryRun: true,
    })) as {
      Sender: string;
      messages: number;
      normalized: unknown[];
      recipients: Array<{ Destination: string }>;
    };

    expect(answer.Sender).toBe("30004040");
    expect(answer.messages).toBe(2);
    expect(answer.normalized).toHaveLength(2);
    expect(answer.recipients.map((one) => one.Destination)).toEqual([
      "9121112222",
      "9121112223",
    ]);
  });

  // اعتبارسنجی باید دقیقاً همان باشد، وگرنه dryRun سبز می‌شود و ارسال واقعی
  // می‌شکند — بدترین حالت ممکن برای این قابلیت.
  it("همان شماره‌ای را رد می‌کند که ارسال واقعی رد می‌کرد", async () => {
    await open();
    const answer = await harness.call("SendBulk", {
      text: "سلام",
      sender: "30004040",
      recipients: [{ destination: "02188888888" }],
      dryRun: true,
    });

    expect(answer.isError).toBe(true);
  });

  it("درباره نداشتن شناسه پی‌گیری در Send هشدار می‌دهد", async () => {
    await open();
    const answer = (await harness.json("Send", {
      ...oneMessage("Send"),
      dryRun: true,
    })) as { warning: string };

    expect(answer.warning).toMatch(/شناسه پی‌گیری نمی‌پذیرد/);
  });
});

describe("شناسه پی‌گیری خودکار", () => {
  const acceptsTrace = ["SendBulk", "SendMultiple", "SendTokenMulti"] as const;

  it.each(acceptsTrace)("%s وقتی داده نشده یکی می‌سازد", async (tool) => {
    await open();
    fetchMock.mockResolvedValue(envelope([{ Id: 1 }]));
    await harness.json(tool, oneMessage(tool));

    const [, init] = fetchMock.mock.calls.at(-1) as [string, RequestInit];
    const body = JSON.parse(String(init.body)) as {
      Recipients: Array<{ UserTraceId?: number }>;
    };

    expect(body.Recipients[0]?.UserTraceId, tool).toEqual(expect.any(Number));
  });

  it("شناسه‌ای که کاربر داده را دست نمی‌زند", async () => {
    await open();
    fetchMock.mockResolvedValue(envelope([{ Id: 1 }]));
    await harness.json("SendBulk", {
      text: "سلام",
      sender: "30004040",
      recipients: [{ destination: "09121112222", userTraceId: "45001" }],
    });

    const [, init] = fetchMock.mock.calls.at(-1) as [string, RequestInit];
    const body = JSON.parse(String(init.body)) as {
      Recipients: Array<{ UserTraceId: number }>;
    };
    expect(body.Recipients[0]?.UserTraceId).toBe(45001);
  });

  // نود و نه گیرنده در یک فراخوان، همه در یک میلی‌ثانیه. اگر شناسه‌ها یکی
  // شوند، گزارش وضعیت بی‌معنا می‌شود.
  it("در یک فراخوان پر، هیچ دو شناسه‌ای یکی نیست", async () => {
    await open();
    fetchMock.mockResolvedValue(envelope([]));
    await harness.json("SendBulk", {
      text: "سلام",
      sender: "30004040",
      recipients: Array.from({ length: 99 }, () => ({
        destination: "09121112222",
      })),
    });

    const [, init] = fetchMock.mock.calls.at(-1) as [string, RequestInit];
    const body = JSON.parse(String(init.body)) as {
      Recipients: Array<{ UserTraceId: number }>;
    };
    const ids = body.Recipients.map((one) => one.UserTraceId);

    expect(new Set(ids).size).toBe(99);
    // باید در محدوده‌ای بمانند که بدون گم شدن رقم قابل ارسال است.
    for (const id of ids) expect(Number.isSafeInteger(id)).toBe(true);
  });

  it("به مدل می‌گوید شناسه‌ها را خودش ساخته", async () => {
    await open();
    fetchMock.mockResolvedValue(envelope([{ Id: 1 }]));
    const answer = (await harness.json("SendBulk", oneMessage("SendBulk"))) as {
      traceIdsMintedByServer?: string;
    };

    expect(answer.traceIdsMintedByServer).toMatch(/StatusByUserTraceId/);
  });
});

describe("بودجه", () => {
  it("مصرف را در هر پاسخ ارسال گزارش می‌کند", async () => {
    await open();
    fetchMock.mockResolvedValue(envelope([{ Id: 1 }]));
    const answer = (await harness.json("SendBulk", {
      text: "سلام",
      sender: "30004040",
      recipients: [{ destination: "09121112222" }, { destination: "09121112223" }],
    })) as { budget: { sent: number; remaining: number } };

    expect(answer.budget.sent).toBe(2);
    expect(answer.budget.remaining).toBe(998);
  });

  // مهم‌ترین آزمون این بخش: یک فراخوان کامل نود و نه‌تایی هیچ‌وقت نباید به
  // خاطر سقف رد شود. سقف سی‌تایی که اول پیشنهاد شد دقیقاً همین را می‌شکست.
  it("یک فراخوان پر نود و نه‌تایی را رد نمی‌کند", async () => {
    await open({ PAYAM_RESAN_MAX_MESSAGES: "99" });
    fetchMock.mockResolvedValue(envelope([]));

    const answer = await harness.call("SendBulk", {
      text: "سلام",
      sender: "30004040",
      recipients: Array.from({ length: 99 }, () => ({
        destination: "09121112222",
      })),
    });

    expect(answer.isError).toBeUndefined();
    expect(fetchMock).toHaveBeenCalled();
  });

  // سقف کمتر از یک فراخوان پر کاملاً مجاز است. بودجه سی یعنی «در کل بیش از
  // سی پیامک نمی‌خواهم»، و این خواسته‌ای است که باید محترم شمرده شود، نه
  // تنظیمی که سرور را از کار بیندازد.
  it("سقف کمتر از نود و نه را می‌پذیرد و کار می‌کند", async () => {
    await open({ PAYAM_RESAN_MAX_MESSAGES: "30" });
    fetchMock.mockResolvedValue(envelope([{ Id: 1 }]));

    const answer = (await harness.json("SendBulk", {
      text: "سلام",
      sender: "30004040",
      recipients: Array.from({ length: 30 }, () => ({
        destination: "09121112222",
      })),
    })) as { budget: { sent: number; remaining: number } };

    expect(answer.budget).toEqual({ sent: 30, remaining: 0 });
  });

  it("زیر سقف کوچک، فراخوان کوچک می‌گذرد", async () => {
    await open({ PAYAM_RESAN_MAX_MESSAGES: "30" });
    fetchMock.mockResolvedValue(envelope([{ Id: 1 }]));

    expect((await harness.call("SendBulk", oneMessage("SendBulk"))).isError)
      .toBeUndefined();
  });

  // فراخوانی که از کل بودجه بزرگ‌تر است باید طور دیگری توضیح داده شود، چون
  // تنها کاری که از دست مدل برمی‌آید فرق دارد: اینجا شکستن به دسته کوچک‌تر
  // جواب می‌دهد، در حالی که وقتی بودجه تمام شده هیچ کاری جواب نمی‌دهد.
  it("فراخوان بزرگ‌تر از کل بودجه را با راه‌حل درست رد می‌کند", async () => {
    await open({ PAYAM_RESAN_MAX_MESSAGES: "30" });

    const answer = await harness.call("SendBulk", {
      text: "سلام",
      sender: "30004040",
      recipients: Array.from({ length: 99 }, () => ({
        destination: "09121112222",
      })),
    });

    expect(answer.isError).toBe(true);
    const first = answer.content[0];
    const text = first?.type === "text" ? first.text : "";
    expect(text).toMatch(/از کل بودجه این نشست بزرگ‌تر است/);
    expect(text).toMatch(/حداکثر 30 گیرنده/);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("وقتی بودجه ته کشیده، مانده را می‌گوید نه کل سقف را", async () => {
    await open({ PAYAM_RESAN_MAX_MESSAGES: "30" });
    fetchMock.mockResolvedValue(envelope([{ Id: 1 }]));
    await harness.json("SendBulk", {
      text: "سلام",
      sender: "30004040",
      recipients: Array.from({ length: 28 }, () => ({
        destination: "09121112222",
      })),
    });

    const over = await harness.call("SendBulk", {
      text: "سلام",
      sender: "30004040",
      recipients: Array.from({ length: 5 }, () => ({
        destination: "09121112222",
      })),
    });

    const first = over.content[0];
    const text = first?.type === "text" ? first.text : "";
    expect(text).toMatch(/28 از 30/);
    expect(text).toMatch(/حداکثر 2 گیرنده/);
  });

  it("سقف صفر یعنی هیچ ارسالی، ولی سرور کار می‌کند", async () => {
    await open({ PAYAM_RESAN_MAX_MESSAGES: "0" });

    // ابزارها سر جایشان‌اند؛ فقط ارسال رد می‌شود.
    expect((await harness.client.listTools()).tools).toHaveLength(11);
    expect((await harness.call("SendBulk", oneMessage("SendBulk"))).isError)
      .toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each(["-1", "abc", "99.5"])("مقدار %o را رد می‌کند", async (value) => {
    await open({ PAYAM_RESAN_MAX_MESSAGES: value });
    const answer = await harness.call("SendBulk", oneMessage("SendBulk"));

    expect(answer.isError).toBe(true);
    const first = answer.content[0];
    expect(first?.type === "text" && first.text).toMatch(/صحیح نامنفی/);
  });

  it("پس از پر شدن سقف، پیش از شبکه رد می‌کند", async () => {
    await open({ PAYAM_RESAN_MAX_MESSAGES: "99" });
    fetchMock.mockResolvedValue(envelope([]));

    await harness.json("SendBulk", {
      text: "سلام",
      sender: "30004040",
      recipients: Array.from({ length: 99 }, () => ({
        destination: "09121112222",
      })),
    });
    fetchMock.mockClear();

    const over = await harness.call("SendBulk", oneMessage("SendBulk"));
    expect(over.isError).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("به مدل می‌گوید دوباره تلاش نکند", async () => {
    await open({ PAYAM_RESAN_MAX_MESSAGES: "99" });
    fetchMock.mockResolvedValue(envelope([]));
    await harness.json("SendBulk", {
      text: "سلام",
      sender: "30004040",
      recipients: Array.from({ length: 99 }, () => ({
        destination: "09121112222",
      })),
    });

    const over = await harness.call("SendBulk", oneMessage("SendBulk"));
    const first = over.content[0];
    expect(first?.type === "text" && first.text).toMatch(
      /تکرار همین فراخوان جواب نمی‌دهد/,
    );
  });

  // سرویس با کد خطا جواب داده یعنی رسیده و رد شده، پس پیامکی نرفته.
  it("وقتی سرویس با کد خطا رد می‌کند، بودجه پس داده می‌شود", async () => {
    await open();
    fetchMock.mockResolvedValue(failure(1));
    const answer = (await harness.json("SendBulk", oneMessage("SendBulk"))) as {
      budget: { sent: number };
    };

    expect(answer.budget.sent).toBe(0);
  });

  // شکست شبکه فرق دارد: ممکن است سرویس ثبتش کرده و پاسخ گم شده باشد.
  it("وقتی شبکه می‌شکند، بودجه پس داده نمی‌شود", async () => {
    await open();
    fetchMock.mockRejectedValue(new Error("ECONNRESET"));
    const answer = (await harness.json("SendBulk", oneMessage("SendBulk"))) as {
      budget: { sent: number };
    };

    expect(answer.budget.sent).toBe(1);
  });
});

describe("حالت فقط‌خواندنی", () => {
  it("هیچ ابزار ارسالی ثبت نمی‌شود", async () => {
    await open({ PAYAM_RESAN_READONLY: "1" });
    const listed = (await harness.client.listTools()).tools.map((t) => t.name);

    expect(listed).toEqual([
      "AccountInfo",
      "TokenList",
      "StatusById",
      "StatusByUserTraceId",
      "GetInbox",
    ]);
  });

  it("ابزارهای خواندنی سر جایشان می‌مانند", async () => {
    await open({ PAYAM_RESAN_READONLY: "1" });
    fetchMock.mockResolvedValue(envelope({ Credit: 1, AvailableSenders: [] }));

    expect((await harness.call("AccountInfo")).isError).toBeUndefined();
  });

  // مدلی که نام ابزار را از جای دیگری بلد است هم به جایی نمی‌رسد. SDK
  // «پیدا نشد» را به پاسخ خطادار تبدیل می‌کند، نه استثنای پروتکل، پس مدل
  // آن را می‌بیند و می‌تواند تصمیم دیگری بگیرد.
  it("ابزار ارسالی که ثبت نشده، صدا زدنش به شبکه نمی‌رسد", async () => {
    await open({ PAYAM_RESAN_READONLY: "1" });
    const answer = await harness.call("SendBulk", oneMessage("SendBulk"));

    expect(answer.isError).toBe(true);
    const first = answer.content[0];
    expect(first?.type === "text" && first.text).toMatch(/not found/);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each(["0", "false", "no", "", "خاموش"])(
    "مقدار %o حالت را روشن نمی‌کند",
    async (value) => {
      await open({ PAYAM_RESAN_READONLY: value });
      const listed = (await harness.client.listTools()).tools;
      expect(listed).toHaveLength(11);
    },
  );
});

describe("خط فرستنده پیش‌فرض", () => {
  it("بدون متغیر، sender لازم است", async () => {
    await open();
    const tool = (await harness.client.listTools()).tools.find(
      (one) => one.name === "SendBulk",
    );
    expect(tool?.inputSchema.required).toContain("sender");
  });

  it("با متغیر، sender اختیاری می‌شود و خط در توصیف می‌آید", async () => {
    await open({ PAYAM_RESAN_SENDER: "30004040" });
    const tool = (await harness.client.listTools()).tools.find(
      (one) => one.name === "SendBulk",
    );
    const schema = tool?.inputSchema as unknown as {
      required?: string[];
      properties: { sender: { description: string } };
    };

    expect(schema.required ?? []).not.toContain("sender");
    expect(schema.properties.sender.description).toContain("30004040");
  });

  it("وقتی sender داده نشده، خط پیش‌فرض به سرویس می‌رود", async () => {
    await open({ PAYAM_RESAN_SENDER: "۳۰۰۰۴۰۴۰" });
    fetchMock.mockResolvedValue(envelope([{ Id: 1 }]));
    await harness.json("SendBulk", {
      text: "سلام",
      recipients: [{ destination: "09121112222" }],
    });

    const [, init] = fetchMock.mock.calls.at(-1) as [string, RequestInit];
    // ارقام فارسی متغیر محیطی هم نرمال می‌شود.
    expect(JSON.parse(String(init.body))["Sender"]).toBe("30004040");
  });

  it("خطی که کاربر می‌دهد بر پیش‌فرض مقدم است", async () => {
    await open({ PAYAM_RESAN_SENDER: "30004040" });
    fetchMock.mockResolvedValue(envelope([{ Id: 1 }]));
    await harness.json("SendBulk", {
      text: "سلام",
      sender: "9810001",
      recipients: [{ destination: "09121112222" }],
    });

    const [, init] = fetchMock.mock.calls.at(-1) as [string, RequestInit];
    expect(JSON.parse(String(init.body))["Sender"]).toBe("9810001");
  });

  it("نبود هر دو، خطای پیکربندی خوانا می‌دهد", async () => {
    await open({ PAYAM_RESAN_SENDER: "30004040" });
    delete process.env["PAYAM_RESAN_SENDER"];

    const answer = await harness.call("SendBulk", {
      text: "سلام",
      recipients: [{ destination: "09121112222" }],
    });

    expect(answer.isError).toBe(true);
    const first = answer.content[0];
    expect(first?.type === "text" && first.text).toMatch(/PAYAM_RESAN_SENDER/);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
