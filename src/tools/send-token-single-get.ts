import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import { refund } from "../budget.js";
import { sendingOutput } from "../output.js";
import { call } from "../client.js";
import { normalizeRecipient } from "../numbers.js";
import { doneSent, failed, guarded } from "../reply.js";
import { budgetLine, dryRunReport, spend } from "../sending.js";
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
        dryRun: z
          .boolean()
          .optional()
          .describe(
            "با true هیچ پیامکی نمی‌رود و هیچ اعتباری مصرف نمی‌شود؛ فقط " +
              "نتیجه نرمال‌سازی گزارش می‌شود.",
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
    async ({ templateKey, destination, parameters, dryRun }) =>
      guarded(async () => {
        const number = normalizeRecipient(destination);
        const moved =
          number === destination
            ? []
            : [{ given: destination, sent: number }];

        if (dryRun === true) {
          return dryRunReport({
            method: "SendTokenSingleByQuery",
            TemplateKey: templateKey,
            messages: 1,
            ...(moved.length ? { normalized: moved } : {}),
            Destination: number,
            parameters: parameters ?? [],
            warning:
              "این متد شناسه پی‌گیری نمی‌پذیرد و UserTraceId پاسخ همیشه null " +
              "است. اگر ارسال واقعی timeout بخورد، راهی برای فهمیدن اینکه ثبت " +
              "شده یا نه نخواهید داشت. SendTokenMulti حتی برای یک گیرنده هم " +
              "این مشکل را ندارد.",
          });
        }

        spend(1);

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
        if (!answer.ok) {
          if (answer.code !== null) refund(1);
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
