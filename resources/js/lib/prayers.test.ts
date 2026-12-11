import { describe, expect, it } from 'vitest';
import { resolveNextPrayer, zonedDateWithTime } from './prayers';
import type { PrayerDay } from '@/types/prayer';

const today = prayerDay('10-12-2026', {
    Fajr: '05:00',
    Dhuhr: '11:50',
    Asr: '14:40',
    Maghrib: '16:58',
    Isha: '18:20',
});
const tomorrow = prayerDay('11-12-2026', {
    Fajr: '05:01',
    Dhuhr: '11:50',
    Asr: '14:40',
    Maghrib: '16:58',
    Isha: '18:21',
});
const delays = { Fajr: 20, Dhuhr: 15, Asr: 15, Maghrib: 10, Isha: 15 };
const adjustments = { Fajr: 0, Dhuhr: 0, Asr: 0, Maghrib: 0, Isha: 0 };

describe('prayer time instants', () => {
    it('interprets provider time in the location timezone', () => {
        expect(
            zonedDateWithTime(
                '2026-12-10',
                '05:00',
                'Africa/Cairo',
            ).toISOString(),
        ).toBe('2026-12-10T03:00:00.000Z');
    });

    it('applies corrections to both the next prayer instant and label', () => {
        const next = resolveNextPrayer(
            today,
            tomorrow,
            delays,
            { ...adjustments, Fajr: 3 },
            new Date('2026-12-10T03:00:00.000Z'),
        );

        expect(next?.name).toBe('Fajr');
        expect(next?.at.toISOString()).toBe('2026-12-10T03:03:00.000Z');
        expect(next?.time).toContain('٥:٠٣');
    });

    it('rolls over to tomorrow Fajr after Isha', () => {
        const next = resolveNextPrayer(
            today,
            tomorrow,
            delays,
            adjustments,
            new Date('2026-12-10T20:00:00.000Z'),
        );

        expect(next?.name).toBe('Fajr');
        expect(next?.isTomorrow).toBe(true);
        expect(next?.at.toISOString()).toBe('2026-12-11T03:01:00.000Z');
        expect(next?.countdownTarget).toBe('adhan');
    });

    it('counts down to iqama after the adhan has started', () => {
        const next = resolveNextPrayer(
            today,
            tomorrow,
            delays,
            adjustments,
            new Date('2026-12-10T09:52:00.000Z'),
        );

        expect(next?.name).toBe('Dhuhr');
        expect(next?.countdownTarget).toBe('iqama');
        expect(next?.at.toISOString()).toBe('2026-12-10T10:05:00.000Z');
        expect(next?.remainingSeconds).toBe(780);
    });
});

function prayerDay(
    date: string,
    prayers: Pick<
        PrayerDay['timings'],
        'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha'
    >,
): PrayerDay {
    return {
        timings: {
            Imsak: '04:50',
            Sunrise: '06:40',
            Sunset: prayers.Maghrib,
            Midnight: '23:30',
            Firstthird: '21:10',
            Lastthird: '02:15',
            ...prayers,
        },
        date: {
            readable: date,
            timestamp: '0',
            gregorian: {
                date,
                day: date.slice(0, 2),
                weekday: { en: 'Thursday' },
                month: { number: 12, en: 'December' },
                year: '2026',
            },
            hijri: {
                date: '29-06-1448',
                day: '29',
                weekday: { ar: 'الخميس', en: 'Al Khamees' },
                month: { number: 6, en: 'Jumada al-Thani', ar: 'جُمادى الآخرة' },
                year: '1448',
                holidays: [],
            },
        },
        meta: {
            latitude: 31.0187,
            longitude: 31.4411,
            timezone: 'Africa/Cairo',
            method: { id: 5, name: 'Egyptian General Authority of Survey' },
        },
    };
}
