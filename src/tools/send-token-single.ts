import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import { call, toId } from "../client.js";
import { normalizeRecipient } from "../numbers.js";
import { done, failed, guarded, sandboxNote } from "../reply.js";
import { shapeSent, type SentMessage } from "../sent.js";
import { asNumberedFields, maxPlaceholders } from "../template.js";

export function registerSendTokenSingle(server: McpServer): void {
  server.registerTool(
    "SendTokenSingle",
    {
      title: "ارسال قالب به یک شماره",
      description: [
        "مسیر معمول رمز یک‌بارمصرف. یک قالب تأییدشده را با مقادیرش به یک شماره",
        "می‌فرستد. خط فرستنده را سامانه از روی خود قالب انتخاب می‌کند، پس اینجا",
        "شماره فرستنده ورودی ندارد.",
        "",
        "کلید قالب را از TokenList بگیرید. فقط قالبی که sendable آن true است",
        "کار می‌کند.",
        "",
        "برای رمز یک‌بارمصرف همین ابزار درست است، نه SendTokenSingleByQuery.",
        "این یکی مقادیر را در بدنه درخواست می‌فرستد، پس خود رمز در نشانی و در",
        "لاگ وب‌سرور ثبت نمی‌شود.",
        "",
        "این متد شناسه پی‌گیری نمی‌پذیرد و UserTraceId پاسخ همیشه null است. اگر",
        "شناسه پی‌گیری لازم دارید، SendTokenMulti را حتی برای یک گیرنده هم",
        "می‌شود به کار برد.",
      ].join("\n"),
      inputSchema: {
        templateKey: z
          .string()
          .min(1)
          .describe("کلید قالب تأییدشده، از TokenList. به بزرگ و کوچک بودن حروف حساس نیست."),
        destination: z.string().min(1).describe("شماره گیرنده."),
        parameters: z
          .array(z.string())
          .max(maxPlaceholders)
          .optional()
          .describe(
            "مقادیر جای‌گاه‌های قالب، به‌ترتیب. درایه اول در {1} می‌نشیند، " +
              "دومی در {2} و همین‌طور تا حداکثر ده‌تا. فقط به تعداد جای‌گاه‌های " +
              "خود قالب مقدار بدهید.",
          ),
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: false,
        openWorldHint: true,
      },
    },
    async ({ templateKey, destination, parameters }) =>
      guarded(async () => {
        const number = normalizeRecipient(destination);

        const answer = await call<SentMessage[]>("SendTokenSingle", {
          TemplateKey: templateKey,
          Destination: toId(number),
          ...asNumberedFields(parameters ?? []),
        });
        if (!answer.ok) return failed(answer);

        return done(answer.server, {
          ...sandboxNote(answer.server),
          ...(number === destination
            ? {}
            : { normalized: [{ given: destination, sent: number }] }),
          Result: shapeSent(answer.result),
        });
      }),
  );
}
