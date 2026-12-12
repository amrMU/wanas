import CsrfCookieController from '@/actions/Laravel/Sanctum/Http/Controllers/CsrfCookieController';
import ReadingAccountController from '@/actions/App/Http/Controllers/Api/ReadingAccountController';
import ReadingVerificationController from '@/actions/App/Http/Controllers/Api/ReadingVerificationController';
import ReadingSyncController from '@/actions/App/Http/Controllers/Api/ReadingSyncController';
import type {
    ReadingOperation,
    ReadingSnapshot,
    ReadingUser,
} from '@/types/reading';

export class ReadingApiError extends Error {
    constructor(
        message: string,
        public status: number,
    ) {
        super(message);
    }
}
export class ReadingApi {
    constructor(private origin: string | null) {}
    private async request<T>(
        path: string,
        token?: string | null,
        body?: unknown,
        method?: string,
    ): Promise<T> {
        if (this.origin === null)
            throw new ReadingApiError(
                'عنوان سيرفر المزامنة غير مضبوط لنسخة سطح المكتب. اضبط WANAS_SYNC_URL على عنوان الموقع المركزي.',
                503,
            );
        const base = this.origin
            ? new URL(this.origin)
            : new URL(window.location.origin);
        if (
            base.protocol !== 'https:' &&
            !['localhost', '127.0.0.1'].includes(base.hostname)
        )
            throw new ReadingApiError(
                'سيرفر المزامنة يجب أن يستخدم HTTPS لحماية الحساب.',
                503,
            );
        const response = await fetch(new URL(path, base), {
            method: method ?? (body === undefined ? 'GET' : 'POST'),
            credentials: this.origin === '' ? 'same-origin' : 'omit',
            cache: 'no-store',
            headers: {
                Accept: 'application/json',
                ...(this.origin === ''
                    ? {
                          'X-XSRF-TOKEN': decodeURIComponent(
                              document.cookie
                                  .split('; ')
                                  .find((item) =>
                                      item.startsWith('XSRF-TOKEN='),
                                  )
                                  ?.slice(11) ?? '',
                          ),
                          'X-Requested-With': 'XMLHttpRequest',
                      }
                    : {}),
                ...(body === undefined
                    ? {}
                    : { 'Content-Type': 'application/json' }),
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: body === undefined ? undefined : JSON.stringify(body),
            signal: AbortSignal.timeout(15000),
        });
        const result = await response.json().catch(() => null);
        if (!response.ok) {
            const errors = result?.errors as
                | Record<string, string[]>
                | undefined;
            throw new ReadingApiError(
                errors
                    ? Object.values(errors).flat().join(' ')
                    : (result?.message ?? 'تعذرت المزامنة. حاول مجددًا.'),
                response.status,
            );
        }
        return result as T;
    }
    async account(register: boolean, data: Record<string, string>) {
        if (this.origin === '') {
            const response = await fetch(CsrfCookieController.show.url(), {
                credentials: 'same-origin',
                headers: { Accept: 'application/json' },
            });
            if (!response.ok)
                throw new ReadingApiError(
                    'تعذر تهيئة جلسة الحساب الآمنة.',
                    response.status,
                );
        }
        return this.request<{
            token: string | null;
            user: ReadingUser;
            message?: string | null;
        }>(
            register
                ? ReadingAccountController.register.url()
                : ReadingAccountController.login.url(),
            undefined,
            data,
        );
    }
    state(token: string | null) {
        return this.request<ReadingSnapshot>(
            ReadingSyncController.show.url(),
            token,
        );
    }
    apply(token: string | null, operation: ReadingOperation) {
        return this.request<ReadingSnapshot>(
            ReadingSyncController.store.url(),
            token,
            operation,
        );
    }
    resendVerification(token: string | null) {
        return this.request<{ sent: boolean; message: string }>(
            ReadingVerificationController.resend.url(),
            token,
            {},
        );
    }
    logout(token: string | null) {
        return this.request(ReadingAccountController.logout.url(), token, {});
    }
}
