// شناسنامه ابزارها: نام، ترتیب، توصیف، و نشانه‌های ایمنی.
//
// اسنپ‌شات شِما اینجاست تا هر تغییر در ورودی یا توصیف یک ابزار به یک diff قابل
// مرور تبدیل شود. همان کاری که سرور گیت‌هاب با __toolsnaps__ می‌کند. برای
// به‌روز کردن پس از یک تغییر عمدی: npm run test:update

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { connect, type Harness } from "./harness.js";

/** ابزارهایی که چیزی نمی‌فرستند و اعتباری مصرف نمی‌کنند. */
const readOnly = [
  "AccountInfo",
  "TokenList",
  "StatusById",
  "StatusByUserTraceId",
  "GetInbox",
] as const;

/** ابزارهایی که پیامک می‌فرستند و پول مصرف می‌کنند. */
const sending = [
  "Send",
  "SendBulk",
  "SendMultiple",
  "SendTokenSingle",
  "SendTokenSingleByQuery",
  "SendTokenMulti",
] as const;

let harness: Harness;
let tools: Awaited<ReturnType<Harness["client"]["listTools"]>>["tools"];

beforeAll(async () => {
  harness = await connect();
  tools = (await harness.client.listTools()).tools;
});

afterAll(async () => {
  await harness.close();
});

describe("فهرست ابزارها", () => {
  it("هر یازده متد سرویس یک ابزار دارد", () => {
    expect(tools).toHaveLength(readOnly.length + sending.length);
  });

  // نسخه ۲۰۲۶ پروتکل می‌گوید ترتیب باید بین اجراها ثابت بماند، تا کش کلاینت
  // و کش prompt مدل بخورد. پس ترتیب خودش بخشی از قرارداد است.
  it("ترتیب ثابت است: اول خواندنی‌ها، بعد ارسال", () => {
    expect(tools.map((tool) => tool.name)).toEqual([...readOnly, ...sending]);
  });

  it("نام‌ها با قاعده نام‌گذاری پروتکل می‌خوانند", () => {
    for (const tool of tools) {
      expect(tool.name).toMatch(/^[A-Za-z0-9_.-]{1,128}$/);
    }
  });

  it("هر ابزار عنوان و توصیف دارد", () => {
    for (const tool of tools) {
      expect(tool.title, tool.name).toBeTruthy();
      expect(tool.description, tool.name).toBeTruthy();
    }
  });
});

describe("نشانه‌های ایمنی", () => {
  // پیش‌فرض‌های پروتکل بدبینانه‌اند: ابزار بدون نشانه، نویسنده و مخرب فرض
  // می‌شود. پس نبودن نشانه یک شکاف خاموش است، نه یک حذف بی‌ضرر.
  it("هیچ ابزاری بدون نشانه نیست", () => {
    for (const tool of tools) {
      expect(tool.annotations, tool.name).toBeDefined();
    }
  });

  it.each(readOnly)("%s فقط‌خواندنی است", (name) => {
    const tool = tools.find((one) => one.name === name);
    expect(tool?.annotations?.readOnlyHint).toBe(true);
  });

  // سه ابزار هیچ ورودی نمی‌خواهند، پس مدل می‌تواند برای سنجیدن کلید بی‌خطر
  // صدایشان بزند. این را پروتکل تضمین نمی‌کند؛ ما تضمین می‌کنیم.
  it.each(["AccountInfo", "TokenList", "GetInbox"])(
    "%s بدون هیچ ورودی صدا زده می‌شود",
    (name) => {
      const tool = tools.find((one) => one.name === name);
      expect(tool?.inputSchema.required ?? []).toEqual([]);
    },
  );

  it.each(sending)("%s نویسنده و غیرخودتوان است", (name) => {
    const tool = tools.find((one) => one.name === name);
    expect(tool?.annotations?.readOnlyHint, name).toBe(false);
    // مهم‌ترین نشانه برای این سرویس: صدا زدن دوباره، دوباره می‌فرستد.
    expect(tool?.annotations?.idempotentHint, name).toBe(false);
  });

  it("هر ابزاری با سرویس بیرونی کار می‌کند", () => {
    for (const tool of tools) {
      expect(tool.annotations?.openWorldHint, tool.name).toBe(true);
    }
  });
});

describe("اسنپ‌شات شِما", () => {
  it.each([...readOnly, ...sending])("%s", async (name) => {
    const tool = tools.find((one) => one.name === name);
    await expect(JSON.stringify(tool, null, 2) + "\n").toMatchFileSnapshot(
      `./__toolsnaps__/${name}.snap.json`,
    );
  });
});
