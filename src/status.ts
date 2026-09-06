// شکل‌دادن پاسخ دو متد گزارش. هر دو دقیقاً یک درایه برمی‌گردانند، پس یک جا
// نوشته می‌شود تا اگر معنای فیلدی عوض شد در هر دو ابزار عوض شود.

import { describeStatus } from "./codes.js";

export interface StatusItem {
  Id?: number | string;
  UserTraceId?: number | string;
  StatusCode?: number;
  Status?: string;
}

export function shapeStatuses(items: StatusItem[] | null | undefined) {
  return (items ?? []).map((item) => {
    const status =
      item.StatusCode === undefined ? undefined : describeStatus(item.StatusCode);
    return {
      // شناسه‌ها رشته می‌مانند تا نه گرد شوند و نه به نمایش علمی بیفتند.
      Id: item.Id === undefined ? null : String(item.Id),
      UserTraceId:
        item.UserTraceId === undefined ? null : String(item.UserTraceId),
      StatusCode: item.StatusCode ?? null,
      Status: item.Status ?? null,
      meaning: status?.description ?? "این کد وضعیت در جدول نسخه ۳ نیست.",
      action: status?.action ?? "کد را با پشتیبانی بررسی کنید.",
      // مدل از روی همین تصمیم می‌گیرد دوباره استعلام کند یا بایستد.
      disposition: status?.disposition ?? "unknown",
    };
  });
}
