import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

import { accountInfoOutput } from "../output.js";
import { call } from "../client.js";
import { done, failed, guarded } from "../reply.js";

interface AccountDetail {
  Credit?: number;
  AvailableSenders?: Array<number | string>;
}

export function registerAccountInfo(server: McpServer): void {
  server.registerTool(
    "AccountInfo",
    {
      title: "اعتبار و خطوط حساب",
      description: [
        "اعتبار باقی‌مانده حساب و فهرست خطوطی که می‌توانند فرستنده باشند.",
        "",
        "سبک‌ترین متد سرویس: چیزی نمی‌فرستد، اعتباری مصرف نمی‌کند و از بررسی",
        "اعتبار معاف است. برای آزمودن اینکه کلید درست کار می‌کند همیشه امن است.",
        "",
        "اعتبار با «واحد» گزارش می‌شود، مثل «۹۵۹ واحد اعتبار». ریال و تومان",
        "ننویسید؛ سرویس واحد پولی اعلام نمی‌کند و هر دو حدس‌اند.",
        "",
        "اگر پاسخ فیلد warning داشت، یعنی از سرور آزمایشی آمده و عددش ساختگی",
        "است. آن را به‌عنوان اعتبار حساب کاربر گزارش نکنید.",
        "",
        "اگر شماره فرستنده را نمی‌دانید، پیش از هر ارسالی این را صدا بزنید.",
      ].join("\n"),
      outputSchema: accountInfoOutput,
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    async () =>
      guarded(async () => {
        const answer = await call<AccountDetail>("AccountInfo");
        if (!answer.ok) return failed(answer);

        return done(answer.server, {
          Credit: answer.result?.Credit ?? null,
          // واحد در پاسخ می‌آید تا مدل مجبور نباشد از توضیح ابزار به یادش
          // بیاورد. بدون این، هر بار یک واحد پول از خودش می‌سازد.
          creditUnit: "واحد",
          // خطوط int64 هستند و به‌صورت رشته برمی‌گردند تا رقمی از دست نرود.
          AvailableSenders: (answer.result?.AvailableSenders ?? []).map(String),
        });
      }),
  );
}
