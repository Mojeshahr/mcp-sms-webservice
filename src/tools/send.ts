import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import { refund } from "../budget.js";
import { sendingOutput } from "../output.js";
import { call } from "../client.js";
import { changes, normalizeRecipient } from "../numbers.js";
import { doneSent, failed, guarded } from "../reply.js";
import {
  budgetLine,
  dryRunReport,
  resolveSender,
  senderField,
  spend,
} from "../sending.js";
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
        sender: senderField("یکی از خطوط فعال حساب."),
        recipients: z
          .array(z.string().min(1))
          .min(1)
          .max(99)
          .describe(
            "شماره گیرندگان. شکل 09121112222 و +989121112222 و اعداد فارسی " +
              "هم پذیرفته و خودکار اصلاح می‌شود.",
          ),
        dryRun: z
          .boolean()
          .optional()
          .describe(
            "با true هیچ پیامکی نمی‌رود و هیچ اعتباری مصرف نمی‌شود؛ فقط " +
              "نتیجه نرمال‌سازی و تعداد پیامک گزارش می‌شود.",
          ),
      },
      outputSchema: sendingOutput,
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: false,
        openWorldHint: true,
      },
    },
    async ({ text, sender, recipients, dryRun }) =>
      guarded(async () => {
        const line = resolveSender(sender);
        const numbers = recipients.map(normalizeRecipient);
        const moved = changes(recipients, numbers);

        if (dryRun === true) {
          return dryRunReport({
            method: "Send",
            Sender: line,
            messages: numbers.length,
            textLength: text.length,
            ...(moved.length ? { normalized: moved } : {}),
            // همان شکلی که پنج ابزار ارسال دیگر می‌دهند. این متد شناسه
            // پی‌گیری ندارد، پس درایه‌ها فقط گیرنده دارند.
            recipients: numbers.map((number) => ({ Destination: number })),
            warning:
              "این متد شناسه پی‌گیری نمی‌پذیرد. اگر ارسال واقعی timeout بخورد، " +
              "راهی برای فهمیدن اینکه ثبت شده یا نه نخواهید داشت. SendBulk این " +
              "مشکل را ندارد.",
          });
        }

        spend(numbers.length);

        const answer = await call<SentMessage[]>(
          "Send",
          {
            Text: text,
            Sender: line,
            // این متد گیرندگان را رشته جداشده با کاما می‌خواهد، نه آرایه.
            Recipients: numbers.join(","),
          },
          { verb: "GET" },
        );

        if (!answer.ok) {
          if (answer.code !== null) refund(numbers.length);
          return failed(answer, budgetLine());
        }

        return doneSent(answer.server, {
          ...(moved.length ? { normalized: moved } : {}),
          Result: shapeSent(answer.result),
          ...budgetLine(),
        });
      }),
  );
}
