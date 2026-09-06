// مقادیر جای‌گاه‌های قالب.
//
// سرویس این مقادیر را در دو شکل می‌گیرد: در متد تک‌گیرنده به‌صورت p1 تا p10،
// و در متد چندگیرنده به‌صورت آرایه Parameters. ورودی ابزارها در هر دو حالت
// آرایه است، چون مدلی که باید ده فیلد جدا را پر کند ممکن است p1 را جا بیندازد
// و p2 را بفرستد، و آن‌وقت قالب با جای‌گاه خالی می‌رود.

export const maxPlaceholders = 10;

export function asNumberedFields(
  values: readonly string[],
): Record<string, string> {
  const fields: Record<string, string> = {};
  values.forEach((value, index) => {
    fields[`p${index + 1}`] = value;
  });
  return fields;
}
