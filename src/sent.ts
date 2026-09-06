// شکل‌دادن پاسخ متدهای ارسال.
//
// شش متد ارسال دو پاکت متفاوت دارند: متدهای متن آزاد Id و UserTraceId
// می‌دهند، متدهای قالب علاوه بر آن خط فرستنده و متن نهایی را هم. یک تابع هر
// دو را می‌گیرد و هر فیلدی که نبوده در خروجی هم نمی‌آید.

export interface SentMessage {
  Id?: number | string;
  UserTraceId?: number | string | null;
  Sender?: number | string;
  FinalText?: string;
}

export function shapeSent(items: SentMessage[] | null | undefined) {
  return (items ?? []).map((item) => ({
    // شناسه‌ها رشته می‌مانند. کاربر همینها را برای گزارش تحویل نگه می‌دارد و
    // یک رقم اشتباه یعنی شناسه‌ای که دیگر پیدا نمی‌شود.
    Id: item.Id === undefined ? null : String(item.Id),
    UserTraceId:
      item.UserTraceId === undefined || item.UserTraceId === null
        ? null
        : String(item.UserTraceId),
    ...(item.Sender === undefined ? {} : { Sender: String(item.Sender) }),
    ...(item.FinalText === undefined ? {} : { FinalText: item.FinalText }),
  }));
}
