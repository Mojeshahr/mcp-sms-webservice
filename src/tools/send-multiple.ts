import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import { refund } from "../budget.js";
import { sendingOutput } from "../output.js";
import { call, toId } from "../client.js";
import { changes, normalizeRecipient } from "../numbers.js";
import { doneSent, failed, guarded } from "../reply.js";
import {
  budgetLine,
  dryRunReport,
  resolveSender,
  senderField,
  spend,
  traceIdFor,
} from "../sending.js";
import { shapeSent, type SentMessage } from "../sent.js";

export function registerSendMultiple(server: McpServer): void {
  server.registerTool(
    "SendMultiple",
    {
      title: "ارسال متن‌های متفاوت به گیرندگان متفاوت",
      description: [
        "هر گیرنده متن و خط فرستنده خودش را دارد. برای پیام‌های شخصی‌سازی‌شده",
        "که با یک قالب ثابت پوشش داده نمی‌شوند.",
        "",
        "اگر متن همه گیرندگان یکی است، SendBulk را به کار ببرید؛ همان کار را با",
        "ورودی کوچک‌تر انجام می‌دهد.",
        "",
        "اگر متن‌ها فقط در چند مقدار با هم فرق دارند و یک قالب تأییدشده برایشان",
        "هست، SendTokenMulti مناسب‌تر است.",
      ].join("\n"),
      inputSchema: {
        recipients: z
          .array(
            z.object({
              destination: z.string().min(1).describe("شماره گیرنده."),
              text: z.string().min(1).describe("متن اختصاصی همین گیرنده."),
              sender: senderField("خط فرستنده برای همین گیرنده."),
              userTraceId: z
                .string()
                .regex(/^\d+$/)
                .optional()
                .describe(
                  "شناسه پی‌گیری دلخواه شما، فقط رقم. اگر ندهید، سرور یکی " +
                    "می‌سازد.",
                ),
            }),
          )
          .min(1)
          .max(99)
          .describe("حداکثر ۹۹ گیرنده، هر کدام با متن و خط فرستنده خودش."),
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
    async ({ recipients, dryRun }) =>
      guarded(async () => {
        const given = recipients.map((one) => one.destination);
        const numbers = given.map(normalizeRecipient);
        const lines = recipients.map((one) => resolveSender(one.sender));
        const traces = recipients.map((one) => traceIdFor(one.userTraceId));
        const moved = changes(given, numbers);

        if (dryRun === true) {
          return dryRunReport({
            method: "SendMultiple",
            messages: numbers.length,
            ...(moved.length ? { normalized: moved } : {}),
            recipients: numbers.map((number, index) => ({
              Destination: number,
              Sender: lines[index] ?? null,
              textLength: recipients[index]?.text.length ?? 0,
              UserTraceId: traces[index]?.value ?? null,
              traceIdMintedByServer: traces[index]?.mint ?? false,
            })),
          });
        }

        spend(numbers.length);

        const answer = await call<SentMessage[]>("SendMultiple", {
          Recipients: recipients.map((one, index) => ({
            Sender: toId(lines[index] as string),
            Text: one.text,
            Destination: toId(numbers[index] as string),
            UserTraceId: toId(traces[index]?.value as string),
          })),
        });

        if (!answer.ok) {
          if (answer.code !== null) refund(numbers.length);
          return failed(answer, budgetLine());
        }

        return doneSent(answer.server, {
          ...(moved.length ? { normalized: moved } : {}),
          ...(traces.some((one) => one.mint)
            ? {
                traceIdsMintedByServer:
                  "شناسه‌های پی‌گیری این پاسخ را سرور ساخته است. برای پی‌گیری " +
                  "وضعیت، همان‌ها را به StatusByUserTraceId بدهید.",
              }
            : {}),
          Result: shapeSent(answer.result),
          ...budgetLine(),
        });
      }),
  );
}
