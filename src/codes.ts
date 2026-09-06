// این فایل ساخته می‌شود. دستی عوضش نکنید.
//
//   منبع: spec/v3/codes/*.yaml در نسخه 71009d6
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
  [1, {
    code: 1,
    name: "InvalidApiKey",
    fa: "ApiKey نادرست است",
    cause: "کلید در فهرست کلیدهای فعال پیدا نشد یا کاربرش نامعتبر است.",
    action: "کلید را دوباره از پنل کپی کنید. کلید حذف‌شده برنمی‌گردد، کلید تازه بسازید.",
    retry: "never",
  }],
  [2, {
    code: 2,
    name: "ApiIsNotActive",
    fa: "ارسال از وبسرویس برای این کاربر فعال نشده است",
    cause: "روی حساب، وب‌سرویس فعال نیست.",
    action: "از پنل یا پشتیبانی درخواست فعال‌سازی وب‌سرویس بدهید. تکرار درخواست بی‌فایده است.",
    retry: "never",
  }],
  [3, {
    code: 3,
    name: "UserIsNotActive",
    fa: "کاربر فعال نیست",
    cause: "حساب کاربری قفل یا غیرفعال است.",
    action: "با پشتیبانی تماس بگیرید.",
    retry: "never",
  }],
  [4, {
    code: 4,
    name: "ApiTemproryDeactive",
    fa: "ارسال از طریق Api موقتا غیر فعال است",
    cause: "خاموشی سراسری سرویس، حالت اضطراری یا خاموش بودن Api در تنظیمات.",
    action: "موقتی است. با فاصله ۳۰ تا ۱۲۰ ثانیه دوباره تلاش کنید. کلید را عوض نکنید.",
    retry: "backoff",
  }],
  [5, {
    code: 5,
    name: "MethodIsDeactive",
    fa: "ارسال از طریق این متد موقتا غیر فعال است",
    cause: "همان متد خاص سراسری خاموش شده است، نه کل سرویس.",
    action: "از متد جایگزین استفاده کنید یا صبر کنید. سایر متدها احتمالاً کار می‌کنند.",
    retry: "backoff",
  }],
  [6, {
    code: 6,
    name: "NoAuthntication",
    fa: "احراز هویت حساب انجام نشده است",
    cause: "سرویس محدودیت ارسال همه خطوط را بست چون احراز هویت انجام نشده است.",
    action: "احراز هویت را در پنل کامل کنید. تا آن زمان هیچ ارسالی باز نمی‌شود.",
    retry: "never",
  }],
  [8, {
    code: 8,
    name: "AccountInfoIsIncomplete",
    fa: "اطلاعات هویتی کاربر به صورت کامل درج نشده است",
    cause: "فیلدهای هویتی پروفایل ناقص است.",
    action: "پروفایل را کامل کنید.",
    retry: "never",
  }],
  [9, {
    code: 9,
    name: "InvalidParameters",
    fa: "مقادیر ورودی نادرست است",
    cause: "بدنه درخواست خراب است. ApiKey برابر null، آرایه گیرنده خالی یا دارای عضو null، متن خالی، فهرست شناسه خالی، یا پارامترهای OTP ناسازگار با قالب.",
    action: "متن فیلد Error می‌گوید کدام فیلد. JSON را اصلاح کنید. تکرار بدون اصلاح بی‌فایده است.",
    retry: "never",
  }],
  [10, {
    code: 10,
    name: "IpIsNotValid",
    fa: "آی پی درخواست دهنده در لیست آی پی های معتبر نیست",
    cause: "IP فراخوان در فهرست IPهای مجاز کاربر نیست.",
    action: "IP سرور را در پنل اضافه کنید، یا فهرست را خالی کنید تا محدودیت برداشته شود. پشت CDN یا پروکسی، IP خروجی واقعی را اضافه کنید.",
    retry: "never",
  }],
  [11, {
    code: 11,
    name: "MalformattedApiKey",
    fa: "فرمت روردی ApiKey نادرست است",
    cause: "ساختار کلید غلط است. باید شش رقم شناسه کاربری، خط تیره، و بخش کلید باشد و بخش اول عدد.",
    action: "فرمت را اصلاح کنید. فاصله یا newline اضافه هم همین خطا را می‌دهد.",
    retry: "never",
  }],
  [12, {
    code: 12,
    name: "InvalidSender",
    fa: "شماره ارسال کننده نادرست است",
    cause: "خط ارسال متعلق به کاربر نیست یا برای وب‌سرویس مجاز نیست. در OTP، خط باید از خطوط OTP باشد و برای همه گیرنده‌ها یکسان.",
    action: "خط را از فیلد AvailableSenders در پاسخ AccountInfo بگیرید. در OTP همه رکوردها یک Sender داشته باشند.",
    retry: "never",
  }],
  [13, {
    code: 13,
    name: "InvalidDestination",
    fa: "شماره دریافت کننده باید با 9 یا 989 شروع شود",
    cause: "گیرنده خالی است، شماره با 9 یا 989 شروع نمی‌شود، یا تعداد گیرنده از سقف بسته ارسال بیشتر است.",
    action: "شماره را به شکل 9xxxxxxxxx یا 989xxxxxxxxx نرمال کنید و 0 و +98 و 0098 را حذف کنید. بسته بزرگ را تکه‌تکه بفرستید. سقف مجاز در متن Error می‌آید.",
    retry: "never",
  }],
  [14, {
    code: 14,
    name: "UnauthorizedMethod",
    fa: "شما به این متد دسترسی ندارید",
    cause: "دسترسی آن متد برای این حساب باز نیست، مثلاً OTP.",
    action: "از پشتیبانی درخواست دسترسی بدهید.",
    retry: "never",
  }],
  [15, {
    code: 15,
    name: "DailyLimitReached",
    fa: "سقف ارسال روزانه به پایان رسید",
    cause: "سقف روزانه پر شد و همه خطوط بسته شدند.",
    action: "تا ریست روز بعد صبر کنید یا افزایش سقف بگیرید.",
    retry: "limit-reset",
  }],
  [16, {
    code: 16,
    name: "ApiLimitReached",
    fa: "سقف ارسال Api به پایان رسید",
    cause: "سقف مخصوص ارسال از Api پر شد.",
    action: "تا ریست صبر کنید یا افزایش سقف بگیرید.",
    retry: "limit-reset",
  }],
  [17, {
    code: 17,
    name: "NightlyLimitReached",
    fa: "سقف ارسال شبانه به پایان رسید",
    cause: "سقف بازه شبانه پر شد.",
    action: "ارسال را به ساعات مجاز روز موکول کنید.",
    retry: "limit-reset",
  }],
  [18, {
    code: 18,
    name: "ShareLineLimitReached",
    fa: "سقف ارسال خط اشتراکی به پایان رسید",
    cause: "سقف خط اشتراکی پر شد.",
    action: "از خط اختصاصی استفاده کنید یا صبر کنید.",
    retry: "limit-reset",
  }],
  [19, {
    code: 19,
    name: "CreditIsLow",
    fa: "اعتبار حساب کافی نیست",
    cause: "اعتبار کمتر از ۱ است. پیش از ارسال بررسی می‌شود.",
    action: "حساب را شارژ کنید.",
    retry: "never",
  }],
  [20, {
    code: 20,
    name: "TooManyRequests",
    fa: "تعداد درخواست بیش از حد مجاز است",
    cause: "محدودکننده نرخ درخواست فعال شد. جزئیات در متن Error.",
    action: "نرخ را پایین بیاورید و backoff نمایی بزنید.",
    retry: "backoff",
  }],
  [100, {
    code: 100,
    name: "InternalError",
    fa: "خطا داخلی سیستم",
    cause: "استثنای مدیریت‌نشده در سرور.",
    action: "کورکورانه دوباره نفرستید. اول با UserTraceId وضعیت را از StatusByUserTraceId بگیرید. اگر ثبت نشده بود، دوباره بفرستید.",
    retry: "backoff",
  }],
]);

export const statusCodes: ReadonlyMap<number, StatusCode> = new Map([
  [0, {
    code: 0,
    fa: "در صف سامانه",
    description: "پیام ثبت شده و هنوز ارسال نشده است.",
    action: "چند دقیقه بعد دوباره استعلام کنید. دوباره ارسال نکنید.",
    disposition: "pending",
  }],
  [1, {
    code: 1,
    fa: "ارسال شده، بدون وضعیت",
    description: "پیام تحویل شبکه شده ولی هنوز رسید تحویلی نیامده است.",
    action: "منتظر بمانید. ممکن است بعداً به تحویل به گوشی یا نرسیده به گوشی تغییر کند. بعضی خطوط اصلاً رسید تحویل ندارند و در همین وضعیت می‌مانند.",
    disposition: "pending",
  }],
  [2, {
    code: 2,
    fa: "ارسال شده، در صف",
    description: "پیام در صف ارسال شبکه است.",
    action: "وضعیت موقت است. بعداً دوباره استعلام کنید.",
    disposition: "pending",
  }],
  [3, {
    code: 3,
    fa: "در انتظار تحویل گوشی",
    description: "پیام فرستاده شده و منتظر تحویل به گوشی است. معمولاً گوشی خاموش یا خارج از دسترس است.",
    action: "منتظر بمانید. تا زمان انقضای پیام در شبکه ممکن است تحویل شود.",
    disposition: "pending",
  }],
  [4, {
    code: 4,
    fa: "تحویل به گوشی",
    description: "پیام با موفقیت به گوشی رسید.",
    action: "استعلام را متوقف کنید.",
    disposition: "final",
  }],
  [5, {
    code: 5,
    fa: "نرسیده به گوشی",
    description: "پیام فرستاده شد ولی تا زمان انقضا به گوشی نرسید.",
    action: "در صورت نیاز بعداً دوباره ارسال کنید.",
    disposition: "final",
  }],
  [6, {
    code: 6,
    fa: "خطا در ارسال",
    description: "ارسال با خطا مواجه شد.",
    action: "شماره و خط فرستنده را بررسی و یک بار دیگر ارسال کنید. اگر تکرار شد، با شناسه پیام به پشتیبانی اطلاع بدهید.",
    disposition: "final",
  }],
  [7, {
    code: 7,
    fa: "گیرنده مسدود",
    description: "گیرنده در فهرست سیاه سراسری است.",
    action: "این شماره را از فهرست خود حذف کنید. ارسال مجدد همیشه همین نتیجه را می‌دهد.",
    disposition: "final",
  }],
  [8, {
    code: 8,
    fa: "شناسه پیدا نشد",
    description: "این شناسه در حساب شما وجود ندارد.",
    action: "مطمئن شوید شناسه درست است و متعلق به همین حساب. اگر پیامی با این شناسه فرستاده بودید، یعنی ارسال ثبت نشده و باید دوباره بفرستید.",
    disposition: "not-found",
  }],
  [9, {
    code: 9,
    fa: "منقضی",
    description: "پیام پیش از ارسال منقضی شد.",
    action: "اگر پیام هنوز ارزش دارد دوباره بفرستید. برای پیام‌های حساس به زمان، مهلت مجاز تأخیر را واقع‌بینانه تنظیم کنید.",
    disposition: "final",
  }],
  [10, {
    code: 10,
    fa: "نامشخص",
    description: "وضعیت دریافتی از شبکه قابل تفسیر نبود.",
    action: "مثل بدون وضعیت رفتار کنید و چند بار دیگر استعلام کنید. اگر ماندگار شد و پیام مهم بود، شناسه را به پشتیبانی بدهید.",
    disposition: "pending",
  }],
  [11, {
    code: 11,
    fa: "دریافت کننده نامعتبر",
    description: "شماره گیرنده غیرفعال است.",
    action: "شماره را اصلاح یا از فهرست حذف کنید.",
    disposition: "final",
  }],
  [12, {
    code: 12,
    fa: "گیرنده در لیست سیاه اکانت شماست",
    description: "خودتان این شماره را در فهرست سیاه حسابتان قرار داده‌اید.",
    action: "اگر عمدی نبوده، شماره را از فهرست سیاه پنل بردارید و دوباره بفرستید.",
    disposition: "final",
  }],
  [13, {
    code: 13,
    fa: "گیرنده نامعتبر",
    description: "شبکه این شماره را نامعتبر یا ناموجود اعلام کرد.",
    action: "شماره را اصلاح کنید. ارسال مجدد بدون اصلاح نتیجه‌ای ندارد.",
    disposition: "final",
  }],
  [14, {
    code: 14,
    fa: "متن بلاک",
    description: "متن پیام حاوی کلمه یا الگوی غیرمجاز بوده و رد شده است.",
    action: "متن را بازنویسی کنید و به لینک‌ها و عبارات تبلیغاتی حساس دقت کنید. برای متن‌های تکرارشونده از قالب تأییدشده استفاده کنید.",
    disposition: "final",
  }],
  [15, {
    code: 15,
    fa: "لغو دریافت توسط گیرنده",
    description: "گیرنده دریافت پیام از این سرویس را لغو کرده است.",
    action: "شماره را از فهرست ارسال خود خارج کنید.",
    disposition: "final",
  }],
  [16, {
    code: 16,
    fa: "بلاک شده",
    description: "ارسال این پیام مسدود شده است.",
    action: "برای بررسی دلیل با پشتیبانی تماس بگیرید. تکرار ارسال کمکی نمی‌کند.",
    disposition: "final",
  }],
  [17, {
    code: 17,
    fa: "اتمام سقف ارسال روزانه",
    description: "پیام ارسال نشد چون سهمیه روزانه پر بود.",
    action: "پس از ریست روزانه دوباره بفرستید یا افزایش سقف بگیرید.",
    disposition: "not-sent",
  }],
  [18, {
    code: 18,
    fa: "اتمام سقف ارسال API",
    description: "پیام ارسال نشد چون سهمیه وب‌سرویس پر بود.",
    action: "پس از آزاد شدن سهمیه دوباره بفرستید یا افزایش سقف بگیرید.",
    disposition: "not-sent",
  }],
  [19, {
    code: 19,
    fa: "اتمام سقف ارسال شبانه",
    description: "پیام در بازه شبانه و بیش از سقف مجاز آن بازه بود.",
    action: "ارسال را به ساعات مجاز روز منتقل کنید و دوباره بفرستید.",
    disposition: "not-sent",
  }],
  [20, {
    code: 20,
    fa: "اتمام سقف خط اشتراکی",
    description: "سهمیه خط اشتراکی پر بود.",
    action: "از خط اختصاصی استفاده کنید یا تا آزاد شدن سهمیه صبر کنید.",
    disposition: "not-sent",
  }],
  [21, {
    code: 21,
    fa: "حساب احراز نشده",
    description: "پیام ارسال نشد چون احراز هویت حساب کامل نیست.",
    action: "احراز هویت را در پنل انجام دهید و سپس دوباره بفرستید.",
    disposition: "not-sent",
  }],
]);

export const templateStatuses: ReadonlyMap<number, TemplateStatus> = new Map([
  [1, {
    code: 1,
    fa: "در انتظار بررسی",
    description: "قالب ثبت شده و منتظر بررسی ادمین است. تا تأیید نشود قابل ارسال نیست.",
    sendable: false,
  }],
  [2, {
    code: 2,
    fa: "تأیید شده",
    description: "قالب تأیید شده و قابل ارسال است.",
    sendable: true,
  }],
  [3, {
    code: 3,
    fa: "رد شده",
    description: "ادمین قالب را رد کرده است. پنل بین «قابل ویرایش» و «غیر قابل ویرایش» فرق می‌گذارد، ولی API برای هر دو ۳ برمی‌گرداند.",
    sendable: false,
  }],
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
