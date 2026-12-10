#!/usr/bin/env node
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { ConfigurationError, chosenServer, serverLabel } from './client.js';
import { maxMessages, readOnly } from './config.js';
import { createServer } from './server.js';
try {
    if (!readOnly())
        maxMessages();
    await createServer().connect(new StdioServerTransport());
    console.error(`سرور MCP پیام رسان V4؛ ${serverLabel[chosenServer()]}؛ ` +
        (readOnly() ? 'فقط خواندن و آماده‌سازی؛ ارسال و دریافت صندوق غیرفعال است.' : `سقف ${maxMessages()} گیرنده در این فرایند.`));
}
catch (reason) {
    if (!(reason instanceof ConfigurationError))
        throw reason;
    console.error(reason.message);
    process.exit(1);
}
