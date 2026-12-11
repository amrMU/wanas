import type { PrayerSettings, SavedLocation } from '@/types/prayer';

export const PRAYER_SETTINGS_KEY = 'wanas.prayer-settings.v2';
export const defaultPrayerSettings: PrayerSettings = {
    location: null,
    method: 5,
    iqamaDelays: { Fajr: 20, Dhuhr: 15, Asr: 15, Maghrib: 10, Isha: 15 },
    prayerAdjustments: { Fajr: 0, Dhuhr: 0, Asr: 0, Maghrib: 0, Isha: 0 },
    adhanEnabled: true,
    duaAfterAdhanEnabled: true,
    iqamaEnabled: true,
    adhanVolume: 0.8,
    notificationsEnabled: false,
    onboardingCompleted: false,
};

export function parseCoordinates(
    latitude: string,
    longitude: string,
): { latitude: number; longitude: number } | null {
    if (!latitude.trim() || !longitude.trim()) return null;
    const lat = Number(latitude);
    const lon = Number(longitude);
    return Number.isFinite(lat) &&
        Number.isFinite(lon) &&
        Math.abs(lat) <= 90 &&
        Math.abs(lon) <= 180
        ? { latitude: lat, longitude: lon }
        : null;
}

export function normalizePrayerSettings(value: unknown): PrayerSettings {
    if (!value || typeof value !== 'object')
        return { ...defaultPrayerSettings };
    const parsed = value as Partial<PrayerSettings>;
    const result: PrayerSettings = {
        ...defaultPrayerSettings,
        iqamaDelays: { ...defaultPrayerSettings.iqamaDelays },
        prayerAdjustments: { ...defaultPrayerSettings.prayerAdjustments },
    };
    for (const key of [
        'adhanEnabled',
        'duaAfterAdhanEnabled',
        'iqamaEnabled',
        'notificationsEnabled',
        'onboardingCompleted',
    ] as const) {
        if (typeof parsed[key] === 'boolean') result[key] = parsed[key];
    }
    if (
        Number.isInteger(parsed.method) &&
        parsed.method! >= 0 &&
        parsed.method! <= 23
    )
        result.method = parsed.method!;
    if (
        typeof parsed.adhanVolume === 'number' &&
        Number.isFinite(parsed.adhanVolume)
    )
        result.adhanVolume = Math.min(1, Math.max(0, parsed.adhanVolume));
    for (const name of ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const) {
        const delay = parsed.iqamaDelays?.[name];
        const adjustment = parsed.prayerAdjustments?.[name];
        if (
            typeof delay === 'number' &&
            Number.isInteger(delay) &&
            delay >= 0 &&
            delay <= 120
        )
            result.iqamaDelays[name] = delay;
        if (
            typeof adjustment === 'number' &&
            Number.isInteger(adjustment) &&
            Math.abs(adjustment) <= 30
        )
            result.prayerAdjustments[name] = adjustment;
    }
    if (parsed.location && typeof parsed.location === 'object') {
        const source = parsed.location;
        const coordinates =
            typeof source.latitude === 'number' &&
            typeof source.longitude === 'number'
                ? parseCoordinates(
                      String(source.latitude),
                      String(source.longitude),
                  )
                : null;
        if (coordinates) {
            const text = (key: keyof SavedLocation) =>
                typeof source[key] === 'string'
                    ? String(source[key]).slice(0, 1024)
                    : null;
            result.location = {
                ...coordinates,
                accuracyMeters:
                    typeof source.accuracyMeters === 'number' &&
                    Number.isFinite(source.accuracyMeters) &&
                    source.accuracyMeters >= 0
                        ? source.accuracyMeters
                        : null,
                capturedAt:
                    typeof source.capturedAt === 'string' &&
                    Number.isFinite(Date.parse(source.capturedAt))
                        ? source.capturedAt
                        : new Date().toISOString(),
                displayName: text('displayName'),
                country: text('country'),
                countryCode: text('countryCode'),
                city: text('city'),
                district: text('district'),
                road: text('road'),
            };
        }
    }
    if (parsed.onboardingCompleted === undefined)
        result.onboardingCompleted =
            !!result.location && result.notificationsEnabled;
    return result;
}

export function readBrowserPrayerSettings(): PrayerSettings {
    try {
        return normalizePrayerSettings(
            JSON.parse(
                localStorage.getItem(PRAYER_SETTINGS_KEY) ??
                    localStorage.getItem('wanas.prayer-settings.v1') ??
                    'null',
            ),
        );
    } catch {
        return normalizePrayerSettings(null);
    }
}
