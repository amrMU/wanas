import DesktopNotificationController from '@/actions/App/Http/Controllers/Api/DesktopNotificationController';
import type { PrayerEvent } from '@/lib/prayerEvents';

export async function sendDesktopNotification(
    event:
        | Pick<PrayerEvent, 'prayer' | 'kind' | 'id'>
        | { kind: 'test' | 'wird'; id: string },
): Promise<boolean> {
    await desktopRequest(
        DesktopNotificationController.store.url(),
        'POST',
        event,
    );
    return true;
}

export async function syncDesktopPrayerEvents(
    events: PrayerEvent[],
): Promise<void> {
    await desktopRequest(DesktopNotificationController.update.url(), 'PUT', {
        events,
        revision: Date.now(),
    });
}

async function desktopRequest(
    url: string,
    method: string,
    body: unknown,
): Promise<void> {
    const response = await fetch(url, {
        method,
        credentials: 'same-origin',
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN':
                document
                    .querySelector('meta[name="csrf-token"]')
                    ?.getAttribute('content') ?? '',
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) {
        const failure = await response.json().catch(() => null);
        throw new Error(
            failure?.message ??
                'تعذر إرسال التنبيه إلى نظام سطح المكتب. حاول مجددًا.',
        );
    }
}
