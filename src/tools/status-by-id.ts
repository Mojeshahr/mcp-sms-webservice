import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import { statusOutput } from "../output.js";
import { call, toId } from "../client.js";
import { done, failed, guarded } from "../reply.js";
import { shapeStatuses, type StatusItem } from "../status.js";

export function registerStatusById(server: McpServer): void {
  server.registerTool(
    "StatusById",
    {
      title: "وضعیت پیامک با شناسه سامانه",
      description: [
        "وضعیت یک یا چند پیامک را با Id سامانه می‌گیرد، همان شناسه‌ای که متدهای",
        "ارسال برگردانده‌اند.",
        "",
        "وضعیت بلافاصله نهایی نیست. هر درایه پاسخ یک disposition دارد که می‌گوید",
        "کار تمام است یا نه:",
        "",
        "  pending    هنوز در راه است، بعداً دوباره استعلام کنید",
        "  final      دیگر عوض نمی‌شود، استعلام را متوقف کنید",
        "  not-sent   اصلاً ارسال نشد، مانع را رفع کنید",
        "  not-found  این شناسه در حساب نیست",
        "",
        "وضعیت pending را دوباره استعلام کنید، نه دوباره ارسال. فاصله استعلام‌ها",
        "را کمتر از چند دقیقه نگذارید، وگرنه به خطای ۲۰ می‌خورید.",
        "",
        "اگر شناسه سامانه را ندارید ولی هنگام ارسال UserTraceId داده‌اید، از",
        "StatusByUserTraceId استفاده کنید.",
      ].join("\n"),
      inputSchema: {
        ids: z
          .array(
            z
              .string()
              .regex(/^\d+$/, "شناسه فقط رقم است، بدون فاصله و علامت."),
          )
          .min(1)
          .describe(
            "شناسه‌های سامانه، به‌صورت رشته تا رقمی از دست نرود. مثال: " +
              '["687330950172013"]',
          ),
      },
      outputSchema: statusOutput,
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    async ({ ids }) =>
      guarded(async () => {
        const answer = await call<StatusItem[]>("StatusById", {
          Ids: ids.map(toId),
        });
        if (!answer.ok) return failed(answer);

        return done(answer.server, { Result: shapeStatuses(answer.result) });
      }),
  );
}
