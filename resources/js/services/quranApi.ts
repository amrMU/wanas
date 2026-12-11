import QuranController from '@/actions/App/Http/Controllers/Api/QuranController';
import type { QuranLibrary } from '@/types/quran';

export async function getQuran(signal: AbortSignal): Promise<QuranLibrary> {
    const response = await fetch(QuranController.url(), {
        headers: { Accept: 'application/json' },
        signal,
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.message ?? 'تعذر تحميل المصحف.');
    return payload.data as QuranLibrary;
}
