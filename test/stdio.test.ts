// قرارداد stdio.
//
// تنها آزمونی که سرور ساخته‌شده را واقعاً به‌عنوان یک فرایند جدا اجرا می‌کند.
// دلیلش یک چیز است: روی این ترابری، خروجی استاندارد کانال خود پروتکل است و
// یک console.log سرگردان — چه در کد ما، چه در یک وابستگی — پیام‌های JSON-RPC
// را خراب می‌کند. کلاینت آن را فقط به شکل «اتصال برقرار نشد» نشان می‌دهد،
// بدون هیچ سرنخی. هیچ آزمون درون‌فرایندی این را نمی‌گیرد.

import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { beforeAll, describe, expect, it } from "vitest";

const built = fileURLToPath(new URL("../dist/index.js", import.meta.url));

interface Run {
  readonly stdout: string;
  readonly stderr: string;
  readonly code: number | null;
}

/** سرور ساخته‌شده را اجرا می‌کند، چند پیام می‌دهد و stdin را می‌بندد. */
function run(messages: unknown[], env: NodeJS.ProcessEnv = {}): Promise<Run> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [built], {
      env: {
        ...process.env,
        PAYAM_RESAN_API_KEY: "123456-XXXXXXXXXXXXXXX",
        PAYAM_RESAN_ENV: "",
        ...env,
      },
      stdio: ["pipe", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";
    child.stdout.setEncoding("utf8").on("data", (chunk) => (stdout += chunk));
    child.stderr.setEncoding("utf8").on("data", (chunk) => (stderr += chunk));
    child.on("error", reject);
    child.on("close", (code) => resolve({ stdout, stderr, code }));

    for (const message of messages) {
      child.stdin.write(JSON.stringify(message) + "\n");
    }
    child.stdin.end();
  });
}

/**
 * پاسخ یک شناسه مشخص را از خروجی یک اجرا بیرون می‌کشد.
 *
 * یک بار در اجرای کامل مجموعه، یکی از همین آزمون‌ها شکست خورد و دیگر
 * بازتولید نشد — چهارده اجرای بعدی سبز بودند و تنها فرضیه (گم شدن پاسخ بر اثر
 * بسته شدن زودهنگام stdin) با چهل اجرای موازی سنجیده و رد شد. علتش معلوم
 * نماند.
 *
 * پس اینجا علت درست نمی‌شود؛ فقط کاری می‌شود که اگر دوباره رخ داد، شکست
 * بگوید چه دیده است. پیش از این، پاسخ نیامده به TypeError خام تبدیل می‌شد و
 * هیچ سرنخی نمی‌داد.
 */
function responseTo(run: Run, id: number): Record<string, unknown> {
  const lines = run.stdout.trim().split("\n").filter(Boolean);
  const broken: string[] = [];
  const parsed: Array<{ id?: number; result?: unknown }> = [];

  for (const line of lines) {
    try {
      parsed.push(JSON.parse(line));
    } catch {
      broken.push(line.slice(0, 120));
    }
  }

  const found = parsed.find((message) => message.id === id);
  if (found?.result !== undefined) return found.result as Record<string, unknown>;

  throw new Error(
    [
      `پاسخی با شناسه ${id} در خروجی نبود.`,
      `خط‌های stdout: ${lines.length}، قابل تجزیه: ${parsed.length}` +
        (broken.length ? `، خراب: ${JSON.stringify(broken)}` : ""),
      `شناسه‌های دیده‌شده: ${JSON.stringify(parsed.map((m) => m.id))}`,
      `کد خروج: ${run.code}`,
      `stderr: ${run.stderr.trim().slice(0, 300) || "(خالی)"}`,
    ].join("\n"),
  );
}

const handshake = [
  {
    jsonrpc: "2.0",
    id: 1,
    method: "initialize",
    params: {
      protocolVersion: "2025-06-18",
      capabilities: {},
      clientInfo: { name: "smoke", version: "0.0.0" },
    },
  },
  { jsonrpc: "2.0", method: "notifications/initialized" },
];

let session: Run;

beforeAll(async () => {
  if (!existsSync(built)) {
    throw new Error("dist/index.js نیست. پیش از آزمون npm run build لازم است.");
  }
  session = await run([...handshake, { jsonrpc: "2.0", id: 2, method: "tools/list" }]);
}, 30_000);

describe("پاکی خروجی استاندارد", () => {
  it("هر خط stdout یک پیام JSON-RPC معتبر است", () => {
    const lines = session.stdout.trim().split("\n");
    expect(lines.length).toBeGreaterThan(0);

    for (const line of lines) {
      // اگر اینجا بشکند، جایی یک console.log هست. متن خط می‌گوید کجا.
      const message = JSON.parse(line) as { jsonrpc?: string };
      expect(message.jsonrpc, line.slice(0, 120)).toBe("2.0");
    }
  });

  it("هیچ پیامی نویسه سطر جدید تودرتو ندارد", () => {
    // پروتکل می‌گوید پیام‌ها با سطر جدید جدا می‌شوند و خودشان نباید سطر
    // جدید داشته باشند. تعداد خط‌ها باید با تعداد پیام‌ها یکی باشد.
    const lines = session.stdout.trim().split("\n");
    expect(lines.every((line) => line.trim().startsWith("{"))).toBe(true);
  });

  it("پیام آدم‌خوان به stderr می‌رود، نه stdout", () => {
    expect(session.stderr).toMatch(/سرور MCP پیام رسان/);
    expect(session.stdout).not.toMatch(/سرور MCP پیام رسان/);
  });
});

describe("دست دادن", () => {
  it("هر یازده ابزار را اعلام می‌کند", () => {
    const result = responseTo(session, 2) as { tools: Array<{ name: string }> };
    expect(result.tools).toHaveLength(11);
  });

  it("نسخه سرور را با نام اعلام می‌کند", () => {
    const result = responseTo(session, 1) as {
      serverInfo: { name: string; version: string };
    };
    expect(result.serverInfo.name).toBe("payam-resan");
    expect(result.serverInfo.version).toMatch(/^\d+\.\d+\.\d+$/);
  });

  // این فیلدها را کلاینت به آدم نشان می‌دهد و تقریباً هیچ سروری پرشان
  // نمی‌کند. نسخه هم باید با package.json یکی باشد، چون در دو جا نوشتنش
  // یعنی روزی از هم دور می‌افتند.
  it("عنوان و نشانی و توضیح را هم اعلام می‌کند", () => {
    const info = (responseTo(session, 1) as {
      serverInfo: Record<string, unknown>;
    }).serverInfo;

    expect(info.title).toBeTruthy();
    expect(info.websiteUrl).toMatch(/^https:\/\//);
    expect(info.description).toBeTruthy();
  });

  // آیکون باید data URI باشد، نه نشانی. نشانی یعنی وابستگی به عمومی ماندن
  // مخزن و رسیدن شبکه، و اگر بشکند کلاینت جای خالی نشان می‌دهد.
  it("آیکون را بدون وابستگی به شبکه اعلام می‌کند", () => {
    const info = (responseTo(session, 1) as {
      serverInfo: { icons?: Array<{ src: string; mimeType?: string }> };
    }).serverInfo;

    expect(info.icons).toHaveLength(1);
    const first = info.icons?.[0];
    expect(first?.src).toMatch(/^data:image\/svg\+xml;base64,/);
    expect(first?.mimeType).toBe("image/svg+xml");
    expect(first?.src).not.toMatch(/^https?:/);
  });

  it("نسخه اعلام‌شده همان نسخه package.json است", async () => {
    const { version } = (await import("../package.json", {
      with: { type: "json" },
    })) as unknown as { version: string };

    const info = (responseTo(session, 1) as {
      serverInfo: { version: string };
    }).serverInfo;

    expect(info.version).toBe(version);
  });
});

describe("خاموش شدن", () => {
  // بستن stdin تنها سیگنال قابل اتکای خاموش شدن است. سروری که پس از آن
  // نمی‌میرد، پشت سر کلاینت فرایند جا می‌گذارد.
  it("با بسته شدن stdin بی‌درنگ بیرون می‌آید", () => {
    expect(session.code).toBe(0);
  }, 10_000);
});

describe("تنظیم غلط", () => {
  // این را یک آزمون دستی پیدا کرد، نه آزمون خودکار: خواندن سقف در خط وضعیت
  // بود و خطایش بیرون از هر guarded می‌افتاد، پس فرایند با stack trace
  // می‌مرد و کلاینت فقط «ارتباط قطع شد» می‌دید.
  it.each(["-1", "abc", "99.5"])(
    "مقدار %o را با جمله خوانا رد می‌کند، نه با stack trace",
    async (value) => {
      const broken = await run(handshake, {
        PAYAM_RESAN_MAX_MESSAGES: value,
      });

      expect(broken.code).toBe(1);
      expect(broken.stderr).toMatch(/سرور MCP پیام رسان بالا نیامد/);
      expect(broken.stderr).toMatch(/PAYAM_RESAN_MAX_MESSAGES/);
      expect(broken.stderr).not.toMatch(/\s+at\s/);
      // حتی در شکست هم چیزی که پیام پروتکل نیست به stdout نمی‌رود.
      expect(broken.stdout).toBe("");
    },
    30_000,
  );

  it("سقف معتبر را می‌پذیرد و در خط وضعیت می‌گوید", async () => {
    const fine = await run(handshake, { PAYAM_RESAN_MAX_MESSAGES: "250" });

    expect(fine.code).toBe(0);
    expect(fine.stderr).toMatch(/سقف این نشست 250 پیامک است/);
  }, 30_000);
});

describe("سقف کوچک", () => {
  // سقف زیر یک فراخوان پر، یک خواسته درست است نه یک اشتباه. سرور بالا می‌آید،
  // هر یازده ابزار را اعلام می‌کند، و فقط در خط وضعیت پیامدش را می‌گوید.
  it("سرور را از کار نمی‌اندازد", async () => {
    const small = await run(
      [...handshake, { jsonrpc: "2.0", id: 2, method: "tools/list" }],
      { PAYAM_RESAN_MAX_MESSAGES: "30" },
    );

    expect(small.code).toBe(0);
    const result = responseTo(small, 2) as { tools: unknown[] };
    expect(result.tools).toHaveLength(11);
  }, 30_000);

  it("در خط وضعیت می‌گوید ارسال گروهی بزرگ رد می‌شود", async () => {
    const small = await run(handshake, { PAYAM_RESAN_MAX_MESSAGES: "30" });

    expect(small.stderr).toMatch(/سقف این نشست 30 پیامک است/);
    expect(small.stderr).toMatch(/کمتر از یک فراخوان پر/);
  }, 30_000);

  it("سقف صفر را می‌پذیرد و PAYAM_RESAN_READONLY را پیشنهاد می‌کند", async () => {
    const none = await run(handshake, { PAYAM_RESAN_MAX_MESSAGES: "0" });

    expect(none.code).toBe(0);
    expect(none.stderr).toMatch(/PAYAM_RESAN_READONLY صریح‌تر است/);
  }, 30_000);
});

describe("حالت فقط‌خواندنی روی فرایند واقعی", () => {
  it("پنج ابزار اعلام می‌شود و خط وضعیت آن را می‌گوید", async () => {
    const locked = await run(
      [...handshake, { jsonrpc: "2.0", id: 2, method: "tools/list" }],
      { PAYAM_RESAN_READONLY: "1" },
    );

    const result = responseTo(locked, 2) as { tools: Array<{ name: string }> };
    expect(result.tools).toHaveLength(5);
    expect(result.tools.every((tool) => !tool.name.startsWith("Send"))).toBe(
      true,
    );
    expect(locked.stderr).toMatch(/هیچ ابزار ارسالی ثبت نشد/);
  }, 30_000);
});

describe("انتخاب سرور", () => {
  it("بدون متغیر محیطی، آزمایشی بودن را اعلام می‌کند", () => {
    expect(session.stderr).toMatch(/آزمایشی/);
    expect(session.stderr).toMatch(/پیامکی ارسال نمی‌شود/);
  });

  it("با production هشدار مصرف اعتبار می‌دهد", async () => {
    const production = await run(handshake, {
      PAYAM_RESAN_ENV: "production",
    });

    expect(production.stderr).toMatch(/عملیاتی/);
    expect(production.stderr).toMatch(/اعتبار مصرف می‌شود/);
    expect(production.stdout).not.toMatch(/عملیاتی/);
  }, 30_000);
});
