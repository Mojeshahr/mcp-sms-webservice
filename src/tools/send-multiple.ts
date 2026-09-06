import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import { call, toId } from "../client.js";
import { changes, normalizeRecipient, normalizeSender } from "../numbers.js";
import { done, failed, guarded, sandboxNote } from "../reply.js";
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
              sender: z
                .string()
                .min(1)
                .describe("خط فرستنده برای همین گیرنده."),
              userTraceId: z
                .string()
                .regex(/^\d+$/)
                .optional()
                .describe("شناسه پی‌گیری دلخواه شما، فقط رقم."),
            }),
          )
          .min(1)
          .max(99)
          .describe("حداکثر ۹۹ گیرنده، هر کدام با متن و خط فرستنده خودش."),
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: false,
        openWorldHint: true,
      },
    },
    async ({ recipients }) =>
      guarded(async () => {
        const given = recipients.map((one) => one.destination);
        const numbers = given.map(normalizeRecipient);

        const answer = await call<SentMessage[]>("SendMultiple", {
          Recipients: recipients.map((one, index) => ({
            Sender: toId(normalizeSender(one.sender)),
            Text: one.text,
            Destination: toId(numbers[index] as string),
            ...(one.userTraceId === undefined
              ? {}
              : { UserTraceId: toId(one.userTraceId) }),
          })),
        });
        if (!answer.ok) return failed(answer);

        const moved = changes(given, numbers);
        return done(answer.server, {
          ...sandboxNote(answer.server),
          ...(moved.length ? { normalized: moved } : {}),
          Result: shapeSent(answer.result),
        });
      }),
  );
}
