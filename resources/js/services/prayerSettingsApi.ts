import DesktopPrayerSettingsController from '@/actions/App/Http/Controllers/Api/DesktopPrayerSettingsController';
import type { PrayerSettings } from '@/types/prayer';

export async function saveDesktopPrayerSettings(
    settings: PrayerSettings,
    revision: number,
): Promise<void> {
    const response = await fetch(DesktopPrayerSettingsController.update.url(), {
        method: 'PUT',
        credentials: 'same-origin',
        keepalive: true,
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN':
                document
                    .querySelector('meta[name="csrf-token"]')
                    ?.getAttribute('content') ?? '',
        },
        body: JSON.stringify({ settings, revision }),
        signal: AbortSignal.timeout(10000),
    });
    if (!response.ok)
        throw new Error(
            'تعذر حفظ إعدادات الموقع على الجهاز. أعد المحاولة من زر حفظ الإعدادات.',
        );
}
