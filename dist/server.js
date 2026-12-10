import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { icon } from './icon.js';
import { version } from './version.js';
import { registerTools } from './tools/register.js';
export function createServer() {
    const server = new McpServer({ name: 'payam-resan', title: 'وب‌سرویس پیامکی پیام رسان',
        version, icons: [icon], websiteUrl: 'https://docs.payam-resan.com',
        description: 'وب‌سرویس نسخه ۴: پیامک، رمز صوتی، دفترچه تلفن و کمپین. پیش‌فرض سندباکس؛ نهایی‌سازی کمپین فقط با تأیید کاربر.' });
    registerTools(server);
    return server;
}
