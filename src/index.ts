#!/usr/bin/env node
// سرور MCP وب‌سرویس پیامکی پیام رسان.
//
// این فایل فقط سرور را بالا می‌آورد و هنوز هیچ ابزاری ندارد. ابزارها در
// مرحله‌های بعد اضافه می‌شوند.
//
// روی ترابری stdio، خروجی استاندارد کانال خود پروتکل است. هر چیزی که با
// console.log نوشته شود پیام‌های JSON-RPC را خراب می‌کند و کلاینت ارتباط را
// می‌بندد. پس هر پیامی که برای آدم است باید به stderr برود.

import { readFileSync } from "node:fs";

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

const pkg = JSON.parse(
  readFileSync(new URL("../package.json", import.meta.url), "utf8"),
) as { version: string };

const server = new McpServer({
  name: "payam-resan",
  version: pkg.version,
});

await server.connect(new StdioServerTransport());

console.error(`سرور MCP پیام رسان نسخه ${pkg.version} بالا آمد.`);
