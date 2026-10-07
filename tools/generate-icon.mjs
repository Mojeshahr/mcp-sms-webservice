#!/usr/bin/env node
// src/icon.ts را از .github/assets/logo.svg می‌سازد.
//
//   node tools/generate-icon.mjs           می‌نویسد
//   node tools/generate-icon.mjs --check   اگر خروجی فرق داشته باشد شکست می‌خورد
//
// آیکون به‌صورت data URI داخل کد می‌نشیند، نه به‌صورت نشانی. دلیلش این است که
// نشانی یعنی وابستگی: مخزن باید عمومی باشد، شبکه باید برسد، و مسیر هیچ‌وقت
// نباید عوض شود. نشانی مرده از نبودن آیکون بدتر است، چون کلاینت جای خالی
// نشان می‌دهد. با data URI هیچ‌کدام از اینها نمی‌تواند بشکند.
//
// دستی نوشتن آن base64 در کد هم جواب نیست: از خود logo.svg دور می‌افتد و کسی
// در بازبینی متوجه نمی‌شود. پس مثل src/codes.ts ساخته می‌شود و --check جلوی
// دور افتادنشان را می‌گیرد.

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(root, ".github", "assets", "logo.svg");
const target = join(root, "src", "icon.ts");

const svg = readFileSync(source);

// سقف محافظه‌کارانه. آیکون در پاسخ initialize می‌رود، یک بار در هر اتصال.
// اگر روزی لوگو سنگین شد، بهتر است اینجا شکست بخورد تا اینکه بی‌سروصدا چند
// ده کیلوبایت به هر دست‌دادن اضافه شود.
const maxBytes = 16 * 1024;
if (svg.length > maxBytes) {
  console.error(
    `generate-icon: logo.svg ${svg.length} بایت است و از سقف ${maxBytes} ` +
      "بایت رد شده. یا سبکش کنید یا تصمیم data URI را دوباره بسنجید.",
  );
  process.exit(1);
}

const dataUri = `data:image/svg+xml;base64,${svg.toString("base64")}`;

const output = `// این فایل ساخته می‌شود. دستی عوضش نکنید.
//
//   منبع: .github/assets/logo.svg
//   ساخت: node tools/generate-icon.mjs
//
// آیکون سرور، به‌صورت data URI تا به هیچ نشانی بیرونی وابسته نباشد.

import type { Icon } from "@modelcontextprotocol/sdk/types.js";

export const icon: Icon = {
  src: "${dataUri}",
  mimeType: "image/svg+xml",
  // SVG در هر اندازه‌ای درست در می‌آید، و پروتکل برای همین حالت "any" دارد.
  sizes: ["any"],
};
`;

const checking = process.argv.includes("--check");
const existing = (() => {
  try {
    return readFileSync(target, "utf8");
  } catch {
    return null;
  }
})();

if (checking) {
  if (existing !== output) {
    console.error(
      "generate-icon: src/icon.ts با logo.svg یکی نیست. " +
        "node tools/generate-icon.mjs را اجرا و نتیجه را کامیت کنید.",
    );
    process.exit(1);
  }
  console.error("generate-icon: src/icon.ts با logo.svg یکی است.");
} else {
  writeFileSync(target, output);
  console.error(
    `generate-icon: src/icon.ts از logo.svg ساخته شد (${svg.length} بایت).`,
  );
}
