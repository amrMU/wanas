import RadioScheduleController from '@/actions/App/Http/Controllers/Api/RadioScheduleController';
import RadioReminderController from '@/actions/App/Http/Controllers/Api/RadioReminderController';
import type { RadioFollow, RadioGuide } from '@/lib/radioGuide';

export async function getRadioGuide(
    station: string,
    date: string,
    signal?: AbortSignal,
): Promise<RadioGuide> {
    const response = await fetch(
        RadioScheduleController.url({ query: { station, date } }),
        { headers: { Accept: 'application/json' }, signal },
    );
    if (!response.ok) throw new Error('تعذر تحديث جدول الإذاعة.');
    return ((await response.json()) as { data: RadioGuide }).data;
}

export async function loadDesktopRadioFollows(): Promise<RadioFollow[]> {
    const response = await fetch(RadioReminderController.index.url(), {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error('تعذر قراءة تذكيرات البرامج المحفوظة.');
    return ((await response.json()) as { data: RadioFollow[] }).data;
}

export async function saveDesktopRadioFollows(
    follows: RadioFollow[],
): Promise<void> {
    const response = await fetch(RadioReminderController.update.url(), {
        method: 'PUT',
        credentials: 'same-origin',
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN':
                document
                    .querySelector('meta[name="csrf-token"]')
                    ?.getAttribute('content') ?? '',
        },
        body: JSON.stringify({ follows, revision: Date.now() }),
        signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error('تعذر حفظ تذكيرات البرامج على الجهاز.');
}
