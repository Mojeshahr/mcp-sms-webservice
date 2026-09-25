import { defineConfig } from "vitest/config";

// منابع با پسوند .js به هم ارجاع می‌دهند، چون خروجی ESM است و نود در زمان اجرا
// پسوند واقعی می‌خواهد. ویتست همان فایل‌ها را از src می‌خواند، پس ارجاع باید
// دوباره به .ts برگردد. بدون این، هر import داخلی «پیدا نشد» می‌دهد.
export default defineConfig({
  plugins: [
    {
      name: "ts-source-from-js-specifier",
      enforce: "pre",
      resolveId(source, importer) {
        if (!importer || !source.startsWith(".") || !source.endsWith(".js")) {
          return null;
        }
        return this.resolve(source.slice(0, -3) + ".ts", importer, {
          skipSelf: true,
        });
      },
    },
  ],
  test: {
    include: ["test/**/*.test.ts"],
    environment: "node",
  },
});
