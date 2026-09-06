import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import { call } from "../client.js";
import { normalizeRecipient } from "../numbers.js";
import { done, failed, guarded, sandboxNote } from "../reply.js";
import { shapeSent, type SentMessage } from "../sent.js";
import { asNumberedFields, maxPlaceholders } from "../template.js";

export function registerSendTokenSingleByQuery(server: McpServer): void {
  server.registerTool(
    "SendTokenSingleByQuery",
    {
      title: "ارسال قالب به یک شماره با درخواست GET",
      description: [
        "واریانت GET همان SendTokenSingle. همان قالب، همان گیرنده، همان نتیجه.",
        "تنها فرقش این است که کلید حساب و مقادیر قالب داخل نشانی می‌روند.",
        "",
        "پیش‌فرض شما باید SendTokenSingle باشد، نه این. اینجا اگر قالب رمز",
        "یک‌بارمصرف باشد، خود رمز در لاگ وب‌سرور و در تاریخچه هر واسطی که نشانی",
        "را ببیند می‌ماند.",
        "",
        "این ابزار وقتی معنا دارد که کاربر صریحاً واریانت GET را خواسته باشد،",
        "مثلاً چون دارد یک ادغام قدیمی را عیب‌یابی می‌کند و می‌خواهد همان",
        "درخواستی را ببیند که سیستمش می‌فرستد.",
      ].join("\n"),
      inputSchema: {
        templateKey: z
          .string()
          .min(1)
          .describe("کلید قالب تأییدشده، از TokenList."),
        destination: z.string().min(1).describe("شماره گیرنده."),
        parameters: z
          .array(z.string())
          .max(maxPlaceholders)
          .optional()
          .describe(
            "مقادیر جای‌گاه‌های قالب، به‌ترتیب. درایه اول در {1} می‌نشیند.",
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

        const answer = await call<SentMessage[]>(
          "SendTokenSingle",
          {
            TemplateKey: templateKey,
            // در نشانی، شماره رشته می‌ماند و دست‌نخورده می‌رود.
            Destination: number,
            ...asNumberedFields(parameters ?? []),
          },
          { verb: "GET" },
        );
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
