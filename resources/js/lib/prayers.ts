import type {
    IqamaDelays,
    NextPrayer,
    PrayerAdjustments,
    PrayerDay,
    PrayerName,
} from '@/types/prayer';

export const prayerNames: Record<PrayerName, string> = {
    Fajr: 'الفجر',
    Dhuhr: 'الظهر',
    Asr: 'العصر',
    Maghrib: 'المغرب',
    Isha: 'العشاء',
};

export const prayerIcons: Record<PrayerName, string> = {
    Fajr: 'bi-moon-stars',
    Dhuhr: 'bi-sun',
    Asr: 'bi-cloud-sun',
    Maghrib: 'bi-sunset',
    Isha: 'bi-moon',
};

export const mainPrayers = Object.keys(prayerNames) as PrayerName[];

export function toIsoDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

export function aladhanDateToIso(date: string): string {
    const [day, month, year] = date.split('-');

    return `${year}-${month}-${day}`;
}

export function dateWithTime(date: string, time: string): Date {
    const normalizedTime = time.replace(/\s*\(.+\)$/, '');

    return new Date(`${date}T${normalizedTime}:00`);
}

export function zonedDateWithTime(
    date: string,
    time: string,
    timeZone: string,
): Date {
    const normalizedTime = time.replace(/\s*\(.+\)$/, '');
    const [year, month, day] = date.split('-').map(Number);
    const [hour, minute] = normalizedTime.split(':').map(Number);
    const utcGuess = Date.UTC(year, month - 1, day, hour, minute);
    let offset = timeZoneOffset(new Date(utcGuess), timeZone);
    let instant = new Date(utcGuess - offset);
    const correctedOffset = timeZoneOffset(instant, timeZone);

    if (correctedOffset !== offset) {
        offset = correctedOffset;
        instant = new Date(utcGuess - offset);
    }

    return instant;
}

export function adjustedPrayerTime(
    time: string,
    prayer: PrayerName,
    adjustments: PrayerAdjustments,
): string {
    return shiftTime(time, adjustments[prayer]);
}

export function addMinutes(time: string, minutes: number): string {
    return formatPrayerTime(shiftTime(time, minutes));
}

export function shiftTime(time: string, minutes: number): string {
    const value = dateWithTime('2000-01-01', time);
    value.setMinutes(value.getMinutes() + minutes);

    return `${String(value.getHours()).padStart(2, '0')}:${String(value.getMinutes()).padStart(2, '0')}`;
}

export function formatPrayerTime(time: string): string {
    return dateWithTime('2000-01-01', time).toLocaleTimeString('ar-EG', {
        hour: 'numeric',
        minute: '2-digit',
    });
}

export function formatCountdown(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    return [hours, minutes, remainingSeconds]
        .map((part) => String(part).padStart(2, '0'))
        .join(':');
}

export function resolveNextPrayer(
    today: PrayerDay,
    tomorrow: PrayerDay | null,
    delays: IqamaDelays,
    adjustments: PrayerAdjustments,
    now: Date,
): NextPrayer | null {
    for (const name of mainPrayers) {
        const event = prayerEventTimes(today, name, delays, adjustments);

        if (event.adhanAt.getTime() > now.getTime()) {
            return buildNextPrayer(
                name,
                event.adhanAt,
                event.adjustedTime,
                delays,
                now,
                false,
                'adhan',
            );
        }

        if (event.iqamaAt.getTime() > now.getTime()) {
            return buildNextPrayer(
                name,
                event.iqamaAt,
                event.adjustedTime,
                delays,
                now,
                false,
                'iqama',
            );
        }
    }

    if (!tomorrow) {
        return null;
    }

    const tomorrowDate = aladhanDateToIso(tomorrow.date.gregorian.date);
    const adjustedTime = adjustedPrayerTime(
        tomorrow.timings.Fajr,
        'Fajr',
        adjustments,
    );
    const at = zonedDateWithTime(
        tomorrowDate,
        adjustedTime,
        tomorrow.meta.timezone,
    );

    return buildNextPrayer(
        'Fajr',
        at,
        adjustedTime,
        delays,
        now,
        true,
        'adhan',
    );
}

export function prayerEventTimes(
    day: PrayerDay,
    prayer: PrayerName,
    delays: IqamaDelays,
    adjustments: PrayerAdjustments,
): {
    date: string;
    adjustedTime: string;
    adhanAt: Date;
    iqamaAt: Date;
} {
    const date = aladhanDateToIso(day.date.gregorian.date);
    const adjustedTime = adjustedPrayerTime(
        day.timings[prayer],
        prayer,
        adjustments,
    );
    const adhanAt = zonedDateWithTime(date, adjustedTime, day.meta.timezone);
    const iqamaAt = new Date(adhanAt.getTime() + delays[prayer] * 60 * 1000);

    return { date, adjustedTime, adhanAt, iqamaAt };
}

function timeZoneOffset(date: Date, timeZone: string): number {
    const parts = new Intl.DateTimeFormat('en-US', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23',
    }).formatToParts(date);
    const values = Object.fromEntries(
        parts
            .filter((part) => part.type !== 'literal')
            .map((part) => [part.type, Number(part.value)]),
    );
    const representedAsUtc = Date.UTC(
        values.year,
        values.month - 1,
        values.day,
        values.hour,
        values.minute,
        values.second,
    );

    return representedAsUtc - date.getTime();
}

function buildNextPrayer(
    name: PrayerName,
    at: Date,
    time: string,
    delays: IqamaDelays,
    now: Date,
    isTomorrow: boolean,
    countdownTarget: NextPrayer['countdownTarget'],
): NextPrayer {
    return {
        name,
        at,
        time: formatPrayerTime(time),
        iqamaTime: addMinutes(time, delays[name]),
        remainingSeconds: Math.max(
            0,
            Math.floor((at.getTime() - now.getTime()) / 1000),
        ),
        isTomorrow,
        countdownTarget,
    };
}
