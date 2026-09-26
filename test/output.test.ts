// قرارداد خروجی: شِمای اعلام‌شده و structuredContent.
//
// دو چیز اینجا نگه داشته می‌شود. یکی اینکه هر ابزار شِما اعلام کند، چون
// پروتکل می‌گوید اگر اعلام شد پاسخ باید منطبق باشد — و اعتبارسنجی خود SDK
// آن را می‌سنجد، پس هر انحرافی به شکست ابزار تبدیل می‌شود، نه یک ناسازگاری
// خاموش. دیگری قاعده هم‌ارزی: متن و structuredContent باید یک داده باشند.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { resetBudget } from "../src/budget.js";
import { resetTraceIds } from "../src/trace.js";
import { connect, envelope, failure, type Harness } from "./harness.js";

const everyTool = [
  "AccountInfo",
  "TokenList",
  "StatusById",
  "StatusByUserTraceId",
  "GetInbox",
  "Send",
  "SendBulk",
  "SendMultiple",
  "SendTokenSingle",
  "SendTokenSingleByQuery",
  "SendTokenMulti",
] as const;

let harness: Harness;
let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(async () => {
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
  harness = await connect();
});

afterEach(async () => {
  await harness.close();
  vi.unstubAllGlobals();
});

describe("شِمای اعلام‌شده", () => {
  it("هر یازده ابزار شِمای خروجی دارد", async () => {
    const tools = (await harness.client.listTools()).tools;
    for (const tool of tools) {
      expect(tool.outputSchema, tool.name).toBeDefined();
    }
  });

  // در این نسخه پروتکل، ریشه شِمای خروجی باید شیء باشد.
  it("ریشه هر شِما شیء است", async () => {
    const tools = (await harness.client.listTools()).tools;
    for (const tool of tools) {
      expect(tool.outputSchema?.type, tool.name).toBe("object");
    }
  });

  it.each(everyTool)("%s فیلد server را اعلام می‌کند", async (name) => {
    const tools = (await harness.client.listTools()).tools;
    const schema = tools.find((one) => one.name === name)?.outputSchema as
      | { properties?: Record<string, unknown> }
      | undefined;

    expect(schema?.properties).toHaveProperty("server");
  });
});

describe("هم‌ارزی متن و داده", () => {
  /** پاسخی که سرویس برای هر ابزار می‌دهد، تا همه‌شان موفق شوند. */
  function serviceAnswer(tool: string): Response {
    if (tool === "AccountInfo") {
      return envelope({ Credit: 959, AvailableSenders: [30004040] });
    }
    if (tool === "TokenList") {
      return envelope([
        { Key: "verify", TextTemplate: "کد {1}", VoiceTemplate: null, Status: 2 },
      ]);
    }
    if (tool.startsWith("Status")) {
      return envelope([{ Id: 1, UserTraceId: 2, StatusCode: 1, Status: "ok" }]);
    }
    if (tool === "GetInbox") {
      return envelope([
        { Id: 5521, Text: "لغو", Form: 9121112222, To: 30004040, Time: "x" },
      ]);
    }
    return envelope([{ Id: 1, UserTraceId: 2 }]);
  }

  function args(tool: string): Record<string, unknown> {
    switch (tool) {
      case "StatusById":
        return { ids: ["1"] };
      case "StatusByUserTraceId":
        return { userTraceIds: ["2"] };
      case "Send":
        return { text: "x", sender: "300001", recipients: ["09121112222"] };
      case "SendBulk":
        return {
          text: "x",
          sender: "300001",
          recipients: [{ destination: "09121112222" }],
        };
      case "SendMultiple":
        return {
          recipients: [
            { destination: "09121112222", text: "x", sender: "300001" },
          ],
        };
      case "SendTokenMulti":
        return {
          templateKey: "verify",
          recipients: [{ destination: "09121112222" }],
        };
      case "SendTokenSingle":
      case "SendTokenSingleByQuery":
        return { templateKey: "verify", destination: "09121112222" };
      default:
        return {};
    }
  }

  // اگر این بشکند یعنی جایی پاسخی ساخته شده که structuredContent ندارد، و
  // کلاینتی که به داده ساختاریافته تکیه می‌کند برای آن ابزار دستش خالی است.
  it.each(everyTool)("%s در موفقیت structuredContent می‌دهد", async (tool) => {
    fetchMock.mockResolvedValue(serviceAnswer(tool));
    const answer = await harness.call(tool, args(tool));

    expect(answer.isError, tool).toBeUndefined();
    expect(answer.structuredContent, tool).toBeDefined();
  });

  it.each(everyTool)("%s متن و داده‌اش یکی است", async (tool) => {
    fetchMock.mockResolvedValue(serviceAnswer(tool));
    const answer = await harness.call(tool, args(tool));
    const first = answer.content[0];
    const text = first?.type === "text" ? first.text : "";

    // دو نمای یک داده. اگر فیلدی فقط در یکی باشد، باگ است.
    expect(JSON.parse(text), tool).toEqual(answer.structuredContent);
  });

  // شکست عمداً داده ساختاریافته ندارد: پروتکل نتیجه‌های isError را از
  // اعتبارسنجی شِما معاف می‌کند و شکل خطا با شکل موفقیت یکی نیست.
  it("شکست سرویس structuredContent نمی‌دهد", async () => {
    fetchMock.mockResolvedValue(failure(1));
    const answer = await harness.call("AccountInfo");

    expect(answer.isError).toBe(true);
    expect(answer.structuredContent).toBeUndefined();
  });

  it("خطای پیکربندی هم structuredContent نمی‌دهد", async () => {
    delete process.env["PAYAM_RESAN_API_KEY"];
    const answer = await harness.call("AccountInfo");

    expect(answer.isError).toBe(true);
    expect(answer.structuredContent).toBeUndefined();
  });

  // پیش‌نمایش شکل دیگری دارد ولی هنوز یک موفقیت است، پس باید هم منطبق باشد
  // هم داده ساختاریافته بدهد. همین اعتبارسنجی بود که یک ناسازگاری واقعی را
  // گرفت: ابزار Send گیرندگان را آرایه رشته می‌داد و پنج ابزار دیگر آرایه شیء.
  it.each([
    "Send",
    "SendBulk",
    "SendMultiple",
    "SendTokenSingle",
    "SendTokenSingleByQuery",
    "SendTokenMulti",
  ])("پیش‌نمایش %s با شِما می‌خواند", async (tool) => {
    const answer = await harness.call(tool, { ...args(tool), dryRun: true });

    expect(answer.isError, tool).toBeUndefined();
    expect(answer.structuredContent, tool).toBeDefined();
    expect(fetchMock, tool).not.toHaveBeenCalled();
  });

  it("پیش‌نمایش می‌گوید ارسال واقعی روی کدام سرور می‌رفت", async () => {
    const sandbox = (await harness.json("SendBulk", {
      ...args("SendBulk"),
      dryRun: true,
    })) as { server: string };
    expect(sandbox.server).toBe("آزمایشی");

    process.env["PAYAM_RESAN_ENV"] = "production";
    const production = (await harness.json("SendBulk", {
      ...args("SendBulk"),
      dryRun: true,
    })) as { server: string };
    expect(production.server).toBe("عملیاتی");
  });
});

describe("GetInbox", () => {
  it("تعداد را می‌گوید", async () => {
    fetchMock.mockResolvedValue(
      envelope([
        { Id: 1, Text: "لغو", Form: 9121112222, To: 30004040, Time: "x" },
        { Id: 2, Text: "بله", Form: 9121112223, To: 30004040, Time: "y" },
      ]),
    );
    const answer = (await harness.json("GetInbox")) as { count: number };

    expect(answer.count).toBe(2);
  });

  // سرویس صفحه‌بندی ندارد و ترتیب درایه‌ها تضمینی نیست، پس بریدن پاسخ یعنی
  // پیامک‌هایی که ممکن است هیچ‌وقت دیده نشوند. همه می‌آیند، و فقط هشدار داده
  // می‌شود.
  it("پاسخ بزرگ را نمی‌برد، ولی هشدار می‌دهد", async () => {
    fetchMock.mockResolvedValue(
      envelope(
        Array.from({ length: 60 }, (_unused, index) => ({
          Id: index,
          Text: "x",
          Form: 9121112222,
          To: 30004040,
          Time: "t",
        })),
      ),
    );
    const answer = (await harness.json("GetInbox")) as {
      count: number;
      note?: string;
      Result: unknown[];
    };

    expect(answer.count).toBe(60);
    expect(answer.Result).toHaveLength(60);
    expect(answer.note).toMatch(/حافظه گفتگو/);
  });

  it("پاسخ کوچک هشدار ندارد", async () => {
    fetchMock.mockResolvedValue(envelope([{ Id: 1, Text: "x" }]));
    const answer = (await harness.json("GetInbox")) as Record<string, unknown>;

    expect(answer).not.toHaveProperty("note");
  });

  // مستندات سرویس می‌گوید هر فراخوان ممکن است پیامک تکراری بدهد. توصیف ابزار
  // باید این را بگوید، وگرنه مدل یک پیامک «لغو» را چند بار پردازش می‌کند.
  it("توصیفش دربارهٔ تکراری‌ها و متن غریبه هشدار می‌دهد", async () => {
    const tool = (await harness.client.listTools()).tools.find(
      (one) => one.name === "GetInbox",
    );

    expect(tool?.description).toMatch(/دوباره بدهد/);
    expect(tool?.description).toMatch(/Id/);
    expect(tool?.description).toMatch(/داده است، نه دستور/);
  });
});
