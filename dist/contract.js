// Generated from spec/v4; do not edit. Run npm run codes.
export const contract = {
    "schemas": {
        "ApiResponseOfApiCampaignDraftResponse": {
            "type": "object",
            "description": "پاکت پاسخ نسخه ۴ شامل `success`، `errorCode`، `error`، `moreInfo` و `result` است.",
            "additionalProperties": false,
            "properties": {
                "success": {
                    "type": "boolean",
                    "description": "موفق بودن درخواست؛ دریافت HTTP 200 به‌تنهایی نشانه موفقیت نیست."
                },
                "errorCode": {
                    "description": "کد خطا؛ در پاسخ موفق null است.",
                    "anyOf": [
                        {
                            "$ref": "#/components/schemas/ApiErrorType"
                        },
                        {
                            "type": "null"
                        }
                    ]
                },
                "error": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "توضیح خطا؛ در پاسخ موفق null است."
                },
                "moreInfo": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "جزئیات تکمیلی خطای سقف مصرف؛ در حالت عادی null است."
                },
                "result": {
                    "description": "نتیجه درخواست؛ در صورت خطا null است.",
                    "anyOf": [
                        {
                            "$ref": "#/components/schemas/ApiCampaignDraftResponse"
                        },
                        {
                            "type": "null"
                        }
                    ]
                }
            }
        },
        "ApiErrorType": {
            "type": "integer",
            "description": "کد خطا در errorCode پاسخ می‌آید. معنای برخی کدها در V3 و V4 متفاوت است. جدول کدها در `codes/error-codes.yaml`.",
            "x-enumNames": [
                "InvalidApiKey",
                "ApiIsNotActive",
                "UserIsNotActive",
                "ApiTemproryDeactive",
                "MethodIsDeactive",
                "NoAuthntication",
                "AccountInfoIsIncomplete",
                "InvalidParameters",
                "IpIsNotValid",
                "MalformattedApiKey",
                "InvalidSender",
                "InvalidDestination",
                "UnauthorizedMethod",
                "DailyLimitReached",
                "ApiLimitReached",
                "NightlyLimitReached",
                "ShareLineLimitReached",
                "CreditIsLow",
                "OtpApiLimitReached",
                "DailyPartLimitReached",
                "DailyCreditLimitReached",
                "InvalidSendTime",
                "RecipientVoiceLimitReached",
                "InternalError"
            ],
            "enum": [
                1,
                2,
                3,
                4,
                5,
                6,
                8,
                9,
                10,
                11,
                12,
                13,
                14,
                15,
                16,
                17,
                18,
                19,
                20,
                21,
                22,
                23,
                24,
                100
            ],
            "x-enumDescriptions": [
                "1 — ApiKey نادرست است",
                "2 — ارسال از وبسرویس برای این کاربر فعال نشده است",
                "3 — کاربر فعال نیست",
                "4 — ارسال از طریق Api موقتا غیر فعال است",
                "5 — ارسال از طریق این متد موقتا غیر فعال است",
                "6 — احراز هویت حساب انجام نشده است",
                "8 — اطلاعات هویتی کاربر به صورت کامل درج نشده است",
                "9 — مقادیر ورودی نادرست است",
                "10 — آی پی درخواست دهنده در لیست آی پی های معتبر نیست",
                "11 — فرمت ورودی ApiKey نادرست است",
                "12 — شماره ارسال کننده نادرست است",
                "13 — شماره دریافت کننده باید با 9 یا 989 شروع شود",
                "14 — شما به این متد دسترسی ندارید",
                "15 — سقف ارسال روزانه به پایان رسید",
                "16 — سقف ارسال Api به پایان رسید",
                "17 — سقف ارسال شبانه به پایان رسید",
                "18 — سقف ارسال خط اشتراکی به پایان رسید",
                "19 — اعتبار حساب کافی نیست",
                "20 — سقف ارسال OTP وب‌سرویس به پایان رسید",
                "21 — سقف تعداد پارت ارسالی روزانه به پایان رسید",
                "22 — سقف اعتبار مصرفی روزانه به پایان رسید",
                "23 — زمان ارسال زمان‌بندی‌شده نامعتبر است (خارج از بازه مجاز)",
                "24 — سقف تماس صوتی کد یکبارمصرف برای این شماره پر شده است (فاصله‌ی دو تماس یا سقف روزانه)",
                "100 — خطا داخلی سیستم"
            ]
        },
        "ApiCampaignDraftResponse": {
            "type": "object",
            "description": "پیش‌نمایش هزینه کمپین پیش از نهایی‌سازی؛ مبالغ به ریال است.",
            "additionalProperties": false,
            "properties": {
                "campaignId": {
                    "type": "string",
                    "description": "شناسه دریافتی از ایجاد پیش‌نویس یا ثبت کمپین."
                },
                "totalRecipients": {
                    "type": "integer",
                    "description": "تعداد گیرندگان کمپین در پیش‌نمایش.",
                    "format": "int32"
                },
                "excludedCount": {
                    "type": "integer",
                    "description": "تعداد شماره‌های حذف‌شده، مانند شماره تکراری، مسدود یا لغو دریافت.",
                    "format": "int32"
                },
                "requiredCredit": {
                    "type": "integer",
                    "description": "اعتبار لازم برای نهایی‌سازی کمپین، به ریال.",
                    "format": "int64"
                },
                "currentCredit": {
                    "type": "integer",
                    "description": "اعتبار فعلی حساب، به ریال.",
                    "format": "int64"
                },
                "canAfford": {
                    "type": "boolean",
                    "description": "کافی بودن اعتبار برای هزینه برآوردشده کمپین."
                },
                "readyToSubmit": {
                    "type": "boolean",
                    "description": "اگر `issues` خالی نباشد، تا رفع موارد امکان نهایی‌سازی وجود ندارد."
                },
                "issues": {
                    "type": "array",
                    "description": "مواردی که باید پیش از نهایی‌سازی رفع شوند.",
                    "items": {
                        "type": "string"
                    }
                }
            }
        },
        "ApiCampaignSubmitRequest": {
            "type": "object",
            "description": "درخواست ایجاد پیش‌نویس یا ثبت کمپین؛ پیش‌نویس ابتدا هزینه را نشان می‌دهد و با نهایی‌سازی ارسال می‌شود.",
            "additionalProperties": false,
            "required": [
                "apiKey"
            ],
            "properties": {
                "apiKey": {
                    "type": "string",
                    "description": "کلید API حساب؛ الزامی است و با توکن ورود پنل تفاوت دارد.",
                    "example": "YOUR_API_KEY"
                },
                "title": {
                    "type": "string"
                },
                "note": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "یادداشت شخصی گزارش؛ برای گیرنده ارسال نمی‌شود."
                },
                "sender": {
                    "type": "integer",
                    "description": "شماره خط فرستنده؛ خطوط مجاز را از اطلاعات حساب بگیرید.",
                    "format": "int64"
                },
                "text": {
                    "type": "string",
                    "description": "متن پیام."
                },
                "sendTime": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "زمان ارسال به وقت ایران؛ null یعنی ارسال فوری. زمان محلی تهران با مبنای UTC+03:30، بدون پسوند منطقه زمانی؛ قالب YYYY-MM-DDTHH:mm:ss با بخش اعشاری اختیاری ثانیه است.",
                    "format": "date-time-local",
                    "pattern": "^[0-9]{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12][0-9]|3[01])T(?:[01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9](?:\\.[0-9]+)?$"
                },
                "recipients": {
                    "type": [
                        "array",
                        "null"
                    ],
                    "description": "شماره موبایل گیرندگان؛ شماره‌ها، گروه‌های دفترچه تلفن یا هر دو را وارد کنید.",
                    "items": {
                        "type": "integer",
                        "format": "int64"
                    }
                },
                "phoneBookGroupIds": {
                    "type": [
                        "array",
                        "null"
                    ],
                    "description": "شناسه گروه‌های دفترچه تلفن؛ شماره‌ها، گروه‌ها یا هر دو را وارد کنید.",
                    "items": {
                        "type": "string"
                    }
                }
            }
        },
        "ApiResponseOfApiCampaignSubmitResponse": {
            "type": "object",
            "description": "پاکت پاسخ نسخه ۴ شامل `success`، `errorCode`، `error`، `moreInfo` و `result` است.",
            "additionalProperties": false,
            "properties": {
                "success": {
                    "type": "boolean",
                    "description": "موفق بودن درخواست؛ دریافت HTTP 200 به‌تنهایی نشانه موفقیت نیست."
                },
                "errorCode": {
                    "description": "کد خطا؛ در پاسخ موفق null است.",
                    "anyOf": [
                        {
                            "$ref": "#/components/schemas/ApiErrorType"
                        },
                        {
                            "type": "null"
                        }
                    ]
                },
                "error": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "توضیح خطا؛ در پاسخ موفق null است."
                },
                "moreInfo": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "جزئیات تکمیلی خطای سقف مصرف؛ در حالت عادی null است."
                },
                "result": {
                    "description": "نتیجه درخواست؛ در صورت خطا null است.",
                    "anyOf": [
                        {
                            "$ref": "#/components/schemas/ApiCampaignSubmitResponse"
                        },
                        {
                            "type": "null"
                        }
                    ]
                }
            }
        },
        "ApiCampaignSubmitResponse": {
            "type": "object",
            "description": "نتیجه ثبت کمپین یا نهایی‌سازی پیش‌نویس.",
            "additionalProperties": false,
            "properties": {
                "campaignId": {
                    "type": "string",
                    "description": "شناسه دریافتی از ایجاد پیش‌نویس یا ثبت کمپین."
                },
                "status": {
                    "$ref": "#/components/schemas/CampaignProgressStatus"
                },
                "statusTitle": {
                    "type": "string",
                    "description": "عنوان قابل خواندن وضعیت."
                },
                "scheduledAt": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "زمان ارسال به وقت ایران؛ برای ارسال بدون زمان‌بندی null است. زمان محلی تهران با مبنای UTC+03:30، بدون پسوند منطقه زمانی؛ قالب YYYY-MM-DDTHH:mm:ss با بخش اعشاری اختیاری ثانیه است.",
                    "format": "date-time-local",
                    "pattern": "^[0-9]{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12][0-9]|3[01])T(?:[01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9](?:\\.[0-9]+)?$"
                }
            }
        },
        "CampaignProgressStatus": {
            "type": "integer",
            "description": "مرحله فعلی ارسال کمپین. جدول کدها در `codes/campaign-status.yaml`.",
            "x-enumNames": [
                "Draft",
                "Scheduled",
                "Sending",
                "Paused",
                "NeedsAttention",
                "Completed"
            ],
            "enum": [
                0,
                1,
                2,
                3,
                4,
                5
            ],
            "x-enumDescriptions": [
                "پیش‌نویس",
                "زمان‌بندی شده",
                "در حال ارسال",
                "متوقف‌شده",
                "نیازمند بررسی",
                "پایان‌یافته"
            ]
        },
        "ApiCampaignIdRequest": {
            "type": "object",
            "description": "شناسه کمپین برای دریافت اطلاعات یا نهایی‌سازی پیش‌نویس.",
            "additionalProperties": false,
            "required": [
                "apiKey"
            ],
            "properties": {
                "apiKey": {
                    "type": "string",
                    "description": "کلید API حساب؛ الزامی است و با توکن ورود پنل تفاوت دارد.",
                    "example": "YOUR_API_KEY"
                },
                "campaignId": {
                    "type": "string",
                    "description": "شناسه دریافتی از ایجاد پیش‌نویس یا ثبت کمپین."
                }
            }
        },
        "ApiResponseOfApiCampaignInfoResponse": {
            "type": "object",
            "description": "پاکت پاسخ نسخه ۴ شامل `success`، `errorCode`، `error`، `moreInfo` و `result` است.",
            "additionalProperties": false,
            "properties": {
                "success": {
                    "type": "boolean",
                    "description": "موفق بودن درخواست؛ دریافت HTTP 200 به‌تنهایی نشانه موفقیت نیست."
                },
                "errorCode": {
                    "description": "کد خطا؛ در پاسخ موفق null است.",
                    "anyOf": [
                        {
                            "$ref": "#/components/schemas/ApiErrorType"
                        },
                        {
                            "type": "null"
                        }
                    ]
                },
                "error": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "توضیح خطا؛ در پاسخ موفق null است."
                },
                "moreInfo": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "جزئیات تکمیلی خطای سقف مصرف؛ در حالت عادی null است."
                },
                "result": {
                    "description": "نتیجه درخواست؛ در صورت خطا null است.",
                    "anyOf": [
                        {
                            "$ref": "#/components/schemas/ApiCampaignInfoResponse"
                        },
                        {
                            "type": "null"
                        }
                    ]
                }
            }
        },
        "ApiCampaignInfoResponse": {
            "type": "object",
            "description": "اطلاعات و پیشرفت کمپین؛ مبالغ به ریال است.",
            "additionalProperties": false,
            "properties": {
                "campaignId": {
                    "type": "string",
                    "description": "شناسه دریافتی از ایجاد پیش‌نویس یا ثبت کمپین."
                },
                "title": {
                    "type": "string"
                },
                "note": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "یادداشت اختیاری."
                },
                "sender": {
                    "type": "integer",
                    "description": "شماره خط فرستنده؛ خطوط مجاز را از اطلاعات حساب بگیرید.",
                    "format": "int64"
                },
                "text": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "متن پیام."
                },
                "createdAt": {
                    "type": "string",
                    "description": "زمان ایجاد به وقت ایران. زمان محلی تهران با مبنای UTC+03:30، بدون پسوند منطقه زمانی؛ قالب YYYY-MM-DDTHH:mm:ss با بخش اعشاری اختیاری ثانیه است.",
                    "format": "date-time-local",
                    "pattern": "^[0-9]{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12][0-9]|3[01])T(?:[01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9](?:\\.[0-9]+)?$"
                },
                "scheduledAt": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "زمان ارسال به وقت ایران؛ برای ارسال بدون زمان‌بندی null است. زمان محلی تهران با مبنای UTC+03:30، بدون پسوند منطقه زمانی؛ قالب YYYY-MM-DDTHH:mm:ss با بخش اعشاری اختیاری ثانیه است.",
                    "format": "date-time-local",
                    "pattern": "^[0-9]{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12][0-9]|3[01])T(?:[01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9](?:\\.[0-9]+)?$"
                },
                "status": {
                    "$ref": "#/components/schemas/CampaignProgressStatus"
                },
                "statusTitle": {
                    "type": "string",
                    "description": "عنوان قابل خواندن وضعیت."
                },
                "recipientsSeeded": {
                    "type": "boolean",
                    "description": "آماده بودن فهرست گیرندگان؛ دریافت گیرندگان فقط پس از آن ممکن است."
                },
                "total": {
                    "type": "integer",
                    "description": "تعداد کل گیرندگان کمپین.",
                    "format": "int32"
                },
                "processed": {
                    "type": "integer",
                    "description": "تعداد گیرندگان پردازش‌شده تا این لحظه.",
                    "format": "int32"
                },
                "percent": {
                    "type": "integer",
                    "description": "درصد پیشرفت کمپین.",
                    "format": "int32"
                },
                "reducedCredit": {
                    "type": "integer",
                    "description": "هزینه خالص؛ مبلغ کسرشده منهای مبلغ برگشتی.",
                    "format": "int64"
                },
                "statusCounts": {
                    "type": "array",
                    "description": "تعداد گیرندگان به تفکیک وضعیت تحویل کمپین.",
                    "items": {
                        "$ref": "#/components/schemas/ApiStatusCount"
                    }
                }
            }
        },
        "ApiStatusCount": {
            "type": "object",
            "additionalProperties": false,
            "properties": {
                "status": {
                    "$ref": "#/components/schemas/SentMessageStatus"
                },
                "title": {
                    "type": "string"
                },
                "count": {
                    "type": "integer",
                    "description": "تعداد گیرندگان با این وضعیت.",
                    "format": "int32"
                }
            }
        },
        "SentMessageStatus": {
            "type": "integer",
            "description": "وضعیت گیرندهٔ کمپین؛ این کدها با وضعیت‌های StatusById تفاوت دارند.\n\n* 1: در صف ارسال\n* 10: منقضی شد\n* 11: لغو دریافت\n* 12: شماره مسدود\n* 13: رد شد\n* 14: سقف ارسال\n* 15: اعتبار ناکافی\n* 16: خطای قیمت‌گذاری\n* 17: اعتبار نماینده ناکافی\n* 18: در انتظار بررسی\n* 19: در انتظار بررسی\n* 20: احراز هویت نشده\n* 21: ارسال نشد\n* 22: حساب مسدود\n* 23: خط غیرمجاز\n* 24: کاربر مسدود\n* 25: خارج از ساعت ارسال\n* 26: حساب نمایشی\n* 27: شماره نامعتبر\n* 28: حساب فعال نشده\n* 29: ارسال تکراری\n* 30: متن طولانی\n* 100: مسدود تبلیغاتی\n* 101: متن رد شد\n* 102: لغو دریافت نزد اپراتور\n* 103: خط غیرفعال نزد اپراتور\n* 104: خط بدون مجوز لینک\n* 150: رسیده به مخابرات\n* 152: تحویل شد\n* 154: تحویل نشد\n* 155: خطای اپراتور\n* 156: نتیجه نامشخص\n\nجدول کدها در `codes/campaign-recipient-status.yaml`.",
            "enum": [
                1,
                10,
                11,
                12,
                13,
                14,
                15,
                16,
                17,
                18,
                19,
                20,
                21,
                22,
                23,
                24,
                25,
                26,
                27,
                28,
                29,
                30,
                100,
                101,
                102,
                103,
                104,
                150,
                152,
                154,
                155,
                156
            ],
            "x-enumDescriptions": [
                "در صف ارسال",
                "منقضی شد",
                "لغو دریافت",
                "شماره مسدود",
                "رد شد",
                "سقف ارسال",
                "اعتبار ناکافی",
                "خطای قیمت‌گذاری",
                "اعتبار نماینده ناکافی",
                "در انتظار بررسی",
                "در انتظار بررسی",
                "احراز هویت نشده",
                "ارسال نشد",
                "حساب مسدود",
                "خط غیرمجاز",
                "کاربر مسدود",
                "خارج از ساعت ارسال",
                "حساب نمایشی",
                "شماره نامعتبر",
                "حساب فعال نشده",
                "ارسال تکراری",
                "متن طولانی",
                "مسدود تبلیغاتی",
                "متن رد شد",
                "لغو دریافت نزد اپراتور",
                "خط غیرفعال نزد اپراتور",
                "خط بدون مجوز لینک",
                "رسیده به مخابرات",
                "تحویل شد",
                "تحویل نشد",
                "خطای اپراتور",
                "نتیجه نامشخص"
            ]
        },
        "ApiResponseOfApiPagedResponseOfApiCampaignInfoResponse": {
            "type": "object",
            "description": "پاکت پاسخ نسخه ۴ شامل `success`، `errorCode`، `error`، `moreInfo` و `result` است.",
            "additionalProperties": false,
            "properties": {
                "success": {
                    "type": "boolean",
                    "description": "موفق بودن درخواست؛ دریافت HTTP 200 به‌تنهایی نشانه موفقیت نیست."
                },
                "errorCode": {
                    "description": "کد خطا؛ در پاسخ موفق null است.",
                    "anyOf": [
                        {
                            "$ref": "#/components/schemas/ApiErrorType"
                        },
                        {
                            "type": "null"
                        }
                    ]
                },
                "error": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "توضیح خطا؛ در پاسخ موفق null است."
                },
                "moreInfo": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "جزئیات تکمیلی خطای سقف مصرف؛ در حالت عادی null است."
                },
                "result": {
                    "description": "نتیجه درخواست؛ در صورت خطا null است.",
                    "anyOf": [
                        {
                            "$ref": "#/components/schemas/ApiPagedResponseOfApiCampaignInfoResponse"
                        },
                        {
                            "type": "null"
                        }
                    ]
                }
            }
        },
        "ApiPagedResponseOfApiCampaignInfoResponse": {
            "type": "object",
            "description": "یک صفحه از نتایج؛ از `page: 1` تا `totalPages`.",
            "additionalProperties": false,
            "properties": {
                "page": {
                    "type": "integer",
                    "description": "شماره صفحه از 1 شروع می‌شود؛ اندازه صفحه را سرور تعیین می‌کند.",
                    "format": "int32"
                },
                "totalPages": {
                    "type": "integer",
                    "description": "تعداد صفحه‌های موجود.",
                    "format": "int32"
                },
                "totalCount": {
                    "type": "integer",
                    "description": "تعداد کل نتایج در همه صفحه‌ها.",
                    "format": "int32"
                },
                "items": {
                    "type": "array",
                    "description": "نتایج این صفحه.",
                    "items": {
                        "$ref": "#/components/schemas/ApiCampaignInfoResponse"
                    }
                }
            }
        },
        "ApiCampaignSearchRequest": {
            "type": "object",
            "description": "جست‌وجوی کمپین‌های ثبت‌شده با API، از جدید به قدیم.",
            "additionalProperties": false,
            "required": [
                "apiKey"
            ],
            "properties": {
                "apiKey": {
                    "type": "string",
                    "description": "کلید API حساب؛ الزامی است و با توکن ورود پنل تفاوت دارد.",
                    "example": "YOUR_API_KEY"
                },
                "titleContains": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "بخشی از عنوان کمپین برای جست‌وجو؛ اختیاری."
                },
                "noteContains": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "بخشی از یادداشت کمپین برای جست‌وجو؛ اختیاری."
                },
                "state": {
                    "description": "وضعیت کمپین؛ null یعنی همه وضعیت‌ها.",
                    "anyOf": [
                        {
                            "$ref": "#/components/schemas/CampaignState"
                        },
                        {
                            "type": "null"
                        }
                    ]
                },
                "createdFrom": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "ابتدای بازه زمان ایجاد، به وقت ایران؛ خود این زمان نیز در بازه است. زمان محلی تهران با مبنای UTC+03:30، بدون پسوند منطقه زمانی؛ قالب YYYY-MM-DDTHH:mm:ss با بخش اعشاری اختیاری ثانیه است.",
                    "format": "date-time-local",
                    "pattern": "^[0-9]{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12][0-9]|3[01])T(?:[01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9](?:\\.[0-9]+)?$"
                },
                "createdTo": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "انتهای بازه زمان ایجاد، به وقت ایران؛ خود این زمان نیز در بازه است. زمان محلی تهران با مبنای UTC+03:30، بدون پسوند منطقه زمانی؛ قالب YYYY-MM-DDTHH:mm:ss با بخش اعشاری اختیاری ثانیه است.",
                    "format": "date-time-local",
                    "pattern": "^[0-9]{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12][0-9]|3[01])T(?:[01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9](?:\\.[0-9]+)?$"
                },
                "page": {
                    "type": "integer",
                    "description": "شماره صفحه از 1 شروع می‌شود؛ اندازه صفحه را سرور تعیین می‌کند.",
                    "format": "int32"
                }
            }
        },
        "CampaignState": {
            "type": "integer",
            "description": "وضعیت کلی کمپین برای جست‌وجو و دسته‌بندی. جدول کدها در `codes/campaign-filter-status.yaml`.",
            "x-enumNames": [
                "InProgress",
                "NeedsAction",
                "Completed"
            ],
            "enum": [
                1,
                2,
                3
            ],
            "x-enumDescriptions": [
                "در جریان",
                "نیازمند بررسی",
                "پایان‌یافته"
            ]
        },
        "ApiResponseOfApiPagedResponseOfApiCampaignRecipientItem": {
            "type": "object",
            "description": "پاکت پاسخ نسخه ۴ شامل `success`، `errorCode`، `error`، `moreInfo` و `result` است.",
            "additionalProperties": false,
            "properties": {
                "success": {
                    "type": "boolean",
                    "description": "موفق بودن درخواست؛ دریافت HTTP 200 به‌تنهایی نشانه موفقیت نیست."
                },
                "errorCode": {
                    "description": "کد خطا؛ در پاسخ موفق null است.",
                    "anyOf": [
                        {
                            "$ref": "#/components/schemas/ApiErrorType"
                        },
                        {
                            "type": "null"
                        }
                    ]
                },
                "error": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "توضیح خطا؛ در پاسخ موفق null است."
                },
                "moreInfo": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "جزئیات تکمیلی خطای سقف مصرف؛ در حالت عادی null است."
                },
                "result": {
                    "description": "نتیجه درخواست؛ در صورت خطا null است.",
                    "anyOf": [
                        {
                            "$ref": "#/components/schemas/ApiPagedResponseOfApiCampaignRecipientItem"
                        },
                        {
                            "type": "null"
                        }
                    ]
                }
            }
        },
        "ApiPagedResponseOfApiCampaignRecipientItem": {
            "type": "object",
            "description": "یک صفحه از نتایج؛ از `page: 1` تا `totalPages`.",
            "additionalProperties": false,
            "properties": {
                "page": {
                    "type": "integer",
                    "description": "شماره صفحه از 1 شروع می‌شود؛ اندازه صفحه را سرور تعیین می‌کند.",
                    "format": "int32"
                },
                "totalPages": {
                    "type": "integer",
                    "description": "تعداد صفحه‌های موجود.",
                    "format": "int32"
                },
                "totalCount": {
                    "type": "integer",
                    "description": "تعداد کل نتایج در همه صفحه‌ها.",
                    "format": "int32"
                },
                "items": {
                    "type": "array",
                    "description": "نتایج این صفحه.",
                    "items": {
                        "$ref": "#/components/schemas/ApiCampaignRecipientItem"
                    }
                }
            }
        },
        "ApiCampaignRecipientItem": {
            "type": "object",
            "description": "اطلاعات یک گیرنده کمپین؛ مبالغ به ریال است.",
            "additionalProperties": false,
            "properties": {
                "mobile": {
                    "type": "integer",
                    "description": "شمارهٔ گیرنده، مانند 9120000001 یا 989120000001. فقط کد تأیید صوتی شمارهٔ ثابت را هم می‌پذیرد.",
                    "format": "int64"
                },
                "status": {
                    "description": "تا پیش از ارسال برای گیرنده، null است.",
                    "anyOf": [
                        {
                            "$ref": "#/components/schemas/SentMessageStatus"
                        },
                        {
                            "type": "null"
                        }
                    ]
                },
                "statusTitle": {
                    "type": "string",
                    "description": "عنوان قابل خواندن وضعیت."
                },
                "reducedCredit": {
                    "type": "integer",
                    "description": "هزینه خالص این گیرنده؛ مبلغ کسرشده منهای مبلغ برگشتی.",
                    "format": "int64"
                },
                "sentAt": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "format": "date-time-local",
                    "pattern": "^[0-9]{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12][0-9]|3[01])T(?:[01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9](?:\\.[0-9]+)?$",
                    "description": "زمان محلی تهران با مبنای UTC+03:30، بدون پسوند منطقه زمانی؛ قالب YYYY-MM-DDTHH:mm:ss با بخش اعشاری اختیاری ثانیه است."
                }
            }
        },
        "ApiCampaignRecipientsRequest": {
            "type": "object",
            "description": "درخواست یک صفحه از گیرندگان کمپین و وضعیت تحویل آن‌ها.",
            "additionalProperties": false,
            "required": [
                "apiKey"
            ],
            "properties": {
                "apiKey": {
                    "type": "string",
                    "description": "کلید API حساب؛ الزامی است و با توکن ورود پنل تفاوت دارد.",
                    "example": "YOUR_API_KEY"
                },
                "campaignId": {
                    "type": "string",
                    "description": "شناسه دریافتی از ایجاد پیش‌نویس یا ثبت کمپین."
                },
                "page": {
                    "type": "integer",
                    "description": "شماره صفحه از 1 شروع می‌شود؛ اندازه صفحه را سرور تعیین می‌کند.",
                    "format": "int32"
                }
            }
        },
        "ApiResponseOfListOfSendResponseItem": {
            "type": "object",
            "description": "پاکت پاسخ نسخه ۴ شامل `success`، `errorCode`، `error`، `moreInfo` و `result` است.",
            "additionalProperties": false,
            "properties": {
                "success": {
                    "type": "boolean",
                    "description": "موفق بودن درخواست؛ دریافت HTTP 200 به‌تنهایی نشانه موفقیت نیست."
                },
                "errorCode": {
                    "description": "کد خطا؛ در پاسخ موفق null است.",
                    "anyOf": [
                        {
                            "$ref": "#/components/schemas/ApiErrorType"
                        },
                        {
                            "type": "null"
                        }
                    ]
                },
                "error": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "توضیح خطا؛ در پاسخ موفق null است."
                },
                "moreInfo": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "جزئیات تکمیلی خطای سقف مصرف؛ در حالت عادی null است."
                },
                "result": {
                    "type": [
                        "array",
                        "null"
                    ],
                    "description": "نتیجه درخواست؛ در صورت خطا null است.",
                    "items": {
                        "$ref": "#/components/schemas/SendResponseItem"
                    }
                }
            }
        },
        "SendResponseItem": {
            "type": "object",
            "description": "اطلاعات یک پیام پذیرفته‌شده برای ارسال.",
            "additionalProperties": false,
            "properties": {
                "id": {
                    "type": "string",
                    "description": "شناسه پیام در سامانه."
                },
                "userTraceId": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "شناسه پیگیری شما؛ اگر وارد نشده باشد null است."
                },
                "parts": {
                    "type": "integer",
                    "description": "تعداد پارت‌های پیام هنگام ثبت ارسال.",
                    "format": "int32"
                },
                "credit": {
                    "type": "number",
                    "description": "هزینه پیام هنگام ثبت ارسال، به ریال.",
                    "format": "decimal"
                }
            }
        },
        "SendBulkRequest": {
            "type": "object",
            "description": "ارسال یک متن از یک خط به چند گیرنده.",
            "additionalProperties": false,
            "required": [
                "apiKey",
                "recipients"
            ],
            "properties": {
                "apiKey": {
                    "type": "string",
                    "description": "کلید API حساب؛ الزامی است و با توکن ورود پنل تفاوت دارد.",
                    "example": "YOUR_API_KEY"
                },
                "text": {
                    "type": "string",
                    "description": "متن پیام."
                },
                "sender": {
                    "type": "integer",
                    "description": "شماره خط فرستنده؛ خطوط مجاز را از اطلاعات حساب بگیرید.",
                    "format": "int64"
                },
                "recipients": {
                    "type": "array",
                    "description": "گیرندگان پیام؛ دست‌کم یک گیرنده لازم است.",
                    "minItems": 1,
                    "items": {
                        "$ref": "#/components/schemas/SendBulkRecipient"
                    }
                },
                "sendTime": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "زمان ارسال به وقت ایران؛ اختیاری. زمان گذشته یعنی ارسال فوری؛ زمان آینده باید در بازه مجاز سامانه باشد. زمان محلی تهران با مبنای UTC+03:30، بدون پسوند منطقه زمانی؛ قالب YYYY-MM-DDTHH:mm:ss با بخش اعشاری اختیاری ثانیه است.",
                    "format": "date-time-local",
                    "pattern": "^[0-9]{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12][0-9]|3[01])T(?:[01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9](?:\\.[0-9]+)?$"
                }
            }
        },
        "SendBulkRecipient": {
            "type": "object",
            "additionalProperties": false,
            "properties": {
                "destination": {
                    "type": "integer",
                    "description": "شماره موبایل گیرنده، فقط با رقم.",
                    "format": "int64"
                },
                "userTraceId": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "شناسه پیگیری عددی دلخواه شما؛ اختیاری و در پاسخ ارسال بازگردانده می‌شود."
                }
            }
        },
        "SendMultipleRequest": {
            "type": "object",
            "description": "ارسال متن و خط فرستنده متفاوت برای هر گیرنده.",
            "additionalProperties": false,
            "required": [
                "apiKey",
                "recipients"
            ],
            "properties": {
                "apiKey": {
                    "type": "string",
                    "description": "کلید API حساب؛ الزامی است و با توکن ورود پنل تفاوت دارد.",
                    "example": "YOUR_API_KEY"
                },
                "recipients": {
                    "type": "array",
                    "description": "گیرندگان پیام؛ دست‌کم یک گیرنده لازم است.",
                    "minItems": 1,
                    "items": {
                        "$ref": "#/components/schemas/SendMultipleRecipient"
                    }
                }
            }
        },
        "SendMultipleRecipient": {
            "type": "object",
            "additionalProperties": false,
            "properties": {
                "sender": {
                    "type": "integer",
                    "description": "شماره خط فرستنده؛ خطوط مجاز را از اطلاعات حساب بگیرید.",
                    "format": "int64"
                },
                "text": {
                    "type": "string",
                    "description": "متن پیام."
                },
                "destination": {
                    "type": "integer",
                    "description": "شماره موبایل گیرنده، فقط با رقم.",
                    "format": "int64"
                },
                "userTraceId": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "شناسه پیگیری عددی دلخواه شما؛ اختیاری و در پاسخ ارسال بازگردانده می‌شود."
                }
            }
        },
        "ApiResponseOfListOfOtpResponseItem": {
            "type": "object",
            "description": "پاکت پاسخ نسخه ۴ شامل `success`، `errorCode`، `error`، `moreInfo` و `result` است.",
            "additionalProperties": false,
            "properties": {
                "success": {
                    "type": "boolean",
                    "description": "موفق بودن درخواست؛ دریافت HTTP 200 به‌تنهایی نشانه موفقیت نیست."
                },
                "errorCode": {
                    "description": "کد خطا؛ در پاسخ موفق null است.",
                    "anyOf": [
                        {
                            "$ref": "#/components/schemas/ApiErrorType"
                        },
                        {
                            "type": "null"
                        }
                    ]
                },
                "error": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "توضیح خطا؛ در پاسخ موفق null است."
                },
                "moreInfo": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "جزئیات تکمیلی خطای سقف مصرف؛ در حالت عادی null است."
                },
                "result": {
                    "type": [
                        "array",
                        "null"
                    ],
                    "description": "نتیجه درخواست؛ در صورت خطا null است.",
                    "items": {
                        "$ref": "#/components/schemas/OtpResponseItem"
                    }
                }
            }
        },
        "OtpResponseItem": {
            "type": "object",
            "description": "اطلاعات پیام رمز یک‌بارمصرف پذیرفته‌شده برای ارسال.",
            "additionalProperties": false,
            "properties": {
                "id": {
                    "type": "string",
                    "description": "شناسه پیام در سامانه."
                },
                "userTraceId": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "شناسه پیگیری شما؛ اگر وارد نشده باشد null است."
                },
                "parts": {
                    "type": "integer",
                    "description": "تعداد پارت‌های پیام هنگام ثبت ارسال.",
                    "format": "int32"
                },
                "credit": {
                    "type": "number",
                    "description": "هزینه پیام هنگام ثبت ارسال، به ریال.",
                    "format": "decimal"
                },
                "sender": {
                    "type": "integer",
                    "description": "شماره خطی که رمز یک‌بارمصرف را ارسال کرده است.",
                    "format": "int64"
                },
                "finalText": {
                    "type": "string",
                    "description": "متن نهایی پیامک یا متن خوانده‌شده در تماس؛ در ارسال صوتی `parts` تعداد پالس‌های قابل پرداخت است."
                }
            }
        },
        "CodeOtpRequest": {
            "type": "object",
            "description": "درخواست ارسال کد ۴ تا ۸ رقمی با پیامک یا تماس صوتی؛ به قالب اختصاصی نیاز ندارد.",
            "additionalProperties": false,
            "required": [
                "apiKey"
            ],
            "properties": {
                "apiKey": {
                    "type": "string",
                    "description": "کلید API حساب؛ الزامی است و با توکن ورود پنل تفاوت دارد.",
                    "example": "YOUR_API_KEY"
                },
                "destination": {
                    "type": "integer",
                    "description": "شماره موبایل گیرنده؛ ارسال صوتی شماره ثابت را هم می‌پذیرد.",
                    "format": "int64"
                },
                "code": {
                    "type": "string",
                    "description": "کد ۴ تا ۸ رقمی؛ ارقام فارسی هم پذیرفته می‌شوند."
                },
                "userTraceId": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "شناسه پیگیری عددی دلخواه شما؛ اختیاری و در پاسخ ارسال بازگردانده می‌شود."
                }
            }
        },
        "VoiceOtpRequest": {
            "type": "object",
            "description": "درخواست تماس صوتی برای خواندن کد یک‌بارمصرف.",
            "additionalProperties": false,
            "required": [
                "apiKey"
            ],
            "properties": {
                "apiKey": {
                    "type": "string",
                    "description": "کلید API حساب؛ الزامی است و با توکن ورود پنل تفاوت دارد.",
                    "example": "YOUR_API_KEY"
                },
                "destination": {
                    "type": "integer",
                    "description": "شماره موبایل گیرنده؛ ارسال صوتی شماره ثابت را هم می‌پذیرد.",
                    "format": "int64"
                },
                "code": {
                    "type": "string",
                    "description": "کد ۴ تا ۸ رقمی؛ ارقام فارسی هم پذیرفته می‌شوند."
                },
                "userTraceId": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "شناسه پیگیری عددی دلخواه شما؛ اختیاری و در پاسخ ارسال بازگردانده می‌شود."
                },
                "repeat": {
                    "type": "boolean",
                    "description": "اگر true باشد، کد دوباره خوانده می‌شود و هزینه تماس بیشتر است."
                }
            }
        },
        "OtpRequest": {
            "type": "object",
            "description": "ارسال قالب تأییدشده رمز یک‌بارمصرف به چند گیرنده.",
            "additionalProperties": false,
            "required": [
                "apiKey",
                "templateKey",
                "recipients"
            ],
            "properties": {
                "apiKey": {
                    "type": "string",
                    "description": "کلید API حساب؛ الزامی است و با توکن ورود پنل تفاوت دارد.",
                    "example": "YOUR_API_KEY"
                },
                "templateKey": {
                    "type": "string",
                    "description": "کلید قالب تأییدشده رمز یک‌بارمصرف حساب؛ الزامی."
                },
                "recipients": {
                    "type": "array",
                    "description": "گیرندگان پیام؛ دست‌کم یک گیرنده لازم است.",
                    "minItems": 1,
                    "items": {
                        "$ref": "#/components/schemas/OtpRequestItem"
                    }
                }
            }
        },
        "OtpRequestItem": {
            "type": "object",
            "additionalProperties": false,
            "properties": {
                "destination": {
                    "type": "integer",
                    "description": "شماره موبایل گیرنده، فقط با رقم.",
                    "format": "int64"
                },
                "userTraceId": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "شناسه پیگیری عددی دلخواه شما؛ اختیاری و در پاسخ ارسال بازگردانده می‌شود."
                },
                "parameters": {
                    "type": "array",
                    "description": "مقادیر جایگزین بخش‌های {1}، {2} و ... در قالب.",
                    "items": {
                        "type": "string"
                    }
                }
            }
        },
        "OtpSingleRequest": {
            "type": "object",
            "description": "ارسال قالب رمز یک‌بارمصرف به یک گیرنده با فیلدهای `p1` تا `p10` در بدنه JSON.",
            "additionalProperties": false,
            "required": [
                "apiKey",
                "templateKey"
            ],
            "properties": {
                "apiKey": {
                    "type": "string",
                    "description": "کلید API حساب؛ الزامی است و با توکن ورود پنل تفاوت دارد.",
                    "example": "YOUR_API_KEY"
                },
                "templateKey": {
                    "type": "string",
                    "description": "کلید قالب تأییدشده رمز یک‌بارمصرف حساب؛ الزامی."
                },
                "destination": {
                    "type": "integer",
                    "description": "شماره موبایل گیرنده، فقط با رقم.",
                    "format": "int64"
                },
                "p1": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "مقدار پارامتر اول قالب؛ اختیاری."
                },
                "p2": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "مقدار پارامتر دوم قالب؛ اختیاری."
                },
                "p3": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "مقدار پارامتر سوم قالب؛ اختیاری."
                },
                "p4": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "مقدار پارامتر چهارم قالب؛ اختیاری."
                },
                "p5": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "مقدار پارامتر پنجم قالب؛ اختیاری."
                },
                "p6": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "مقدار پارامتر ششم قالب؛ اختیاری."
                },
                "p7": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "مقدار پارامتر هفتم قالب؛ اختیاری."
                },
                "p8": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "مقدار پارامتر هشتم قالب؛ اختیاری."
                },
                "p9": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "مقدار پارامتر نهم قالب؛ اختیاری."
                },
                "p10": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "مقدار پارامتر دهم قالب؛ اختیاری."
                }
            }
        },
        "OtpSingleConcatRequest": {
            "type": "object",
            "description": "ارسال قالب رمز یک‌بارمصرف با پارامترهای جداشده با ;.",
            "additionalProperties": false,
            "required": [
                "apiKey",
                "templateKey"
            ],
            "properties": {
                "apiKey": {
                    "type": "string",
                    "description": "کلید API حساب؛ الزامی است و با توکن ورود پنل تفاوت دارد.",
                    "example": "YOUR_API_KEY"
                },
                "templateKey": {
                    "type": "string",
                    "description": "کلید قالب تأییدشده رمز یک‌بارمصرف حساب؛ الزامی."
                },
                "destination": {
                    "type": "integer",
                    "description": "شماره موبایل گیرنده، فقط با رقم.",
                    "format": "int64"
                },
                "p": {
                    "type": "string",
                    "description": "پارامترهای قالب به ترتیب و با جداکننده ;؛ مانند Ali;12345."
                }
            }
        },
        "ApiResponseOfListOfTokenListItem": {
            "type": "object",
            "description": "پاکت پاسخ نسخه ۴ شامل `success`، `errorCode`، `error`، `moreInfo` و `result` است.",
            "additionalProperties": false,
            "properties": {
                "success": {
                    "type": "boolean",
                    "description": "موفق بودن درخواست؛ دریافت HTTP 200 به‌تنهایی نشانه موفقیت نیست."
                },
                "errorCode": {
                    "description": "کد خطا؛ در پاسخ موفق null است.",
                    "anyOf": [
                        {
                            "$ref": "#/components/schemas/ApiErrorType"
                        },
                        {
                            "type": "null"
                        }
                    ]
                },
                "error": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "توضیح خطا؛ در پاسخ موفق null است."
                },
                "moreInfo": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "جزئیات تکمیلی خطای سقف مصرف؛ در حالت عادی null است."
                },
                "result": {
                    "type": [
                        "array",
                        "null"
                    ],
                    "description": "نتیجه درخواست؛ در صورت خطا null است.",
                    "items": {
                        "$ref": "#/components/schemas/TokenListItem"
                    }
                }
            }
        },
        "TokenListItem": {
            "type": "object",
            "description": "اطلاعات یک قالب رمز یک‌بارمصرف.",
            "additionalProperties": false,
            "properties": {
                "key": {
                    "type": "string",
                    "description": "کلید قالب؛ در بدنه JSON مقدار `templateKey` و در query مقدار `TemplateKey` است."
                },
                "textTemplate": {
                    "type": "string",
                    "description": "متن قالب همراه با جای پارامترها."
                },
                "status": {
                    "$ref": "#/components/schemas/TokenListItemStatus",
                    "description": "وضعیت تأیید قالب. جدول وضعیت در `codes/template-status.yaml`."
                }
            }
        },
        "TokenListItemStatus": {
            "type": "integer",
            "description": "وضعیت تأیید قالب رمز یک‌بارمصرف. جدول کدها در `codes/template-status.yaml`.",
            "x-enumNames": [
                "Pending",
                "Approved",
                "Rejected",
                "RejectedPermanently"
            ],
            "enum": [
                1,
                2,
                3,
                4
            ],
            "x-enumDescriptions": [
                "در انتظار تأیید",
                "تأییدشده",
                "ردشده",
                "رد قطعی"
            ]
        },
        "TokenListRequest": {
            "type": "object",
            "description": "فهرست قالب‌های رمز یک‌بارمصرف حساب و وضعیت تأیید آن‌ها.",
            "additionalProperties": false,
            "required": [
                "apiKey"
            ],
            "properties": {
                "apiKey": {
                    "type": "string",
                    "description": "کلید API حساب؛ الزامی است و با توکن ورود پنل تفاوت دارد.",
                    "example": "YOUR_API_KEY"
                }
            }
        },
        "ApiResponseOfListOfStatusResponseItem": {
            "type": "object",
            "description": "پاکت پاسخ نسخه ۴ شامل `success`، `errorCode`، `error`، `moreInfo` و `result` است.",
            "additionalProperties": false,
            "properties": {
                "success": {
                    "type": "boolean",
                    "description": "موفق بودن درخواست؛ دریافت HTTP 200 به‌تنهایی نشانه موفقیت نیست."
                },
                "errorCode": {
                    "description": "کد خطا؛ در پاسخ موفق null است.",
                    "anyOf": [
                        {
                            "$ref": "#/components/schemas/ApiErrorType"
                        },
                        {
                            "type": "null"
                        }
                    ]
                },
                "error": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "توضیح خطا؛ در پاسخ موفق null است."
                },
                "moreInfo": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "جزئیات تکمیلی خطای سقف مصرف؛ در حالت عادی null است."
                },
                "result": {
                    "type": [
                        "array",
                        "null"
                    ],
                    "description": "نتیجه درخواست؛ در صورت خطا null است.",
                    "items": {
                        "$ref": "#/components/schemas/StatusResponseItem"
                    }
                }
            }
        },
        "StatusResponseItem": {
            "type": "object",
            "description": "وضعیت تحویل یک پیام.",
            "additionalProperties": false,
            "properties": {
                "id": {
                    "type": "string",
                    "description": "شناسه رکورد؛ در JSON به‌صورت رشته عددی است."
                },
                "userTraceId": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "شناسه پیگیری عددی دلخواه شما؛ اختیاری و در پاسخ ارسال بازگردانده می‌شود."
                },
                "statusCode": {
                    "$ref": "#/components/schemas/ApiMessageStatus",
                    "description": "کد وضعیت تحویل. دسته pending شامل 0، 1، 2، 3 و 10؛ دسته final شامل 4 تا 7، 9 و 11 تا 16؛ دسته not-sent شامل 17 تا 21؛ دسته not-found شامل 8 است. جزئیات در `codes/status-codes.yaml`."
                },
                "rejectionReason": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "دلیل رد پیام، در صورت وجود."
                },
                "status": {
                    "type": "string",
                    "description": "شرح فارسی وضعیت؛ کد ناشناخته با عنوان وضعیت نامشخص نمایش داده می‌شود."
                }
            }
        },
        "ApiMessageStatus": {
            "type": "integer",
            "description": "وضعیت تحویل پیام در StatusById و StatusByUserTraceId؛ شماره کدها در V3 و V4 یکسان است. جدول کدها در `codes/status-codes.yaml`.",
            "x-enumNames": [
                "InQueue",
                "SentNoStatus",
                "SentInQueue",
                "SentPendingToDeliver",
                "Delivered",
                "SentFailed",
                "Failed",
                "BlackList",
                "NotFound",
                "Expired",
                "Unknown",
                "DeactiveDestination",
                "UserBlackList",
                "InvalidDestinationForOperator",
                "HasBlockWord",
                "UnsubscribedByRecepient",
                "BlockedByRequester",
                "DailyLimitReached",
                "ApiLimitReached",
                "NightlyLimitReached",
                "ShareLineLimitReached",
                "AccountNotAuthenticated"
            ],
            "enum": [
                0,
                1,
                2,
                3,
                4,
                5,
                6,
                7,
                8,
                9,
                10,
                11,
                12,
                13,
                14,
                15,
                16,
                17,
                18,
                19,
                20,
                21
            ],
            "x-enumDescriptions": [
                "در صف سامانه",
                "ارسال شده، بدون وضعیت",
                "ارسال شده، در صف",
                "در انتظار تحویل گوشی",
                "تحویل به گوشی",
                "نرسیده به گوشی",
                "خطا در ارسال",
                "گیرنده مسدود",
                "شناسه پیدا نشد",
                "منقضی",
                "نامشخص",
                "دریافت کننده نامعتبر",
                "گیرنده در لیست سیاه کاربر است",
                "گیرنده نامعتبر",
                "متن حاوی کلمه ممنوع",
                "لغو دریافت توسط گیرنده",
                "بلاک شده",
                "اتمام سقف ارسال روزانه",
                "اتمام سقف ارسال Api",
                "اتمام سقف ارسال شبانه",
                "اتمام سقف خط اشتراکی",
                "حساب احراز نشده"
            ]
        },
        "StatusByIdRequest": {
            "type": "object",
            "description": "دریافت وضعیت تحویل با شناسه پیام.",
            "additionalProperties": false,
            "required": [
                "apiKey"
            ],
            "properties": {
                "apiKey": {
                    "type": "string",
                    "description": "کلید API حساب؛ الزامی است و با توکن ورود پنل تفاوت دارد.",
                    "example": "YOUR_API_KEY"
                },
                "ids": {
                    "type": "array",
                    "description": "شناسه پیام‌های همین حساب، دریافتی از پاسخ ارسال.",
                    "items": {
                        "type": "string"
                    }
                }
            }
        },
        "StatusByUserTraceIdRequest": {
            "type": "object",
            "description": "دریافت وضعیت تحویل با شناسه پیگیری دلخواه شما.",
            "additionalProperties": false,
            "required": [
                "apiKey"
            ],
            "properties": {
                "apiKey": {
                    "type": "string",
                    "description": "کلید API حساب؛ الزامی است و با توکن ورود پنل تفاوت دارد.",
                    "example": "YOUR_API_KEY"
                },
                "userTraceIds": {
                    "type": "array",
                    "description": "شناسه‌های پیگیری دلخواه شما برای جست‌وجو در همین حساب.",
                    "items": {
                        "type": "string"
                    }
                }
            }
        },
        "ApiResponseOfAccountDetail": {
            "type": "object",
            "description": "پاکت پاسخ نسخه ۴ شامل `success`، `errorCode`، `error`، `moreInfo` و `result` است.",
            "additionalProperties": false,
            "properties": {
                "success": {
                    "type": "boolean",
                    "description": "موفق بودن درخواست؛ دریافت HTTP 200 به‌تنهایی نشانه موفقیت نیست."
                },
                "errorCode": {
                    "description": "کد خطا؛ در پاسخ موفق null است.",
                    "anyOf": [
                        {
                            "$ref": "#/components/schemas/ApiErrorType"
                        },
                        {
                            "type": "null"
                        }
                    ]
                },
                "error": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "توضیح خطا؛ در پاسخ موفق null است."
                },
                "moreInfo": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "جزئیات تکمیلی خطای سقف مصرف؛ در حالت عادی null است."
                },
                "result": {
                    "description": "نتیجه درخواست؛ در صورت خطا null است.",
                    "anyOf": [
                        {
                            "$ref": "#/components/schemas/AccountDetail"
                        },
                        {
                            "type": "null"
                        }
                    ]
                }
            }
        },
        "AccountDetail": {
            "type": "object",
            "description": "اطلاعات اعتبار حساب و خطوط فرستنده.",
            "additionalProperties": false,
            "properties": {
                "credit": {
                    "type": "number",
                    "description": "مبلغ اعتبار به ریال.",
                    "format": "decimal"
                },
                "availableSenders": {
                    "type": "array",
                    "description": "خطوط فرستنده مجاز این کلید؛ یکی را در فیلد `sender` بدنه JSON قرار دهید.",
                    "items": {
                        "type": "integer",
                        "format": "int64"
                    }
                }
            }
        },
        "AccountInfoRequest": {
            "type": "object",
            "description": "اعتبار حساب و خطوط فرستنده مجاز.",
            "additionalProperties": false,
            "required": [
                "apiKey"
            ],
            "properties": {
                "apiKey": {
                    "type": "string",
                    "description": "کلید API حساب؛ الزامی است و با توکن ورود پنل تفاوت دارد.",
                    "example": "YOUR_API_KEY"
                }
            }
        },
        "ApiResponseOfListOfInboxResponseItem": {
            "type": "object",
            "description": "پاکت پاسخ نسخه ۴ شامل `success`، `errorCode`، `error`، `moreInfo` و `result` است.",
            "additionalProperties": false,
            "properties": {
                "success": {
                    "type": "boolean",
                    "description": "موفق بودن درخواست؛ دریافت HTTP 200 به‌تنهایی نشانه موفقیت نیست."
                },
                "errorCode": {
                    "description": "کد خطا؛ در پاسخ موفق null است.",
                    "anyOf": [
                        {
                            "$ref": "#/components/schemas/ApiErrorType"
                        },
                        {
                            "type": "null"
                        }
                    ]
                },
                "error": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "توضیح خطا؛ در پاسخ موفق null است."
                },
                "moreInfo": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "جزئیات تکمیلی خطای سقف مصرف؛ در حالت عادی null است."
                },
                "result": {
                    "type": [
                        "array",
                        "null"
                    ],
                    "description": "نتیجه درخواست؛ در صورت خطا null است.",
                    "items": {
                        "$ref": "#/components/schemas/InboxResponseItem"
                    }
                }
            }
        },
        "InboxResponseItem": {
            "type": "object",
            "description": "یک پیام ورودی دریافتی از GetInbox.",
            "additionalProperties": false,
            "properties": {
                "id": {
                    "type": "string",
                    "description": "شناسه پیام ورودی."
                },
                "text": {
                    "type": "string",
                    "description": "متن پیامک دریافتی."
                },
                "from": {
                    "type": "integer",
                    "description": "شماره فرستنده پیام ورودی.",
                    "format": "int64"
                },
                "to": {
                    "type": "integer",
                    "description": "شماره خط دریافت‌کننده پیام.",
                    "format": "int64"
                },
                "time": {
                    "type": "string",
                    "description": "زمان دریافت با قالب yyyy-MM-dd HH:mm:ss، بدون پسوند منطقه زمانی، به وقت محلی تهران با مبنای UTC+03:30."
                }
            }
        },
        "GetInboxRequest": {
            "type": "object",
            "description": "دریافت پیام‌های ورودی خوانده‌نشده.",
            "additionalProperties": false,
            "required": [
                "apiKey"
            ],
            "properties": {
                "apiKey": {
                    "type": "string",
                    "description": "کلید API حساب؛ الزامی است و با توکن ورود پنل تفاوت دارد.",
                    "example": "YOUR_API_KEY"
                }
            }
        },
        "ApiResponseOfListOfPhonebookGroupItem": {
            "type": "object",
            "description": "پاکت پاسخ نسخه ۴ شامل `success`، `errorCode`، `error`، `moreInfo` و `result` است.",
            "additionalProperties": false,
            "properties": {
                "success": {
                    "type": "boolean",
                    "description": "موفق بودن درخواست؛ دریافت HTTP 200 به‌تنهایی نشانه موفقیت نیست."
                },
                "errorCode": {
                    "description": "کد خطا؛ در پاسخ موفق null است.",
                    "anyOf": [
                        {
                            "$ref": "#/components/schemas/ApiErrorType"
                        },
                        {
                            "type": "null"
                        }
                    ]
                },
                "error": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "توضیح خطا؛ در پاسخ موفق null است."
                },
                "moreInfo": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "جزئیات تکمیلی خطای سقف مصرف؛ در حالت عادی null است."
                },
                "result": {
                    "type": [
                        "array",
                        "null"
                    ],
                    "description": "نتیجه درخواست؛ در صورت خطا null است.",
                    "items": {
                        "$ref": "#/components/schemas/PhonebookGroupItem"
                    }
                }
            }
        },
        "PhonebookGroupItem": {
            "type": "object",
            "description": "اطلاعات گروه دفترچه تلفن.",
            "additionalProperties": false,
            "properties": {
                "id": {
                    "type": "string",
                    "description": "شناسه رکورد؛ در JSON به‌صورت رشته عددی است."
                },
                "name": {
                    "type": "string",
                    "description": "نام نمایشی گروه دفترچه تلفن."
                },
                "contactCount": {
                    "type": [
                        "integer",
                        "null"
                    ],
                    "description": "تعداد مخاطبان گروه، در صورت موجود بودن.",
                    "format": "int32"
                },
                "note": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "یادداشت اختیاری."
                },
                "iconKey": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "کلید آیکن گروه؛ اختیاری."
                }
            }
        },
        "PhonebookGroupsRequest": {
            "type": "object",
            "description": "فهرست گروه‌های دفترچه تلفن حساب.",
            "additionalProperties": false,
            "required": [
                "apiKey"
            ],
            "properties": {
                "apiKey": {
                    "type": "string",
                    "description": "کلید API حساب؛ الزامی است و با توکن ورود پنل تفاوت دارد.",
                    "example": "YOUR_API_KEY"
                }
            }
        },
        "ApiResponseOfCreatePhonebookGroupResult": {
            "type": "object",
            "description": "پاکت پاسخ نسخه ۴ شامل `success`، `errorCode`، `error`، `moreInfo` و `result` است.",
            "additionalProperties": false,
            "properties": {
                "success": {
                    "type": "boolean",
                    "description": "موفق بودن درخواست؛ دریافت HTTP 200 به‌تنهایی نشانه موفقیت نیست."
                },
                "errorCode": {
                    "description": "کد خطا؛ در پاسخ موفق null است.",
                    "anyOf": [
                        {
                            "$ref": "#/components/schemas/ApiErrorType"
                        },
                        {
                            "type": "null"
                        }
                    ]
                },
                "error": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "توضیح خطا؛ در پاسخ موفق null است."
                },
                "moreInfo": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "جزئیات تکمیلی خطای سقف مصرف؛ در حالت عادی null است."
                },
                "result": {
                    "description": "نتیجه درخواست؛ در صورت خطا null است.",
                    "anyOf": [
                        {
                            "$ref": "#/components/schemas/CreatePhonebookGroupResult"
                        },
                        {
                            "type": "null"
                        }
                    ]
                }
            }
        },
        "CreatePhonebookGroupResult": {
            "type": "object",
            "description": "نتیجه ساخت گروه دفترچه تلفن.",
            "additionalProperties": false,
            "properties": {
                "groupId": {
                    "type": "string",
                    "description": "شناسه گروه دفترچه تلفن همین حساب."
                }
            }
        },
        "CreatePhonebookGroupRequest": {
            "type": "object",
            "description": "ساخت گروه دفترچه تلفن؛ نام گروه الزامی است و شماره موبایل همیشه جزو اطلاعات مخاطب است.",
            "additionalProperties": false,
            "required": [
                "apiKey",
                "name"
            ],
            "properties": {
                "apiKey": {
                    "type": "string",
                    "description": "کلید API حساب؛ الزامی است و با توکن ورود پنل تفاوت دارد.",
                    "example": "YOUR_API_KEY"
                },
                "name": {
                    "type": "string",
                    "description": "نام نمایشی گروه دفترچه تلفن."
                },
                "note": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "یادداشت اختیاری."
                },
                "iconKey": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "کلید آیکن گروه؛ اختیاری."
                }
            }
        },
        "ApiResponseOfCreatePhonebookGroupWithContactsResult": {
            "type": "object",
            "description": "پاکت پاسخ نسخه ۴ شامل `success`، `errorCode`، `error`، `moreInfo` و `result` است.",
            "additionalProperties": false,
            "properties": {
                "success": {
                    "type": "boolean",
                    "description": "موفق بودن درخواست؛ دریافت HTTP 200 به‌تنهایی نشانه موفقیت نیست."
                },
                "errorCode": {
                    "description": "کد خطا؛ در پاسخ موفق null است.",
                    "anyOf": [
                        {
                            "$ref": "#/components/schemas/ApiErrorType"
                        },
                        {
                            "type": "null"
                        }
                    ]
                },
                "error": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "توضیح خطا؛ در پاسخ موفق null است."
                },
                "moreInfo": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "جزئیات تکمیلی خطای سقف مصرف؛ در حالت عادی null است."
                },
                "result": {
                    "description": "نتیجه درخواست؛ در صورت خطا null است.",
                    "anyOf": [
                        {
                            "$ref": "#/components/schemas/CreatePhonebookGroupWithContactsResult"
                        },
                        {
                            "type": "null"
                        }
                    ]
                }
            }
        },
        "CreatePhonebookGroupWithContactsResult": {
            "type": "object",
            "description": "نتیجه ساخت گروه همراه با مخاطبان.",
            "additionalProperties": false,
            "properties": {
                "groupId": {
                    "type": "string",
                    "description": "شناسه گروه دفترچه تلفن همین حساب."
                },
                "totalRows": {
                    "type": "integer",
                    "description": "تعداد ردیف‌های دریافتی.",
                    "format": "int32"
                },
                "inserted": {
                    "type": "integer",
                    "description": "تعداد ردیف‌های ذخیره‌شده؛ شماره‌های تکراری فقط یک بار ذخیره می‌شوند.",
                    "format": "int32"
                },
                "errors": {
                    "type": "array",
                    "items": {
                        "$ref": "#/components/schemas/PhonebookContactError"
                    }
                },
                "message": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "توضیح تکمیلی نتیجه؛ اختیاری."
                }
            }
        },
        "PhonebookContactError": {
            "type": "object",
            "additionalProperties": false,
            "properties": {
                "index": {
                    "type": "string",
                    "description": "شناسه ردیف دارای خطا."
                },
                "title": {
                    "type": "string"
                },
                "problems": {
                    "type": "array",
                    "description": "خطاهای اعتبارسنجی این ردیف.",
                    "items": {
                        "type": "string"
                    }
                }
            }
        },
        "CreatePhonebookGroupWithContactsRequest": {
            "type": "object",
            "description": "ساخت گروه همراه با مخاطبان؛ شماره نامعتبر باعث رد کل درخواست می‌شود.",
            "additionalProperties": false,
            "required": [
                "apiKey",
                "name",
                "contacts"
            ],
            "properties": {
                "apiKey": {
                    "type": "string",
                    "description": "کلید API حساب؛ الزامی است و با توکن ورود پنل تفاوت دارد.",
                    "example": "YOUR_API_KEY"
                },
                "name": {
                    "type": "string",
                    "description": "نام نمایشی گروه دفترچه تلفن."
                },
                "note": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "یادداشت اختیاری."
                },
                "iconKey": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "کلید آیکن گروه؛ اختیاری."
                },
                "contacts": {
                    "type": "array",
                    "description": "مخاطبان برای افزودن یا ویرایش در گروه.",
                    "minItems": 1,
                    "items": {
                        "$ref": "#/components/schemas/PhonebookContactInput"
                    }
                }
            }
        },
        "PhonebookContactInput": {
            "type": "object",
            "additionalProperties": false,
            "required": [
                "mobile"
            ],
            "properties": {
                "mobile": {
                    "type": "integer",
                    "description": "شماره موبایل الزامی است؛ مانند 9123456789 یا 989123456789.",
                    "format": "int64"
                },
                "firstName": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "نام مخاطب؛ اختیاری."
                },
                "lastName": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "نام خانوادگی مخاطب؛ اختیاری."
                },
                "email": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "ایمیل مخاطب؛ اختیاری."
                },
                "nickName": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "نام مستعار مخاطب؛ اختیاری."
                },
                "companyName": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "نام شرکت؛ اختیاری."
                },
                "nationalCode": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "کد ملی مخاطب؛ اختیاری."
                }
            }
        },
        "ApiResponseOfUpsertPhonebookContactsResult": {
            "type": "object",
            "description": "پاکت پاسخ نسخه ۴ شامل `success`، `errorCode`، `error`، `moreInfo` و `result` است.",
            "additionalProperties": false,
            "properties": {
                "success": {
                    "type": "boolean",
                    "description": "موفق بودن درخواست؛ دریافت HTTP 200 به‌تنهایی نشانه موفقیت نیست."
                },
                "errorCode": {
                    "description": "کد خطا؛ در پاسخ موفق null است.",
                    "anyOf": [
                        {
                            "$ref": "#/components/schemas/ApiErrorType"
                        },
                        {
                            "type": "null"
                        }
                    ]
                },
                "error": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "توضیح خطا؛ در پاسخ موفق null است."
                },
                "moreInfo": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "جزئیات تکمیلی خطای سقف مصرف؛ در حالت عادی null است."
                },
                "result": {
                    "description": "نتیجه درخواست؛ در صورت خطا null است.",
                    "anyOf": [
                        {
                            "$ref": "#/components/schemas/UpsertPhonebookContactsResult"
                        },
                        {
                            "type": "null"
                        }
                    ]
                }
            }
        },
        "UpsertPhonebookContactsResult": {
            "type": "object",
            "description": "نتیجه افزودن یا ویرایش گروهی مخاطبان.",
            "additionalProperties": false,
            "properties": {
                "groupId": {
                    "type": "string",
                    "description": "شناسه گروه دفترچه تلفن همین حساب."
                },
                "errors": {
                    "type": "array",
                    "description": "ردیف‌های دارای خطا؛ فهرست خالی یعنی همه ردیف‌ها پذیرفته شده‌اند.",
                    "items": {
                        "$ref": "#/components/schemas/PhonebookContactError"
                    }
                },
                "message": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "توضیح تکمیلی نتیجه؛ اختیاری."
                }
            }
        },
        "UpsertPhonebookContactsRequest": {
            "type": "object",
            "description": "افزودن یا ویرایش مخاطبان گروه؛ اطلاعات شماره‌های موجود با مقادیر جدید جایگزین می‌شود.",
            "additionalProperties": false,
            "required": [
                "apiKey"
            ],
            "properties": {
                "apiKey": {
                    "type": "string",
                    "description": "کلید API حساب؛ الزامی است و با توکن ورود پنل تفاوت دارد.",
                    "example": "YOUR_API_KEY"
                },
                "groupId": {
                    "type": "string",
                    "description": "شناسه گروه دفترچه تلفن همین حساب."
                },
                "contacts": {
                    "type": "array",
                    "description": "مخاطبان برای افزودن یا ویرایش در گروه.",
                    "items": {
                        "$ref": "#/components/schemas/PhonebookContactInput"
                    }
                }
            }
        },
        "ApiResponseOfRemovePhonebookContactsResult": {
            "type": "object",
            "description": "پاکت پاسخ نسخه ۴ شامل `success`، `errorCode`، `error`، `moreInfo` و `result` است.",
            "additionalProperties": false,
            "properties": {
                "success": {
                    "type": "boolean",
                    "description": "موفق بودن درخواست؛ دریافت HTTP 200 به‌تنهایی نشانه موفقیت نیست."
                },
                "errorCode": {
                    "description": "کد خطا؛ در پاسخ موفق null است.",
                    "anyOf": [
                        {
                            "$ref": "#/components/schemas/ApiErrorType"
                        },
                        {
                            "type": "null"
                        }
                    ]
                },
                "error": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "توضیح خطا؛ در پاسخ موفق null است."
                },
                "moreInfo": {
                    "type": [
                        "string",
                        "null"
                    ],
                    "description": "جزئیات تکمیلی خطای سقف مصرف؛ در حالت عادی null است."
                },
                "result": {
                    "description": "نتیجه درخواست؛ در صورت خطا null است.",
                    "anyOf": [
                        {
                            "$ref": "#/components/schemas/RemovePhonebookContactsResult"
                        },
                        {
                            "type": "null"
                        }
                    ]
                }
            }
        },
        "RemovePhonebookContactsResult": {
            "type": "object",
            "description": "نتیجه حذف مخاطبان با شماره موبایل.",
            "additionalProperties": false,
            "properties": {
                "groupId": {
                    "type": "string",
                    "description": "شناسه گروه دفترچه تلفن همین حساب."
                },
                "removed": {
                    "type": "integer",
                    "description": "تعداد مخاطبان حذف‌شده.",
                    "format": "int32"
                }
            }
        },
        "RemovePhonebookContactsRequest": {
            "type": "object",
            "description": "حذف مخاطبان گروه با شماره موبایل.",
            "additionalProperties": false,
            "required": [
                "apiKey"
            ],
            "properties": {
                "apiKey": {
                    "type": "string",
                    "description": "کلید API حساب؛ الزامی است و با توکن ورود پنل تفاوت دارد.",
                    "example": "YOUR_API_KEY"
                },
                "groupId": {
                    "type": "string",
                    "description": "شناسه گروه دفترچه تلفن همین حساب."
                },
                "mobiles": {
                    "type": "array",
                    "description": "شماره موبایل مخاطبانی که باید از گروه حذف شوند.",
                    "items": {
                        "type": "integer",
                        "format": "int64"
                    }
                }
            }
        }
    },
    "operations": [
        {
            "path": "Send",
            "verb": "POST",
            "summary": "ارسال یک متن به گیرندگان.",
            "description": "برای ارسال یک متن از یک خط به گیرندگان درخواست. متن و خط در سطح درخواست قرار دارند و هر گیرنده شماره و شناسه پیگیری خودش را دارد.\n\nمجوز لازم برای کلید: `Send`.",
            "request": {
                "$ref": "#/components/schemas/SendBulkRequest"
            },
            "response": {
                "$ref": "#/components/schemas/ApiResponseOfListOfSendResponseItem"
            }
        },
        {
            "path": "SendBulk",
            "verb": "POST",
            "summary": "ارسال یک متن به چند گیرنده.",
            "description": "برای ارسال یک متن مشترک از یک خط به چند گیرنده. مقدار `userTraceId` برای هر گیرنده در ورودی قرار می‌گیرد.\n\nمجوز لازم برای کلید: `Send`.",
            "request": {
                "$ref": "#/components/schemas/SendBulkRequest"
            },
            "response": {
                "$ref": "#/components/schemas/ApiResponseOfListOfSendResponseItem"
            }
        },
        {
            "path": "SendMultiple",
            "verb": "POST",
            "summary": "ارسال متن و خط فرستنده متفاوت برای هر گیرنده.",
            "description": "برای ارسال متن و خط فرستنده متفاوت به گیرندگان متفاوت. هر درایه `recipients` شامل `sender`، `text`، `destination` و شناسه پیگیری خودش است. این متد فقط روی سرور عملیاتی ارائه می‌شود.\n\nمجوز لازم برای کلید: `Send`.",
            "request": {
                "$ref": "#/components/schemas/SendMultipleRequest"
            },
            "response": {
                "$ref": "#/components/schemas/ApiResponseOfListOfSendResponseItem"
            }
        },
        {
            "path": "SendOtp",
            "verb": "POST",
            "summary": "ارسال کد ۴ تا ۸ رقمی با متن ثابت سامانه.",
            "description": "برای فرستادن کد ۴ تا ۸ رقمی با متن ثابت سامانه، بدون تعریف قالب اختصاصی. کد در فیلد `code` قرار می‌گیرد و ارقام فارسی نیز پذیرفته می‌شوند.\n\nمجوز لازم برای کلید: `Send`. دسترسی OTP حساب نیز باید فعال باشد.",
            "request": {
                "$ref": "#/components/schemas/CodeOtpRequest"
            },
            "response": {
                "$ref": "#/components/schemas/ApiResponseOfListOfOtpResponseItem"
            }
        },
        {
            "path": "SendVoiceOtp",
            "verb": "POST",
            "summary": "خواندن کد ۴ تا ۸ رقمی با تماس صوتی؛ Repeat باعث تکرار کد می‌شود.",
            "description": "برای خواندن کد ۴ تا ۸ رقمی با تماس صوتی. شماره ثابت نیز پذیرفته می‌شود. با `repeat: true` کد دوباره خوانده می‌شود و هزینه تماس بیشتر است.\n\nمجوز لازم برای کلید: `Send`. دسترسی OTP حساب نیز باید فعال باشد.",
            "request": {
                "$ref": "#/components/schemas/VoiceOtpRequest"
            },
            "response": {
                "$ref": "#/components/schemas/ApiResponseOfListOfOtpResponseItem"
            }
        },
        {
            "path": "SendTokenMulti",
            "verb": "POST",
            "summary": "ارسال قالب تأییدشده با پارامترهای مخصوص هر گیرنده.",
            "description": "برای ارسال یک قالب تأییدشده به چند گیرنده، با مقدارهای مخصوص هر گیرنده. مقدارها در آرایه `parameters` هر گیرنده و به ترتیب جای‌گاه‌های قالب قرار می‌گیرند.\n\nمجوز لازم برای کلید: `Send`. دسترسی OTP حساب نیز باید فعال باشد.",
            "request": {
                "$ref": "#/components/schemas/OtpRequest"
            },
            "response": {
                "$ref": "#/components/schemas/ApiResponseOfListOfOtpResponseItem"
            }
        },
        {
            "path": "SendTokenSingle",
            "verb": "GET",
            "summary": "ارسال قالب با پارامترهای نشانی؛ برای حفظ کلید از POST استفاده کنید.",
            "description": "برای ارسال قالب به یک گیرنده با مقدارهای جداگانه پارامترها. نام فیلدها در JSON، `p1` تا `p10` و در query، `P1` تا `P10` است.\n\nمجوز لازم برای کلید: `Send`. دسترسی OTP حساب نیز باید فعال باشد.\n\nدر این متد، `ApiKey` در پارامترهای نشانی است. در صورت امکان از نسخهٔ POST استفاده کنید.",
            "request": {
                "type": "object",
                "properties": {
                    "ApiKey": {
                        "type": "string"
                    },
                    "TemplateKey": {
                        "type": "string"
                    },
                    "Destination": {
                        "type": "integer",
                        "format": "int64"
                    },
                    "P1": {
                        "type": [
                            "string",
                            "null"
                        ]
                    },
                    "P2": {
                        "type": [
                            "string",
                            "null"
                        ]
                    },
                    "P3": {
                        "type": [
                            "string",
                            "null"
                        ]
                    },
                    "P4": {
                        "type": [
                            "string",
                            "null"
                        ]
                    },
                    "P5": {
                        "type": [
                            "string",
                            "null"
                        ]
                    },
                    "P6": {
                        "type": [
                            "string",
                            "null"
                        ]
                    },
                    "P7": {
                        "type": [
                            "string",
                            "null"
                        ]
                    },
                    "P8": {
                        "type": [
                            "string",
                            "null"
                        ]
                    },
                    "P9": {
                        "type": [
                            "string",
                            "null"
                        ]
                    },
                    "P10": {
                        "type": [
                            "string",
                            "null"
                        ]
                    }
                },
                "required": [
                    "ApiKey",
                    "TemplateKey"
                ]
            },
            "response": {
                "$ref": "#/components/schemas/ApiResponseOfListOfOtpResponseItem"
            }
        },
        {
            "path": "SendTokenSingle",
            "verb": "POST",
            "summary": "ارسال قالب تأییدشده با پارامترهای P1 تا P10.",
            "description": "برای ارسال قالب به یک گیرنده با مقدارهای جداگانه پارامترها. نام فیلدها در JSON، `p1` تا `p10` و در query، `P1` تا `P10` است.\n\nمجوز لازم برای کلید: `Send`. دسترسی OTP حساب نیز باید فعال باشد.",
            "request": {
                "$ref": "#/components/schemas/OtpSingleRequest"
            },
            "response": {
                "$ref": "#/components/schemas/ApiResponseOfListOfOtpResponseItem"
            }
        },
        {
            "path": "SendTokenSingleConcatParam",
            "verb": "GET",
            "summary": "ارسال قالب با پارامترهای جداشده با ; در نشانی؛ POST پیشنهاد می‌شود.",
            "description": "برای ارسال قالب به یک گیرنده با پارامترهای مرتب‌شده در یک رشته و جداکننده `;`. نام این رشته در JSON، `p` و در query، `P` است.\n\nمجوز لازم برای کلید: `Send`. دسترسی OTP حساب نیز باید فعال باشد.\n\nدر این متد، `ApiKey` در پارامترهای نشانی است. در صورت امکان از نسخهٔ POST استفاده کنید.",
            "request": {
                "type": "object",
                "properties": {
                    "ApiKey": {
                        "type": "string"
                    },
                    "TemplateKey": {
                        "type": "string"
                    },
                    "Destination": {
                        "type": "integer",
                        "format": "int64"
                    },
                    "P": {
                        "type": "string"
                    }
                },
                "required": [
                    "ApiKey",
                    "TemplateKey"
                ]
            },
            "response": {
                "$ref": "#/components/schemas/ApiResponseOfListOfOtpResponseItem"
            }
        },
        {
            "path": "SendTokenSingleConcatParam",
            "verb": "POST",
            "summary": "ارسال قالب با پارامترهای جداشده با ;.",
            "description": "برای ارسال قالب به یک گیرنده با پارامترهای مرتب‌شده در یک رشته و جداکننده `;`. نام این رشته در JSON، `p` و در query، `P` است.\n\nمجوز لازم برای کلید: `Send`. دسترسی OTP حساب نیز باید فعال باشد.",
            "request": {
                "$ref": "#/components/schemas/OtpSingleConcatRequest"
            },
            "response": {
                "$ref": "#/components/schemas/ApiResponseOfListOfOtpResponseItem"
            }
        },
        {
            "path": "GetToken",
            "verb": "POST",
            "summary": "فهرست قالب‌های حساب و وضعیت تأیید آن‌ها.",
            "description": "برای گرفتن فهرست قالب‌های حساب و وضعیت تأییدشان. ورودی JSON شامل `apiKey` است و هر درایه نتیجه، `key`، `textTemplate` و `status` دارد. این متد قالب‌ها را فهرست می‌کند و توکن ورود نمی‌سازد.\n\nمجوز لازم برای کلید: `Send`. دسترسی OTP حساب نیز باید فعال باشد.",
            "request": {
                "$ref": "#/components/schemas/TokenListRequest"
            },
            "response": {
                "$ref": "#/components/schemas/ApiResponseOfListOfTokenListItem"
            }
        },
        {
            "path": "StatusById",
            "verb": "POST",
            "summary": "دریافت وضعیت تحویل با شناسه پیام.",
            "description": "برای دریافت وضعیت تحویل پیام‌های همین حساب با شناسه‌هایی که متدهای ارسال برگردانده‌اند. شناسه‌ها در آرایه رشته‌ای `ids` فرستاده می‌شوند. کد و شرح وضعیت و دلیل رد، در نتیجه هر پیام قرار می‌گیرد.",
            "request": {
                "$ref": "#/components/schemas/StatusByIdRequest"
            },
            "response": {
                "$ref": "#/components/schemas/ApiResponseOfListOfStatusResponseItem"
            }
        },
        {
            "path": "StatusByUserTraceId",
            "verb": "POST",
            "summary": "دریافت وضعیت تحویل با شناسه پیگیری شما.",
            "description": "برای دریافت وضعیت تحویل با شناسه‌های پیگیری تعیین‌شده در زمان ارسال. شناسه‌ها در آرایه رشته‌ای `userTraceIds` فرستاده می‌شوند.",
            "request": {
                "$ref": "#/components/schemas/StatusByUserTraceIdRequest"
            },
            "response": {
                "$ref": "#/components/schemas/ApiResponseOfListOfStatusResponseItem"
            }
        },
        {
            "path": "GetAccountInfo",
            "verb": "POST",
            "summary": "دریافت اعتبار قابل استفاده و خطوط مجاز این کلید.",
            "description": "برای دریافت اعتبار قابل استفاده و خطوط فرستنده مجاز کلید. مبلغ `credit` به ریال و خطوط در آرایه `availableSenders` برمی‌گردند.",
            "request": {
                "$ref": "#/components/schemas/AccountInfoRequest"
            },
            "response": {
                "$ref": "#/components/schemas/ApiResponseOfAccountDetail"
            }
        },
        {
            "path": "GetInbox",
            "verb": "POST",
            "summary": "دریافت پیام‌های ورودی خوانده‌نشده؛ پیام‌های برگشتی خوانده‌شده محسوب می‌شوند.",
            "description": "برای دریافت پیام‌های ورودی خوانده‌نشده. پیام‌های بازگشتی خوانده‌شده محسوب می‌شوند. هر درایه شامل شناسه، متن، فرستنده، خط دریافت‌کننده و زمان دریافت است.",
            "request": {
                "$ref": "#/components/schemas/GetInboxRequest"
            },
            "response": {
                "$ref": "#/components/schemas/ApiResponseOfListOfInboxResponseItem"
            }
        },
        {
            "path": "phonebook/groups",
            "verb": "POST",
            "summary": "فهرست گروه‌های دفترچه تلفن حساب.",
            "description": "برای گرفتن فهرست گروه‌های دفترچه تلفن حساب، همراه شناسه و نام گروه و اطلاعات تعریف‌شده برای هر گروه.\n\nمجوز لازم برای کلید: `Phonebook`.",
            "request": {
                "$ref": "#/components/schemas/PhonebookGroupsRequest"
            },
            "response": {
                "$ref": "#/components/schemas/ApiResponseOfListOfPhonebookGroupItem"
            }
        },
        {
            "path": "phonebook/group",
            "verb": "POST",
            "summary": "ساخت گروه دفترچه تلفن.",
            "description": "برای ساخت یک گروه دفترچه تلفن با نام، یادداشت و کلید آیکن. نتیجه شامل `groupId` است که در متدهای مخاطبان همان گروه استفاده می‌شود.\n\nمجوز لازم برای کلید: `Phonebook`.",
            "request": {
                "$ref": "#/components/schemas/CreatePhonebookGroupRequest"
            },
            "response": {
                "$ref": "#/components/schemas/ApiResponseOfCreatePhonebookGroupResult"
            }
        },
        {
            "path": "phonebook/group-with-contacts",
            "verb": "POST",
            "summary": "ساخت گروه دفترچه تلفن همراه با مخاطبان.",
            "description": "برای ساخت گروه و افزودن مخاطبان در یک درخواست. شماره نامعتبر باعث رد کل درخواست می‌شود. نتیجه شامل شناسه گروه، تعداد ردیف‌ها، تعداد درج‌شده و خطاهاست؛ شماره‌های تکراری فقط یک بار ذخیره می‌شوند.\n\nمجوز لازم برای کلید: `Phonebook`.",
            "request": {
                "$ref": "#/components/schemas/CreatePhonebookGroupWithContactsRequest"
            },
            "response": {
                "$ref": "#/components/schemas/ApiResponseOfCreatePhonebookGroupWithContactsResult"
            }
        },
        {
            "path": "phonebook/contacts",
            "verb": "POST",
            "summary": "افزودن یا ویرایش مخاطبان گروه.",
            "description": "برای افزودن یا ویرایش مخاطبان یک گروه. اطلاعات شماره‌های موجود با مقدارهای جدید جایگزین می‌شود. خطاهای هر ردیف در `errors` برمی‌گردند؛ آرایه خالی یعنی همه ردیف‌ها پذیرفته شده‌اند.\n\nمجوز لازم برای کلید: `Phonebook`.",
            "request": {
                "$ref": "#/components/schemas/UpsertPhonebookContactsRequest"
            },
            "response": {
                "$ref": "#/components/schemas/ApiResponseOfUpsertPhonebookContactsResult"
            }
        },
        {
            "path": "phonebook/contacts/remove",
            "verb": "POST",
            "summary": "حذف مخاطبان گروه.",
            "description": "برای حذف مخاطبان یک گروه بر اساس شماره موبایل. شناسه گروه در `groupId` و شماره‌ها در آرایه `mobiles` قرار می‌گیرند. نتیجه تعداد حذف‌شده را در `removed` برمی‌گرداند.\n\nمجوز لازم برای کلید: `Phonebook`.",
            "request": {
                "$ref": "#/components/schemas/RemovePhonebookContactsRequest"
            },
            "response": {
                "$ref": "#/components/schemas/ApiResponseOfRemovePhonebookContactsResult"
            }
        },
        {
            "path": "campaign/draft",
            "verb": "POST",
            "summary": "ساخت پیش‌نویس و نمایش هزینه؛ تا نهایی‌سازی چیزی ارسال نمی‌شود.",
            "description": "برای ساخت پیش‌نویس و دیدن تعداد گیرندگان و برآورد هزینه پیش از نهایی‌سازی. در این مرحله چیزی ارسال نمی‌شود. پاسخ، شناسه کمپین، هزینه لازم، اعتبار فعلی و موارد قابل بررسی را برمی‌گرداند.\n\nمجوز لازم برای کلید: `SendCampaign`.",
            "request": {
                "$ref": "#/components/schemas/ApiCampaignSubmitRequest"
            },
            "response": {
                "$ref": "#/components/schemas/ApiResponseOfApiCampaignDraftResponse"
            }
        },
        {
            "path": "campaign/draft/finalize",
            "verb": "POST",
            "summary": "نهایی‌سازی پیش‌نویس؛ در صورت خطا پیش‌نویس برای تلاش دوباره باقی می‌ماند.",
            "description": "برای نهایی‌سازی پیش‌نویس موجود با `campaignId`. در صورت خطا پیش‌نویس برای تلاش دوباره باقی می‌ماند.\n\nمجوز لازم برای کلید: `SendCampaign`.",
            "request": {
                "$ref": "#/components/schemas/ApiCampaignIdRequest"
            },
            "response": {
                "$ref": "#/components/schemas/ApiResponseOfApiCampaignSubmitResponse"
            }
        },
        {
            "path": "campaign/submit",
            "verb": "POST",
            "summary": "ساخت و نهایی‌سازی کمپین در یک درخواست.",
            "description": "برای ساخت و نهایی‌سازی کمپین در یک درخواست. برخلاف نهایی‌سازی پیش‌نویس موجود، خطای این عملیات پیش‌نویس ساخته‌شده را حذف می‌کند.\n\nمجوز لازم برای کلید: `SendCampaign`.",
            "request": {
                "$ref": "#/components/schemas/ApiCampaignSubmitRequest"
            },
            "response": {
                "$ref": "#/components/schemas/ApiResponseOfApiCampaignSubmitResponse"
            }
        },
        {
            "path": "campaign/get",
            "verb": "POST",
            "summary": "دریافت پیشرفت و هزینه خالص کمپین.",
            "description": "برای گرفتن اطلاعات، پیشرفت و هزینه خالص یک کمپین با `campaignId`. نتیجه، تعداد کل و پردازش‌شده، درصد پیشرفت و شمار گیرندگان به تفکیک وضعیت را نیز برمی‌گرداند.\n\nمجوز لازم برای کلید: `SendCampaign`.",
            "request": {
                "$ref": "#/components/schemas/ApiCampaignIdRequest"
            },
            "response": {
                "$ref": "#/components/schemas/ApiResponseOfApiCampaignInfoResponse"
            }
        },
        {
            "path": "campaign/search",
            "verb": "POST",
            "summary": "جست‌وجوی کمپین‌های ثبت‌شده با API.",
            "description": "برای جست‌وجوی کمپین‌های ثبت‌شده با API، از جدید به قدیم. فیلتر عنوان، یادداشت، وضعیت و بازه زمان ایجاد در درخواست قرار می‌گیرند؛ دو سر بازه زمانی نیز شامل جست‌وجو هستند.\n\nمجوز لازم برای کلید: `SendCampaign`.",
            "request": {
                "$ref": "#/components/schemas/ApiCampaignSearchRequest"
            },
            "response": {
                "$ref": "#/components/schemas/ApiResponseOfApiPagedResponseOfApiCampaignInfoResponse"
            }
        },
        {
            "path": "campaign/recipients",
            "verb": "POST",
            "summary": "دریافت صفحه‌بندی‌شده گیرندگان و وضعیت تحویل؛ پس از آماده شدن فهرست گیرندگان.",
            "description": "برای دریافت یک صفحه از گیرندگان کمپین و وضعیت آن‌ها. دریافت فهرست پس از `recipientsSeeded: true` ممکن است. وضعیت `null` یعنی ارسال به آن گیرنده هنوز انجام نشده است؛ هزینه هر گیرنده در `reducedCredit` می‌آید.\n\nمجوز لازم برای کلید: `SendCampaign`.",
            "request": {
                "$ref": "#/components/schemas/ApiCampaignRecipientsRequest"
            },
            "response": {
                "$ref": "#/components/schemas/ApiResponseOfApiPagedResponseOfApiCampaignRecipientItem"
            }
        }
    ]
};
