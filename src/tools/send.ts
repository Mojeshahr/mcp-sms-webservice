import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import { call } from "../client.js";
import { changes, normalizeRecipient, normalizeSender } from "../numbers.js";
import { done, failed, guarded, sandboxNote } from "../reply.js";
import { shapeSent, type SentMessage } from "../sent.js";

export function registerSend(server: McpServer): void {
  server.registerTool(
    "Send",
    {
      title: "ارسال متن با درخواست GET",
      description: [
        "یک متن را به حداکثر ۹۹ گیرنده می‌فرستد. ساده‌ترین متد سرویس.",
        "",
        "برای کار عملیاتی SendBulk را ترجیح بدهید. این متد GET است و کلید حساب",
        "را داخل نشانی می‌گذارد، پس کلید در لاگ وب‌سرور و در هدر Referer ثبت",
        "می‌شود. ضمناً اینجا نمی‌شود برای هر گیرنده شناسه پی‌گیری داد، و بدون",
        "شناسه پی‌گیری بعد از timeout هیچ راه امنی برای فهمیدن اینکه پیامک ثبت",
        "شده یا نه وجود ندارد.",
        "",
        "این متد را وقتی به کار ببرید که کاربر صریحاً همین را خواسته باشد.",
      ].join("\n"),
      inputSchema: {
        text: z.string().min(1).describe("متن پیامک."),
        sender: z
          .string()
          .min(1)
          .describe("یکی از خطوط فعال حساب. فهرست را AccountInfo می‌دهد."),
        recipients: z
          .array(z.string().min(1))
          .min(1)
          .max(99)
          .describe(
            "شماره گیرندگان. شکل 09121112222 و +989121112222 و اعداد فارسی " +
              "هم پذیرفته و خودکار اصلاح می‌شود.",
          ),
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: false,
        openWorldHint: true,
      },
    },
    async ({ text, sender, recipients }) =>
      guarded(async () => {
        const numbers = recipients.map(normalizeRecipient);

        const answer = await call<SentMessage[]>(
          "Send",
          {
            Text: text,
            Sender: normalizeSender(sender),
            // این متد گیرندگان را رشته جداشده با کاما می‌خواهد، نه آرایه.
            Recipients: numbers.join(","),
          },
          { verb: "GET" },
        );
        if (!answer.ok) return failed(answer);

        const moved = changes(recipients, numbers);
        return done(answer.server, {
          ...sandboxNote(answer.server),
          ...(moved.length ? { normalized: moved } : {}),
          Result: shapeSent(answer.result),
        });
      }),
  );
}
