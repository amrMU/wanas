import { usePage } from '@inertiajs/react';
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from 'react';
import { reverseGeocode } from '@/services/prayerApi';
import { saveDesktopPrayerSettings } from '@/services/prayerSettingsApi';
import { isDesktopRuntime } from '@/lib/systemNotifications';
import {
    normalizePrayerSettings,
    parseCoordinates,
    PRAYER_SETTINGS_KEY,
    readBrowserPrayerSettings,
} from '@/lib/prayerSettings';
import { LatestSettingsWriter } from '@/lib/LatestSettingsWriter';
import type { PrayerSettings, SavedLocation } from '@/types/prayer';

interface PrayerSettingsContextValue {
    settings: PrayerSettings;
    locating: boolean;
    saving: boolean;
    settingsError: string | null;
    locationError: string | null;
    locate: () => Promise<boolean>;
    setCoordinates: (latitude: number, longitude: number) => Promise<boolean>;
    saveSettings: (settings: PrayerSettings) => void;
    flushSettings: () => Promise<boolean>;
    updateSettings: (update: Partial<PrayerSettings>) => void;
}
const PrayerSettingsContext = createContext<PrayerSettingsContextValue | null>(
    null,
);

export function PrayerSettingsProvider({ children }: { children: ReactNode }) {
    const page = usePage<{
        desktopPrayerSettings?: {
            settings: PrayerSettings;
            revision: number;
        } | null;
    }>();
    const [initial] = useState(() => page.props.desktopPrayerSettings ?? null);
    const [settings, setSettings] = useState<PrayerSettings>(() =>
        initial
            ? normalizePrayerSettings(initial.settings)
            : readBrowserPrayerSettings(),
    );
    const settingsRef = useRef(settings);
    const [locating, setLocating] = useState(false);
    const [saving, setSaving] = useState(false);
    const [settingsError, setSettingsError] = useState<string | null>(null);
    const [locationError, setLocationError] = useState<string | null>(null);
    const [writer] = useState(
        () =>
            new LatestSettingsWriter<PrayerSettings>(
                saveDesktopPrayerSettings,
                initial?.revision ?? 0,
                (busy, error) => {
                    setSaving(busy);
                    setSettingsError(error);
                },
            ),
    );

    const saveSettings = useCallback(
        (value: PrayerSettings) => {
            const normalized = normalizePrayerSettings(value);
            settingsRef.current = normalized;
            setSettings(normalized);
            try {
                localStorage.setItem(
                    PRAYER_SETTINGS_KEY,
                    JSON.stringify(normalized),
                );
                if (!isDesktopRuntime()) setSettingsError(null);
            } catch {
                if (!isDesktopRuntime())
                    setSettingsError(
                        'تعذر حفظ الإعدادات في المتصفح. ستظل متاحة في هذه الجلسة فقط.',
                    );
            }
            if (isDesktopRuntime()) writer.schedule(normalized);
        },
        [writer],
    );

    const updateSettings = useCallback(
        (update: Partial<PrayerSettings>) =>
            saveSettings({ ...settingsRef.current, ...update }),
        [saveSettings],
    );

    const flushSettings = useCallback(async (): Promise<boolean> => {
        if (!isDesktopRuntime()) {
            try {
                localStorage.setItem(
                    PRAYER_SETTINGS_KEY,
                    JSON.stringify(settingsRef.current),
                );
                setSettingsError(null);
                return true;
            } catch {
                setSettingsError('تعذر حفظ الإعدادات في المتصفح.');
                return false;
            }
        }
        try {
            await writer.flush();
            return true;
        } catch {
            return false;
        }
    }, [writer]);

    useEffect(() => {
        if (isDesktopRuntime() && !initial)
            writer.schedule(settingsRef.current);
        const retry = () => {
            if (isDesktopRuntime()) void writer.flush().catch(() => {});
        };
        window.addEventListener('online', retry);
        return () => {
            window.removeEventListener('online', retry);
            writer.dispose();
        };
    }, [writer, initial]);

    const saveLocation = useCallback(
        async (
            latitude: number,
            longitude: number,
            accuracyMeters: number | null,
            capturedAt: string,
        ): Promise<boolean> => {
            if (!parseCoordinates(String(latitude), String(longitude))) {
                setLocationError('اختر إحداثيات صحيحة للموقع.');
                return false;
            }
            const location: SavedLocation = {
                latitude,
                longitude,
                accuracyMeters,
                capturedAt,
                displayName: null,
                country: null,
                countryCode: null,
                city: null,
                district: null,
                road: null,
            };
            saveSettings({ ...settingsRef.current, location });
            const saved = await flushSettings();
            void reverseGeocode(latitude, longitude)
                .then((resolved) => {
                    if (settingsRef.current.location?.capturedAt !== capturedAt)
                        return;
                    saveSettings({
                        ...settingsRef.current,
                        location: {
                            ...location,
                            displayName: resolved.display_name,
                            country: resolved.country,
                            countryCode: resolved.country_code,
                            city: resolved.city,
                            district: resolved.district,
                            road: resolved.road,
                        },
                    });
                })
                .catch(() => {
                    if (settingsRef.current.location?.capturedAt === capturedAt)
                        setLocationError(
                            'الإحداثيات معتمدة، لكن تعذر جلب اسم المكان الآن. حساب الصلاة لا يحتاج إلى اسم المكان.',
                        );
                });
            return saved;
        },
        [saveSettings, flushSettings],
    );

    const locate = useCallback(async (): Promise<boolean> => {
        setLocating(true);
        setLocationError(null);
        try {
            const coordinates = await getBestPosition();
            return await saveLocation(
                coordinates.latitude,
                coordinates.longitude,
                coordinates.accuracyMeters,
                coordinates.capturedAt,
            );
        } catch (error) {
            setLocationError(locationErrorMessage(error));
            return false;
        } finally {
            setLocating(false);
        }
    }, [saveLocation]);

    const setCoordinates = useCallback(
        async (latitude: number, longitude: number): Promise<boolean> => {
            setLocating(true);
            setLocationError(null);
            try {
                return await saveLocation(
                    latitude,
                    longitude,
                    null,
                    new Date().toISOString(),
                );
            } finally {
                setLocating(false);
            }
        },
        [saveLocation],
    );

    const value = useMemo(
        () => ({
            settings,
            locating,
            saving,
            settingsError,
            locationError,
            locate,
            setCoordinates,
            saveSettings,
            flushSettings,
            updateSettings,
        }),
        [
            settings,
            locating,
            saving,
            settingsError,
            locationError,
            locate,
            setCoordinates,
            saveSettings,
            flushSettings,
            updateSettings,
        ],
    );
    return (
        <PrayerSettingsContext.Provider value={value}>
            {children}
        </PrayerSettingsContext.Provider>
    );
}

export function usePrayerSettings(): PrayerSettingsContextValue {
    const context = useContext(PrayerSettingsContext);
    if (!context)
        throw new Error(
            'usePrayerSettings must be used inside PrayerSettingsProvider',
        );
    return context;
}
function getBestPosition(): Promise<{
    latitude: number;
    longitude: number;
    accuracyMeters: number;
    capturedAt: string;
}> {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error('الموقع الجغرافي غير مدعوم على هذا الجهاز.'));

            return;
        }

        let bestPosition: GeolocationPosition | null = null;
        let settled = false;
        let watchId = 0;
        let timeoutId = 0;

        const finish = () => {
            if (settled) {
                return;
            }

            settled = true;
            window.clearTimeout(timeoutId);
            navigator.geolocation.clearWatch(watchId);

            if (!bestPosition) {
                reject(new Error('لم يصل الجهاز إلى قراءة موقع صالحة.'));

                return;
            }

            resolve({
                latitude: bestPosition.coords.latitude,
                longitude: bestPosition.coords.longitude,
                accuracyMeters: bestPosition.coords.accuracy,
                capturedAt: new Date(bestPosition.timestamp).toISOString(),
            });
        };

        watchId = navigator.geolocation.watchPosition(
            (position) => {
                if (
                    !bestPosition ||
                    position.coords.accuracy < bestPosition.coords.accuracy
                ) {
                    bestPosition = position;
                }

                if (position.coords.accuracy <= 25) {
                    finish();
                }
            },
            (error) => {
                if (!bestPosition && !settled) {
                    settled = true;
                    window.clearTimeout(timeoutId);
                    navigator.geolocation.clearWatch(watchId);
                    reject(error);
                }
            },
            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 0,
            },
        );
        timeoutId = window.setTimeout(finish, 12000);
    });
}

function locationErrorMessage(error: unknown): string {
    if (isGeolocationError(error)) {
        if (error.code === error.PERMISSION_DENIED) {
            return 'لم يتم السماح بالوصول للموقع. فعّل الإذن من إعدادات النظام.';
        }

        if (error.code === error.POSITION_UNAVAILABLE) {
            return 'تعذر الحصول على موقع الجهاز. راجع خدمات الموقع في إعدادات النظام أو اختر مكانك من البحث والخريطة.';
        }

        if (error.code === error.TIMEOUT) {
            return 'استغرق تحديد الموقع وقتًا طويلًا. حاول مرة أخرى قرب نافذة أو مع تشغيل GPS.';
        }
    }

    return error instanceof Error ? error.message : 'تعذر تحديد الموقع.';
}

function isGeolocationError(error: unknown): error is GeolocationPositionError {
    return (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        'message' in error
    );
}
