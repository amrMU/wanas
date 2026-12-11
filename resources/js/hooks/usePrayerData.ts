import { useEffect, useMemo, useRef, useState } from 'react';
import { usePrayerSettings } from '@/contexts/PrayerSettingsContext';
import { aladhanDateToIso, resolveNextPrayer, toIsoDate } from '@/lib/prayers';
import { getPrayerCalendar, getPrayerDay } from '@/services/prayerApi';
import type { NextPrayer, PrayerDay } from '@/types/prayer';

interface AsyncData<T> {
    data: T;
    loading: boolean;
    error: string | null;
}

export function useTodayPrayerTimes(): AsyncData<{
    today: PrayerDay | null;
    tomorrow: PrayerDay | null;
}> {
    const { settings } = usePrayerSettings();
    const [dateKey, setDateKey] = useState(() => toIsoDate(new Date()));
    const [refreshKey, setRefreshKey] = useState(0);
    const loadedKeyRef = useRef<string | null>(null);
    const [state, setState] = useState<
        AsyncData<{ today: PrayerDay | null; tomorrow: PrayerDay | null }>
    >({
        data: { today: null, tomorrow: null },
        loading: false,
        error: null,
    });

    useEffect(() => {
        const timer = window.setInterval(() => {
            const currentDate = toIsoDate(new Date());

            setDateKey((value) =>
                value === currentDate ? value : currentDate,
            );
        }, 60000);

        return () => window.clearInterval(timer);
    }, []);

    useEffect(() => {
        const refresh = () => setRefreshKey((value) => value + 1);
        const timer = window.setInterval(refresh, 5 * 60000);
        window.addEventListener('online', refresh);
        window.addEventListener('focus', refresh);
        return () => {
            window.clearInterval(timer);
            window.removeEventListener('online', refresh);
            window.removeEventListener('focus', refresh);
        };
    }, []);

    useEffect(() => {
        if (!settings.location) {
            setState({
                data: { today: null, tomorrow: null },
                loading: false,
                error: null,
            });

            return;
        }

        const controller = new AbortController();
        const today = new Date(`${dateKey}T12:00:00`);
        const tomorrow = new Date(today);
        tomorrow.setDate(today.getDate() + 1);
        const location = settings.location;
        const requestKey = `${location.latitude}:${location.longitude}:${settings.method}:${dateKey}`;
        const canReuse = loadedKeyRef.current === requestKey;
        loadedKeyRef.current = requestKey;
        const matches = (day: PrayerDay | null, date: string): boolean =>
            canReuse &&
            day !== null &&
            aladhanDateToIso(day.date.gregorian.date) === date;
        setState((current) => ({
            data: {
                today: matches(current.data.today, toIsoDate(today))
                    ? current.data.today
                    : null,
                tomorrow: matches(current.data.tomorrow, toIsoDate(tomorrow))
                    ? current.data.tomorrow
                    : null,
            },
            loading: true,
            error: null,
        }));

        void Promise.allSettled([
            getPrayerDay(
                location.latitude,
                location.longitude,
                toIsoDate(today),
                settings.method,
                controller.signal,
            ),
            getPrayerDay(
                location.latitude,
                location.longitude,
                toIsoDate(tomorrow),
                settings.method,
                controller.signal,
            ),
        ]).then(([todayResult, tomorrowResult]) => {
            if (controller.signal.aborted) return;
            const failed =
                todayResult.status === 'rejected' ||
                tomorrowResult.status === 'rejected';
            setState((current) => ({
                data: {
                    today:
                        todayResult.status === 'fulfilled'
                            ? todayResult.value
                            : current.data.today,
                    tomorrow:
                        tomorrowResult.status === 'fulfilled'
                            ? tomorrowResult.value
                            : current.data.tomorrow,
                },
                loading: false,
                error: failed
                    ? 'تعذر تحديث بعض المواقيت. ستتم إعادة المحاولة تلقائيًا؛ يُستخدم آخر جدول متاح لنفس الموقع والتاريخ.'
                    : null,
            }));
        });

        return () => controller.abort();
    }, [settings.location, settings.method, dateKey, refreshKey]);

    return state;
}

export function usePrayerCalendar(
    year: number,
    month: number,
): AsyncData<PrayerDay[]> {
    const { settings } = usePrayerSettings();
    const [state, setState] = useState<AsyncData<PrayerDay[]>>({
        data: [],
        loading: false,
        error: null,
    });

    useEffect(() => {
        if (!settings.location) {
            setState({ data: [], loading: false, error: null });

            return;
        }

        const controller = new AbortController();
        setState((current) => ({ ...current, loading: true, error: null }));

        getPrayerCalendar(
            settings.location.latitude,
            settings.location.longitude,
            year,
            month,
            settings.method,
            controller.signal,
        )
            .then((data) => setState({ data, loading: false, error: null }))
            .catch((error: unknown) => {
                if (!controller.signal.aborted) {
                    setState({
                        data: [],
                        loading: false,
                        error:
                            error instanceof Error
                                ? error.message
                                : 'تعذر تحميل التقويم.',
                    });
                }
            });

        return () => controller.abort();
    }, [settings.location, settings.method, year, month]);

    return state;
}

export function useNextPrayer(
    today: PrayerDay | null,
    tomorrow: PrayerDay | null,
): NextPrayer | null {
    const { settings } = usePrayerSettings();
    const [now, setNow] = useState(() => new Date());

    useEffect(() => {
        const timer = window.setInterval(() => setNow(new Date()), 1000);

        return () => window.clearInterval(timer);
    }, []);

    return useMemo(
        () =>
            today
                ? resolveNextPrayer(
                      today,
                      tomorrow,
                      settings.iqamaDelays,
                      settings.prayerAdjustments,
                      now,
                  )
                : null,
        [
            today,
            tomorrow,
            settings.iqamaDelays,
            settings.prayerAdjustments,
            now,
        ],
    );
}
