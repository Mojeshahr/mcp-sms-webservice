import { z } from "zod";
import { refund } from "../budget.js";
import { sendingOutput } from "../output.js";
import { call, toId } from "../client.js";
import { normalizeRecipient } from "../numbers.js";
import { doneSent, failed, guarded } from "../reply.js";
import { budgetLine, dryRunReport, spend } from "../sending.js";
import { shapeSent } from "../sent.js";
import { asNumberedFields, maxPlaceholders } from "../template.js";
export function registerSendTokenSingle(server) {
    server.registerTool("SendTokenSingle", {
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
                .describe("مقادیر جای‌گاه‌های قالب، به‌ترتیب. درایه اول در {1} می‌نشیند، " +
                "دومی در {2} و همین‌طور تا حداکثر ده‌تا. فقط به تعداد جای‌گاه‌های " +
                "خود قالب مقدار بدهید."),
            dryRun: z
                .boolean()
                .optional()
                .describe("با true هیچ پیامکی نمی‌رود و هیچ اعتباری مصرف نمی‌شود؛ فقط " +
                "نتیجه نرمال‌سازی گزارش می‌شود."),
        },
        outputSchema: sendingOutput,
        annotations: {
            readOnlyHint: false,
            destructiveHint: true,
            idempotentHint: false,
            openWorldHint: true,
        },
    }, async ({ templateKey, destination, parameters, dryRun }) => guarded(async () => {
        const number = normalizeRecipient(destination);
        const moved = number === destination
            ? []
            : [{ given: destination, sent: number }];
        if (dryRun === true) {
            return dryRunReport({
                method: "SendTokenSingle",
                TemplateKey: templateKey,
                messages: 1,
                ...(moved.length ? { normalized: moved } : {}),
                Destination: number,
                parameters: parameters ?? [],
                warning: "این متد شناسه پی‌گیری نمی‌پذیرد و UserTraceId پاسخ همیشه null " +
                    "است. اگر ارسال واقعی timeout بخورد، راهی برای فهمیدن اینکه ثبت " +
                    "شده یا نه نخواهید داشت. SendTokenMulti حتی برای یک گیرنده هم " +
                    "این مشکل را ندارد.",
            });
        }
        spend(1);
        const answer = await call("SendTokenSingle", {
            TemplateKey: templateKey,
            Destination: toId(number),
            ...asNumberedFields(parameters ?? []),
        });
        if (!answer.ok) {
            if (answer.code !== null)
                refund(1);
            return failed(answer, budgetLine());
        }
        return doneSent(answer.server, {
            ...(moved.length ? { normalized: moved } : {}),
            Result: shapeSent(answer.result),
            ...budgetLine(),
        });
    }));
}
