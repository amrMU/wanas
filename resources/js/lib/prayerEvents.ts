import { mainPrayers, prayerEventTimes } from './prayers';
import type { PrayerDay, PrayerName, PrayerSettings } from '@/types/prayer';

export interface PrayerEvent {
    id: string;
    prayer: PrayerName;
    kind: 'adhan' | 'iqama';
    at: string;
}

export function buildPrayerEvents(
    days: PrayerDay[],
    settings: PrayerSettings,
): PrayerEvent[] {
    return days.flatMap((day) =>
        mainPrayers.flatMap((prayer) => {
            const times = prayerEventTimes(
                day,
                prayer,
                settings.iqamaDelays,
                settings.prayerAdjustments,
            );
            return (['adhan', 'iqama'] as const).map((kind) => ({
                id: `${kind}.${times.date}.${prayer}`,
                prayer,
                kind,
                at: (kind === 'adhan'
                    ? times.adhanAt
                    : times.iqamaAt
                ).toISOString(),
            }));
        }),
    );
}

interface EventDelivery {
    playAdhan: () => void;
    showIqama: (prayer: PrayerName) => void;
    notify: (event: PrayerEvent) => Promise<boolean>;
    onNotificationError: (error: unknown) => void;
}

/** Each channel has its own receipt: denied notifications must never suppress audio. */
export class PrayerEventDelivery {
    private delivered = new Set<string>();
    private pending = new Set<string>();
    private retryAfter = new Map<string, number>();

    constructor(
        private readonly storage: Pick<Storage, 'getItem' | 'setItem'>,
        private readonly delivery: EventDelivery,
    ) {}

    tick(
        events: PrayerEvent[],
        settings: Pick<
            PrayerSettings,
            'adhanEnabled' | 'iqamaEnabled' | 'notificationsEnabled'
        >,
        now: number,
    ): void {
        for (const event of events) {
            const elapsed = now - Date.parse(event.at);
            if (!Number.isFinite(elapsed) || elapsed < 0 || elapsed > 90000)
                continue;
            const audioEnabled =
                event.kind === 'adhan'
                    ? settings.adhanEnabled
                    : settings.iqamaEnabled;
            if (audioEnabled && !this.hasReceipt(`${event.id}.audio`)) {
                this.remember(`${event.id}.audio`);
                if (event.kind === 'adhan') this.delivery.playAdhan();
                else this.delivery.showIqama(event.prayer);
            }
            if (
                !settings.notificationsEnabled ||
                (event.kind === 'iqama' && !settings.iqamaEnabled)
            )
                continue;
            const key = `${event.id}.notification`;
            if (
                this.hasReceipt(key) ||
                this.pending.has(key) ||
                (this.retryAfter.get(key) ?? 0) > now
            )
                continue;
            this.pending.add(key);
            this.retryAfter.set(key, now + 15000);
            void Promise.resolve()
                .then(() => this.delivery.notify(event))
                .then((accepted) => {
                    if (accepted) this.remember(key);
                })
                .catch(this.delivery.onNotificationError)
                .finally(() => this.pending.delete(key));
        }
    }

    private hasReceipt(key: string): boolean {
        if (this.delivered.has(key)) return true;
        try {
            return (
                this.storage.getItem(`wanas.prayer-delivery.v2.${key}`) === '1'
            );
        } catch {
            return false;
        }
    }

    private remember(key: string): void {
        this.delivered.add(key);
        try {
            this.storage.setItem(`wanas.prayer-delivery.v2.${key}`, '1');
        } catch {
            /* Private browsing can disable persistence; retain session receipts. */
        }
    }
}
