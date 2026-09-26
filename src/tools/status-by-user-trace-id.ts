import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import { statusOutput } from "../output.js";
import { call, toId } from "../client.js";
import { done, failed, guarded } from "../reply.js";
import { shapeStatuses, type StatusItem } from "../status.js";

export function registerStatusByUserTraceId(server: McpServer): void {
  server.registerTool(
    "StatusByUserTraceId",
    {
      title: "وضعیت پیامک با شناسه پی‌گیری خودتان",
      description: [
        "همان StatusById، ولی با شناسه‌هایی که خودتان هنگام ارسال تعیین",
        "کرده‌اید.",
        "",
        "یک کاربرد مهم دارد: بعد از timeout یا خطای ۱۰۰ نباید کورکورانه دوباره",
        "فرستاد، چون ممکن است پیامک ثبت شده باشد. اگر هنگام ارسال UserTraceId",
        "داده باشید، این متد می‌گوید ثبت شده یا نه. این تنها راه امن است.",
        "",
        "معنای disposition در پاسخ همان است که در StatusById.",
        "",
        "اگر پیامکی بدون شناسه پی‌گیری فرستاده شده باشد، سرویس در این فیلد همان",
        "Id سامانه را برمی‌گرداند، نه null. پس نبودن شناسه را از روی این فیلد",
        "تشخیص ندهید.",
      ].join("\n"),
      inputSchema: {
        userTraceIds: z
          .array(
            z
              .string()
              .regex(/^\d+$/, "شناسه فقط رقم است، بدون فاصله و علامت."),
          )
          .min(1)
          .describe(
            'شناسه‌های پی‌گیری خودتان، به‌صورت رشته. مثال: ["45001"]',
          ),
      },
      outputSchema: statusOutput,
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    async ({ userTraceIds }) =>
      guarded(async () => {
        const answer = await call<StatusItem[]>("StatusByUserTraceId", {
          UserTraceIds: userTraceIds.map(toId),
        });
        if (!answer.ok) return failed(answer);

        return done(answer.server, { Result: shapeStatuses(answer.result) });
      }),
  );
}
