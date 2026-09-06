#!/usr/bin/env node
// src/codes.ts را از جدول‌های spec/v3/codes/ می‌سازد.
//
//   node tools/generate-codes.mjs           می‌نویسد
//   node tools/generate-codes.mjs --check   اگر خروجی فرق داشته باشد شکست می‌خورد
//
// حالت --check همان کاری را می‌کند که scripts/validate.py در مخزن spec:
// نمی‌گذارد جدول‌های spec و چیزی که سرور به مدل می‌گوید از هم دور بیفتند.

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { parse } from "yaml";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const codesDir = join(root, "spec", "v3", "codes");
const target = join(root, "src", "codes.ts");

const read = (name) => parse(readFileSync(join(codesDir, name), "utf8"));

// شماره نسخه spec که این خروجی از آن آمده. تاریخ عمداً اینجا نمی‌آید، وگرنه
// --check هر بار به‌خاطر یک عدد تازه شکست می‌خورد.
function specRevision() {
  const source = readFileSync(join(root, "spec", "SOURCE"), "utf8");
  const commit = /^commit:\s*(\S+)/m.exec(source);
  return commit ? commit[1].slice(0, 7) : "unknown";
}

// یک رشته فارسی داخل کد تایپ‌اسکریپت. YAML گیومه و بک‌اسلش هم می‌تواند بدهد.
const str = (value) => JSON.stringify(String(value));

function errorCodes() {
  // ردیف‌هایی که exists ندارند در enum نیستند و متنشان هم null است.
  const rows = read("error-codes.yaml").codes.filter((row) => row.exists);
  const body = rows
    .map(
      (row) => `  [${row.code}, {
    code: ${row.code},
    name: ${str(row.name)},
    fa: ${str(row.fa)},
    cause: ${str(row.cause)},
    action: ${str(row.action)},
    retry: ${str(row.retry)},
  }],`,
    )
    .join("\n");
  return { rows, body };
}

function statusCodes() {
  const rows = read("status-codes.yaml").codes;
  return rows
    .map(
      (row) => `  [${row.code}, {
    code: ${row.code},
    fa: ${str(row.fa)},
    description: ${str(row.description)},
    action: ${str(row.action)},
    disposition: ${str(row.disposition)},
  }],`,
    )
    .join("\n");
}

function templateStatuses() {
  const rows = read("template-status.yaml").codes;
  return rows
    .map(
      (row) => `  [${row.code}, {
    code: ${row.code},
    fa: ${str(row.fa)},
    description: ${str(row.description)},
    sendable: ${row.sendable === true},
  }],`,
    )
    .join("\n");
}

const errors = errorCodes();

const output = `// این فایل ساخته می‌شود. دستی عوضش نکنید.
//
//   منبع: spec/v3/codes/*.yaml در نسخه ${specRevision()}
//   ساخت: node tools/generate-codes.mjs
//
// عددهای ErrorCode و StatusCode در پاسخ سرویس تنها یک شماره‌اند. سرور MCP
// متنشان را کنارشان می‌گذارد، وگرنه مدل باید معنای عدد را حدس بزند.

export type Retry = "never" | "backoff" | "limit-reset";

export type Disposition = "pending" | "final" | "not-sent" | "not-found";

export interface ErrorCode {
  readonly code: number;
  readonly name: string;
  readonly fa: string;
  readonly cause: string;
  readonly action: string;
  readonly retry: Retry;
}

export interface StatusCode {
  readonly code: number;
  readonly fa: string;
  readonly description: string;
  readonly action: string;
  readonly disposition: Disposition;
}

export interface TemplateStatus {
  readonly code: number;
  readonly fa: string;
  readonly description: string;
  readonly sendable: boolean;
}

export const errorCodes: ReadonlyMap<number, ErrorCode> = new Map([
${errors.body}
]);

export const statusCodes: ReadonlyMap<number, StatusCode> = new Map([
${statusCodes()}
]);

export const templateStatuses: ReadonlyMap<number, TemplateStatus> = new Map([
${templateStatuses()}
]);

// فهرست کدهای خطا بسته است. spec می‌گوید هر کد دیگری که دیده شد مثل ۱۰۰
// رفتار کند، پس کد ناشناخته هم همان جواب را می‌گیرد و بی‌پاسخ نمی‌ماند.
const internalError = errorCodes.get(100) as ErrorCode;

export function describeError(code: number): ErrorCode {
  return errorCodes.get(code) ?? internalError;
}

export function describeStatus(code: number): StatusCode | undefined {
  return statusCodes.get(code);
}

export function describeTemplateStatus(code: number): TemplateStatus | undefined {
  return templateStatuses.get(code);
}
`;

const check = process.argv.includes("--check");

if (check) {
  let current = "";
  try {
    current = readFileSync(target, "utf8");
  } catch {
    console.error("generate-codes: src/codes.ts وجود ندارد. بسازیدش.");
    process.exit(1);
  }
  if (current !== output) {
    console.error("generate-codes: src/codes.ts با جدول‌های spec یکی نیست.");
    console.error("                node tools/generate-codes.mjs را اجرا و دیف را بخوانید.");
    process.exit(1);
  }
  console.log("generate-codes: src/codes.ts با spec یکی است.");
} else {
  writeFileSync(target, output);
  console.log(
    `generate-codes: src/codes.ts نوشته شد. ` +
      `${errors.rows.length} کد خطا، ${read("status-codes.yaml").codes.length} وضعیت پیامک، ` +
      `${read("template-status.yaml").codes.length} وضعیت قالب.`,
  );
}
