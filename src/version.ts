// نسخه، از package.json. یک جا خوانده می‌شود تا در دو جا از هم دور نیفتد.

import { readFileSync } from "node:fs";

const pkg = JSON.parse(
  readFileSync(new URL("../package.json", import.meta.url), "utf8"),
) as { version: string };

export const version = pkg.version;
