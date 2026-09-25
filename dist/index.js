#!/usr/bin/env node
// سرور MCP وب‌سرویس پیامکی پیام رسان.
//
// روی ترابری stdio، خروجی استاندارد کانال خود پروتکل است. هر چیزی که با
// console.log نوشته شود پیام‌های JSON-RPC را خراب می‌کند و کلاینت ارتباط را
// می‌بندد. پس هر پیامی که برای آدم است باید به stderr برود.
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { ConfigurationError, chosenServer, serverLabel } from "./client.js";
import { defaultSender, maxMessages, readOnly } from "./config.js";
import { createServer } from "./server.js";
import { version } from "./version.js";
// تنظیمات پیش از اتصال خوانده می‌شوند، نه بعد از آن.
//
// تنظیم غلط یک اشتباه آدم است و باید همان اول و با زبان آدم گفته شود. اگر
// خواندنش به بعد از connect بیفتد، سرور اول دست می‌دهد و بعد وسط کار با
// stack trace می‌میرد؛ کلاینت آن را فقط به شکل «ارتباط قطع شد» نشان می‌دهد.
let banner;
try {
    const on = chosenServer();
    const locked = readOnly();
    const line = defaultSender();
    banner = [
        `سرور MCP پیام رسان نسخه ${version} بالا آمد. سرور ${serverLabel[on]}.`,
        locked
            ? " حالت فقط‌خواندنی: هیچ ابزار ارسالی ثبت نشد."
            : on === "sandbox"
                ? " پیامکی ارسال نمی‌شود. برای ارسال واقعی PAYAM_RESAN_ENV=production بگذارید."
                : " ارسال واقعی است و اعتبار مصرف می‌شود.",
        locked ? "" : ` سقف این نشست ${maxMessages()} پیامک است.`,
        locked || line === undefined ? "" : ` خط فرستنده پیش‌فرض: ${line}.`,
    ].join("");
}
catch (reason) {
    if (!(reason instanceof ConfigurationError))
        throw reason;
    // بدون stack trace. چیزی که کاربر باید ببیند، جمله‌ای است که می‌گوید کدام
    // متغیر را چطور درست کند.
    console.error(`سرور MCP پیام رسان بالا نیامد: ${reason.message}`);
    process.exit(1);
}
await createServer().connect(new StdioServerTransport());
console.error(banner);
