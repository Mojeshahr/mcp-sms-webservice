import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

import { call } from "../client.js";
import { done, failed, guarded } from "../reply.js";

interface InboxItem {
  Id?: number | string;
  Text?: string;
  Form?: number | string;
  To?: number | string;
  Time?: string;
}

export function registerGetInbox(server: McpServer): void {
  server.registerTool(
    "GetInbox",
    {
      title: "پیامک‌های دریافتی",
      description: [
        "پیامک‌هایی که کاربران به خطوط حساب فرستاده‌اند.",
        "",
        "این یک استعلام است، نه webhook: سامانه چیزی به سرور شما نمی‌فرستد و",
        "باید خودتان دوره‌ای صدایش بزنید.",
        "",
        "نام فیلد فرستنده در پاسخ Form است، نه From. غلط املایی در خود سرویس",
        "است و عمداً اصلاح نشده تا پاسخ با مستندات یکی بماند.",
      ].join("\n"),
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    async () =>
      guarded(async () => {
        const answer = await call<InboxItem[]>("GetInbox");
        if (!answer.ok) return failed(answer);

        const messages = (answer.result ?? []).map((message) => ({
          Id: message.Id === undefined ? null : String(message.Id),
          Text: message.Text ?? null,
          // نام فیلد عمداً Form می‌ماند، همان‌طور که سرویس می‌دهد.
          Form: message.Form === undefined ? null : String(message.Form),
          To: message.To === undefined ? null : String(message.To),
          Time: message.Time ?? null,
        }));

        return done(answer.server, { Result: messages });
      }),
  );
}
