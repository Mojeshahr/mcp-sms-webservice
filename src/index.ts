#!/usr/bin/env node
// سرور MCP وب‌سرویس پیامکی پیام رسان.
//
// روی ترابری stdio، خروجی استاندارد کانال خود پروتکل است. هر چیزی که با
// console.log نوشته شود پیام‌های JSON-RPC را خراب می‌کند و کلاینت ارتباط را
// می‌بندد. پس هر پیامی که برای آدم است باید به stderr برود.

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

import { chosenServer, serverLabel } from "./client.js";
import { registerAccountInfo } from "./tools/account-info.js";
import { registerGetInbox } from "./tools/get-inbox.js";
import { registerStatusById } from "./tools/status-by-id.js";
import { registerStatusByUserTraceId } from "./tools/status-by-user-trace-id.js";
import { registerTokenList } from "./tools/token-list.js";
import { version } from "./version.js";

const server = new McpServer({ name: "payam-resan", version });

registerAccountInfo(server);
registerTokenList(server);
registerStatusById(server);
registerStatusByUserTraceId(server);
registerGetInbox(server);

await server.connect(new StdioServerTransport());

const on = chosenServer();
console.error(
  `سرور MCP پیام رسان نسخه ${version} بالا آمد. سرور ${serverLabel[on]}.` +
    (on === "sandbox"
      ? " پیامکی ارسال نمی‌شود. برای ارسال واقعی PAYAM_RESAN_ENV=production بگذارید."
      : " ارسال واقعی است و اعتبار مصرف می‌شود."),
);
