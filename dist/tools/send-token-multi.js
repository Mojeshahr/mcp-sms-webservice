import { z } from "zod";
import { refund } from "../budget.js";
import { sendingOutput } from "../output.js";
import { call, toId } from "../client.js";
import { changes, normalizeRecipient } from "../numbers.js";
import { doneSent, failed, guarded } from "../reply.js";
import { budgetLine, dryRunReport, spend, traceIdFor, } from "../sending.js";
import { shapeSent } from "../sent.js";
import { maxPlaceholders } from "../template.js";
export function registerSendTokenMulti(server) {
    server.registerTool("SendTokenMulti", {
        title: "ارسال یک قالب به چند گیرنده",
        description: [
            "یک قالب واحد، چند گیرنده، و برای هر گیرنده مقادیر خودش.",
            "",
            "برخلاف SendTokenSingle اینجا شناسه پی‌گیری پذیرفته می‌شود، پس اگر بعد",
            "از ارسال باید وضعیت را دنبال کنید، حتی برای یک گیرنده هم این متد",
            "بهتر است.",
            "",
            "ترتیب مقادیر از شماره جای‌گاه می‌آید، نه از جایی که در متن قالب دیده",
            "می‌شود. در قالبی که متنش با {2} شروع شود و {1} بعد بیاید، باز هم درایه",
            "اول آرایه در {1} می‌نشیند.",
        ].join("\n"),
        inputSchema: {
            templateKey: z
                .string()
                .min(1)
                .describe("کلید قالب تأییدشده، مشترک بین همه گیرندگان."),
            recipients: z
                .array(z.object({
                destination: z.string().min(1).describe("شماره گیرنده."),
                parameters: z
                    .array(z.string())
                    .max(maxPlaceholders)
                    .optional()
                    .describe("مقادیر جای‌گاه‌های قالب برای همین گیرنده، به‌ترتیب."),
                userTraceId: z
                    .string()
                    .regex(/^\d+$/)
                    .optional()
                    .describe("شناسه پی‌گیری دلخواه شما، فقط رقم. اگر ندهید، سرور یکی " +
                    "می‌سازد."),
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
    }, async ({ templateKey, recipients, dryRun }) => guarded(async () => {
        const given = recipients.map((one) => one.destination);
        const numbers = given.map(normalizeRecipient);
        const traces = recipients.map((one) => traceIdFor(one.userTraceId));
        const moved = changes(given, numbers);
        if (dryRun === true) {
            return dryRunReport({
                method: "SendTokenMulti",
                TemplateKey: templateKey,
                messages: numbers.length,
                ...(moved.length ? { normalized: moved } : {}),
                recipients: numbers.map((number, index) => ({
                    Destination: number,
                    parameters: recipients[index]?.parameters ?? [],
                    UserTraceId: traces[index]?.value ?? null,
                    traceIdMintedByServer: traces[index]?.mint ?? false,
                })),
                note2: "این ارسال آزمایشی، تأییدشده بودن قالب را نمی‌سنجد. فهرست " +
                    "قالب‌ها و وضعیتشان را TokenList می‌دهد.",
            });
        }
        spend(numbers.length);
        const answer = await call("SendTokenMulti", {
            TemplateKey: templateKey,
            Recipients: recipients.map((one, index) => ({
                Destination: toId(numbers[index]),
                UserTraceId: toId(traces[index]?.value),
                ...(one.parameters === undefined
                    ? {}
                    : { Parameters: one.parameters }),
            })),
        });
        if (!answer.ok) {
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
