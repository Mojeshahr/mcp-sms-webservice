import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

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
        "اگر شماره فرستنده را نمی‌دانید، پیش از هر ارسالی این را صدا بزنید.",
      ].join("\n"),
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    async () =>
      guarded(async () => {
        const answer = await call<AccountDetail>("AccountInfo");
        if (!answer.ok) return failed(answer);

        return done(answer.server, {
          Credit: answer.result?.Credit ?? null,
          // خطوط int64 هستند و به‌صورت رشته برمی‌گردند تا رقمی از دست نرود.
          AvailableSenders: (answer.result?.AvailableSenders ?? []).map(String),
        });
      }),
  );
}
