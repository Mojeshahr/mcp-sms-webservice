import { z } from "zod";
import { refund } from "../budget.js";
import { sendingOutput } from "../output.js";
import { call, toId } from "../client.js";
import { changes, normalizeRecipient } from "../numbers.js";
import { doneSent, failed, guarded } from "../reply.js";
import { budgetLine, dryRunReport, resolveSender, senderField, spend, traceIdFor, } from "../sending.js";
import { shapeSent } from "../sent.js";
export function registerSendBulk(server) {
    server.registerTool("SendBulk", {
        title: "ارسال یک متن به چند گیرنده",
        description: [
            "یک متن واحد به چند گیرنده، و برای هر گیرنده یک شناسه پی‌گیری.",
            "",
            "روش پیشنهادی برای ارسال متن آزاد. دو برتری بر Send دارد: کلید در بدنه",
            "می‌رود نه در نشانی، و شناسه پی‌گیری می‌پذیرد.",
            "",
            "شناسه پی‌گیری را اگر ندهید سرور خودش می‌سازد و در پاسخ برمی‌گرداند.",
            "نگهش دارید. اگر درخواست timeout بخورد یا خطای ۱۰۰ بدهد، تنها راه امن",
            "برای فهمیدن اینکه پیامک ثبت شده یا نه این است که همان شناسه را به",
            "StatusByUserTraceId بدهید. فرستادن دوباره یعنی احتمال پیامک تکراری",
            "برای گیرنده.",
            "",
            "پیش از ارسال واقعی، یک بار با dryRun صدا بزنید. شماره‌های نرمال‌شده و",
            "تعداد پیامک را بدون فرستادن چیزی نشان می‌دهد.",
        ].join("\n"),
        inputSchema: {
            text: z.string().min(1).describe("متن پیامک، یکسان برای همه گیرندگان."),
            sender: senderField("یکی از خطوط فعال حساب."),
            recipients: z
                .array(z.object({
                destination: z.string().min(1).describe("شماره گیرنده."),
                userTraceId: z
                    .string()
                    .regex(/^\d+$/)
                    .optional()
                    .describe("شناسه پی‌گیری دلخواه شما برای همین گیرنده، فقط رقم. اگر " +
                    "ندهید، سرور یکی می‌سازد."),
            }))
                .min(1)
                .max(99)
                .describe("حداکثر ۹۹ گیرنده."),
            dryRun: z
                .boolean()
                .optional()
                .describe("با true هیچ پیامکی نمی‌رود و هیچ اعتباری مصرف نمی‌شود؛ فقط " +
                "نتیجه نرمال‌سازی و تعداد پیامک گزارش می‌شود."),
        },
        outputSchema: sendingOutput,
        annotations: {
            readOnlyHint: false,
            destructiveHint: true,
            idempotentHint: false,
            openWorldHint: true,
        },
    }, async ({ text, sender, recipients, dryRun }) => guarded(async () => {
        // نرمال‌سازی و انتخاب خط پیش از هر چیز، تا dryRun هم دقیقاً همان
        // اعتبارسنجی‌ای را بخورد که ارسال واقعی می‌خورد.
        const line = resolveSender(sender);
        const given = recipients.map((one) => one.destination);
        const numbers = given.map(normalizeRecipient);
        const traces = recipients.map((one) => traceIdFor(one.userTraceId));
        const moved = changes(given, numbers);
        if (dryRun === true) {
            return dryRunReport({
                method: "SendBulk",
                Sender: line,
                messages: numbers.length,
                textLength: text.length,
                ...(moved.length ? { normalized: moved } : {}),
                recipients: numbers.map((number, index) => ({
                    Destination: number,
                    UserTraceId: traces[index]?.value ?? null,
                    traceIdMintedByServer: traces[index]?.mint ?? false,
                })),
            });
        }
        spend(numbers.length);
        const answer = await call("SendBulk", {
            Text: text,
            Sender: line,
            Recipients: numbers.map((number, index) => ({
                Destination: toId(number),
                UserTraceId: toId(traces[index]?.value),
            })),
        });
        if (!answer.ok) {
            // سرویس با کد خطا جواب داده یعنی درخواست رسیده و رد شده، پس
            // پیامکی نرفته. شکست شبکه فرق دارد: آنجا نمی‌دانیم و بودجه
            // پس داده نمی‌شود.
            if (answer.code !== null)
                refund(numbers.length);
            return failed(answer, budgetLine());
        }
        return doneSent(answer.server, {
            ...(moved.length ? { normalized: moved } : {}),
            ...(traces.some((one) => one.mint)
                ? {
                    traceIdsMintedByServer: "شناسه‌های پی‌گیری این پاسخ را سرور ساخته است. برای پی‌گیری " +
                        "وضعیت، همان‌ها را به StatusByUserTraceId بدهید.",
                }
                : {}),
            Result: shapeSent(answer.result),
            ...budgetLine(),
        });
    }));
}
