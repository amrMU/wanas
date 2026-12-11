export type PrayerName = 'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';

export type TimingName =
    | PrayerName
    | 'Imsak'
    | 'Sunrise'
    | 'Sunset'
    | 'Midnight'
    | 'Firstthird'
    | 'Lastthird';

export interface PrayerDay {
    timings: Record<TimingName, string>;
    date: {
        readable: string;
        timestamp: string;
        gregorian: {
            date: string;
            day: string;
            weekday: { en: string };
            month: { number: number; en: string };
            year: string;
        };
        hijri: {
            date: string;
            day: string;
            weekday: { ar: string; en?: string };
            month: { number: number; ar: string; en?: string };
            year: string;
            holidays: string[];
            adjustedHolidays?: string[];
        };
    };
    meta: {
        latitude: number;
        longitude: number;
        timezone: string;
        method: { id: number; name: string };
    };
}

export interface SavedLocation {
    latitude: number;
    longitude: number;
    accuracyMeters: number | null;
    capturedAt: string;
    displayName: string | null;
    country: string | null;
    countryCode: string | null;
    city: string | null;
    district: string | null;
    road: string | null;
}

export interface IqamaDelays {
    Fajr: number;
    Dhuhr: number;
    Asr: number;
    Maghrib: number;
    Isha: number;
}

export type PrayerAdjustments = Record<PrayerName, number>;

export interface PrayerSettings {
    location: SavedLocation | null;
    method: number;
    iqamaDelays: IqamaDelays;
    prayerAdjustments: PrayerAdjustments;
    adhanEnabled: boolean;
    duaAfterAdhanEnabled: boolean;
    iqamaEnabled: boolean;
    adhanVolume: number;
    notificationsEnabled: boolean;
    onboardingCompleted: boolean;
}

export interface ResolvedLocation {
    display_name: string | null;
    country: string | null;
    country_code: string | null;
    city: string | null;
    district: string | null;
    road: string | null;
}

export interface LocationSearchResult {
    latitude: number;
    longitude: number;
    name: string | null;
    display_name: string | null;
    country: string | null;
    city: string | null;
    district: string | null;
    type: string | null;
    source: 'openstreetmap' | 'geonames';
}

export interface NextPrayer {
    name: PrayerName;
    at: Date;
    time: string;
    iqamaTime: string;
    remainingSeconds: number;
    isTomorrow: boolean;
    countdownTarget: 'adhan' | 'iqama';
}

export type PrayerAudioStage = 'adhan' | 'dua';
