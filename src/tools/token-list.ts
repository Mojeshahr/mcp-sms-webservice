import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

import { tokenListOutput } from "../output.js";
import { call, chosenServer } from "../client.js";
import { describeTemplateStatus } from "../codes.js";
import { done, failed, guarded } from "../reply.js";

interface TemplateDetail {
  Key?: string;
  TextTemplate?: string;
  VoiceTemplate?: string | null;
  Status?: number;
}

export function registerTokenList(server: McpServer): void {
  server.registerTool(
    "TokenList",
    {
      title: "فهرست قالب‌ها",
      description: [
        "قالب‌های تعریف‌شده حساب، با کلید و متن و وضعیت تأییدشان.",
        "",
        "برای پیدا کردن TemplateKey که متدهای ارسال قالب لازم دارند. فقط قالبی",
        "که sendable آن true است قابل ارسال است؛ بقیه یا در انتظار بررسی‌اند یا",
        "رد شده‌اند. با قالب تأییدنشده ارسال نکنید، شکست می‌خورد.",
        "",
        "این متد روی سرور آزمایشی پیاده نشده و ۴۰۴ می‌دهد، پس همیشه از سرور",
        "عملیاتی خوانده می‌شود. چیزی نمی‌فرستد و اعتباری مصرف نمی‌کند.",
      ].join("\n"),
      outputSchema: tokenListOutput,
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    async () =>
      guarded(async () => {
        // تنها متدی که از پیش‌فرض سندباکس مستثنا است. spec می‌گوید روی سرور
        // آزمایشی پیاده نشده و از بررسی اعتبار هم معاف است، پس رفتن به سرور
        // عملیاتی نه چیزی می‌فرستد و نه اعتباری خرج می‌کند.
        const answer = await call<TemplateDetail[]>(
          "TokenList",
          {},
          { on: "production" },
        );
        if (!answer.ok) {
          // این تنها ابزاری است که حتی در حالت سندباکس هم به سرور عملیاتی
          // می‌رود، پس تنها ابزاری است که کلید معتبر عملیاتی می‌خواهد. بدون
          // این توضیح، کاربری که با کلید آزمون کار می‌کند فقط «ApiKey
          // نادرست است» می‌بیند و دنبال ایراد در جای اشتباه می‌گردد.
          return failed(
            answer,
            chosenServer() === "sandbox"
              ? {
                  note:
                    "سرور آزمایشی این متد را ندارد، پس درخواست به سرور عملیاتی رفت. " +
                    "برخلاف بقیه ابزارها، این یکی کلیدی می‌خواهد که روی سرور عملیاتی " +
                    "معتبر باشد. اگر بقیه ابزارها کار می‌کنند و فقط این خطا می‌دهد، " +
                    "کلیدتان روی سرور عملیاتی فعال نیست.",
                }
              : {},
          );
        }

        const templates = (answer.result ?? []).map((template) => {
          const status =
            template.Status === undefined
              ? undefined
              : describeTemplateStatus(template.Status);
          return {
            Key: template.Key ?? null,
            TextTemplate: template.TextTemplate ?? null,
            VoiceTemplate: template.VoiceTemplate ?? null,
            Status: template.Status ?? null,
            meaning: status?.fa ?? "وضعیت ناشناخته",
            sendable: status?.sendable ?? false,
          };
        });

        return done(answer.server, {
          ...(chosenServer() === "sandbox"
            ? {
                note:
                  "سرور آزمایشی این متد را ندارد، پس فهرست از سرور عملیاتی " +
                  "خوانده شد. چیزی ارسال نشد و اعتباری مصرف نشد.",
              }
            : {}),
          Result: templates,
        });
      }),
  );
}
