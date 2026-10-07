// ساخت سرور و ثبت ابزارها.
//
// جدا از index.ts است تا آزمون بتواند یک سرور بسازد بدون اینکه stdio را بگیرد.
// همان الگویی که SDK نسخه دو هم می‌خواهد: یک سازنده که ترابری را نمی‌شناسد.
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { readOnly } from "./config.js";
import { icon } from "./icon.js";
import { registerAccountInfo } from "./tools/account-info.js";
import { registerGetInbox } from "./tools/get-inbox.js";
import { registerSend } from "./tools/send.js";
import { registerSendBulk } from "./tools/send-bulk.js";
import { registerSendMultiple } from "./tools/send-multiple.js";
import { registerSendTokenMulti } from "./tools/send-token-multi.js";
import { registerSendTokenSingle } from "./tools/send-token-single.js";
import { registerSendTokenSingleByQuery } from "./tools/send-token-single-get.js";
import { registerStatusById } from "./tools/status-by-id.js";
import { registerStatusByUserTraceId } from "./tools/status-by-user-trace-id.js";
import { registerTokenList } from "./tools/token-list.js";
import { version } from "./version.js";
export function createServer() {
    // نام برنامه‌ای است و عوض نمی‌شود؛ کلاینت‌ها با آن سرور را می‌شناسند. بقیه
    // فیلدها از ۲۰۲۵-۱۱-۲۵ به پروتکل اضافه شده‌اند و تقریباً هیچ سروری پرشان
    // نمی‌کند، در حالی که کلاینت همین‌ها را به آدم نشان می‌دهد.
    //
    // آیکون به‌صورت data URI می‌رود، نه نشانی. نشانی یعنی مخزن باید عمومی بماند
    // و شبکه برسد و مسیر عوض نشود؛ نشانی مرده هم از نبودن آیکون بدتر است. این
    // شکل به هیچ‌کدام وابسته نیست. src/icon.ts از logo.svg ساخته می‌شود.
    const server = new McpServer({
        name: "payam-resan",
        title: "وب‌سرویس پیامکی پیام رسان",
        icons: [icon],
        version,
        websiteUrl: "https://docs.payam-resan.com",
        description: "ارسال پیامک و گزارش تحویل روی وب‌سرویس پیام رسان: متن آزاد، قالب " +
            "تأییدشده، وضعیت ارسال، اعتبار حساب و پیامک‌های دریافتی. پیش‌فرض روی " +
            "سرور آزمایشی است و چیزی نمی‌فرستد.",
    });
    // ترتیب ثبت، ترتیبی است که کلاینت در tools/list می‌بیند: اول متدهایی که
    // چیزی نمی‌فرستند، بعد ارسال متن، بعد ارسال قالب. نسخه ۲۰۲۶ پروتکل هم
    // می‌گوید این ترتیب باید بین اجراها ثابت بماند.
    registerAccountInfo(server);
    registerTokenList(server);
    registerStatusById(server);
    registerStatusByUserTraceId(server);
    registerGetInbox(server);
    // در حالت فقط‌خواندنی، ابزارهای ارسال اصلاً ثبت نمی‌شوند. پنهان کردن بهتر
    // از رد کردن است: ابزاری که در فهرست نیست، مدل نه وسوسه می‌شود صدایش بزند
    // و نه توضیحش جایی از پنجره متن را می‌گیرد.
    if (readOnly())
        return server;
    registerSend(server);
    registerSendBulk(server);
    registerSendMultiple(server);
    registerSendTokenSingle(server);
    registerSendTokenSingleByQuery(server);
    registerSendTokenMulti(server);
    return server;
}
