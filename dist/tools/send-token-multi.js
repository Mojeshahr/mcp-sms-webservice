import { z } from "zod";
import { call, toId } from "../client.js";
import { changes, normalizeRecipient } from "../numbers.js";
import { done, failed, guarded, sandboxNote } from "../reply.js";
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
                    .describe("شناسه پی‌گیری دلخواه شما، فقط رقم."),
            }))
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
    }, async ({ templateKey, recipients }) => guarded(async () => {
        const given = recipients.map((one) => one.destination);
        const numbers = given.map(normalizeRecipient);
        const answer = await call("SendTokenMulti", {
            TemplateKey: templateKey,
            Recipients: recipients.map((one, index) => ({
                Destination: toId(numbers[index]),
                ...(one.userTraceId === undefined
                    ? {}
                    : { UserTraceId: toId(one.userTraceId) }),
                ...(one.parameters === undefined
                    ? {}
                    : { Parameters: one.parameters }),
            })),
        });
        if (!answer.ok)
            return failed(answer);
        const moved = changes(given, numbers);
        return done(answer.server, {
            ...sandboxNote(answer.server),
            ...(moved.length ? { normalized: moved } : {}),
            Result: shapeSent(answer.result),
        });
    }));
}
