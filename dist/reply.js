import { chosenServer, serverLabel } from './client.js';
export function reply(payload, error = false) {
    const data = {
        ...(chosenServer() === 'sandbox' ? { warning: 'این محیط آزمایشی است؛ داده‌ها وضعیت حساب واقعی نیستند و ارسال واقعی انجام نمی‌شود.' } : {}),
        server: serverLabel[chosenServer()], ...payload,
    };
    return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        ...(error ? { isError: true } : { structuredContent: data }) };
}
