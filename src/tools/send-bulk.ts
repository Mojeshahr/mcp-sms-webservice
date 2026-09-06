import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import { call, toId } from "../client.js";
import { changes, normalizeRecipient, normalizeSender } from "../numbers.js";
import { done, failed, guarded, sandboxNote } from "../reply.js";
import { shapeSent, type SentMessage } from "../sent.js";

export function registerSendBulk(server: McpServer): void {
  server.registerTool(
    "SendBulk",
    {
      title: "ارسال یک متن به چند گیرنده",
      description: [
        "یک متن واحد به چند گیرنده، و برای هر گیرنده یک شناسه پی‌گیری که خودتان",
        "تعیین می‌کنید.",
        "",
        "روش پیشنهادی برای ارسال متن آزاد. دو برتری بر Send دارد: کلید در بدنه",
        "می‌رود نه در نشانی، و شناسه پی‌گیری می‌پذیرد.",
        "",
        "شناسه پی‌گیری را جدی بگیرید. اگر درخواست timeout بخورد یا خطای ۱۰۰",
        "بدهد، تنها راه امن برای فهمیدن اینکه پیامک ثبت شده یا نه این است که",
        "همان شناسه را به StatusByUserTraceId بدهید. بدون آن، فرستادن دوباره",
        "یعنی احتمال ارسال دوباره به گیرنده.",
      ].join("\n"),
      inputSchema: {
        text: z.string().min(1).describe("متن پیامک، یکسان برای همه گیرندگان."),
        sender: z
          .string()
          .min(1)
          .describe("یکی از خطوط فعال حساب. فهرست را AccountInfo می‌دهد."),
        recipients: z
          .array(
            z.object({
              destination: z.string().min(1).describe("شماره گیرنده."),
              userTraceId: z
                .string()
                .regex(/^\d+$/)
                .optional()
                .describe(
                  "شناسه پی‌گیری دلخواه شما برای همین گیرنده، فقط رقم.",
                ),
            }),
          )
          .min(1)
          .max(99)
          .describe("حداکثر ۹۹ گیرنده."),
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
        const given = recipients.map((one) => one.destination);
        const numbers = given.map(normalizeRecipient);

        const answer = await call<SentMessage[]>("SendBulk", {
          Text: text,
          Sender: normalizeSender(sender),
          Recipients: recipients.map((one, index) => ({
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
