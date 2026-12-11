import LocationSuggestionController from '@/actions/App/Http/Controllers/Api/LocationSuggestionController';
import LocationSearchController from '@/actions/App/Http/Controllers/Api/LocationSearchController';
import PrayerCalendarController from '@/actions/App/Http/Controllers/Api/PrayerCalendarController';
import PrayerTimesController from '@/actions/App/Http/Controllers/Api/PrayerTimesController';
import ReverseGeocodeController from '@/actions/App/Http/Controllers/Api/ReverseGeocodeController';
import type {
    LocationSearchResult,
    PrayerDay,
    ResolvedLocation,
} from '@/types/prayer';

interface ApiResponse<T> {
    data: T;
    message?: string;
}

export async function getPrayerDay(
    latitude: number,
    longitude: number,
    date: string,
    method: number,
    signal?: AbortSignal,
): Promise<PrayerDay> {
    const url = PrayerTimesController.url({
        query: { latitude, longitude, date, method },
    });

    return request<PrayerDay>(url, signal);
}

export async function getPrayerCalendar(
    latitude: number,
    longitude: number,
    year: number,
    month: number,
    method: number,
    signal?: AbortSignal,
): Promise<PrayerDay[]> {
    const url = PrayerCalendarController.url({
        query: { latitude, longitude, year, month, method },
    });

    return request<PrayerDay[]>(url, signal);
}

export async function reverseGeocode(
    latitude: number,
    longitude: number,
    signal?: AbortSignal,
): Promise<ResolvedLocation> {
    const url = ReverseGeocodeController.url({
        query: { latitude, longitude },
    });

    return request<ResolvedLocation>(url, signal);
}

export async function searchLocations(
    query: string,
    signal?: AbortSignal,
): Promise<LocationSearchResult[]> {
    const url = LocationSearchController.url({ query: { query } });

    return request<LocationSearchResult[]>(url, signal);
}

async function request<T>(url: string, signal?: AbortSignal): Promise<T> {
    const response = await fetch(url, {
        headers: { Accept: 'application/json' },
        signal,
    });
    const payload = (await response.json()) as ApiResponse<T>;

    if (!response.ok) {
        throw new Error(payload.message ?? 'تعذر تحميل البيانات.');
    }

    return payload.data;
}

export async function suggestLocations(
    query: string,
    signal?: AbortSignal,
): Promise<LocationSearchResult[]> {
    return request<LocationSearchResult[]>(
        LocationSuggestionController.url({ query: { query } }),
        signal,
    );
}
