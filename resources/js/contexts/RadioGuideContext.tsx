import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
    type ReactNode,
} from 'react';
import { useRadio } from './RadioContext';
import { useAdhan } from './AdhanContext';
import { radioStations } from '@/lib/radio';
import {
    guideIsFresh,
    radioDate,
    type RadioFollow,
    type RadioGuide,
    type RadioProgramme,
} from '@/lib/radioGuide';
import {
    isDesktopRuntime,
    showBrowserNotification,
} from '@/lib/systemNotifications';
import {
    getRadioGuide,
    loadDesktopRadioFollows,
    saveDesktopRadioFollows,
} from '@/services/radioApi';

interface RadioGuideValue {
    guide: RadioGuide | null;
    loading: boolean;
    error: string | null;
    saving: boolean;
    follows: RadioFollow[];
    refresh: () => void;
    follow: (program: RadioProgramme, leadMinutes: number) => Promise<void>;
    unfollow: (stationId: string, programId: string) => Promise<void>;
}
const Context = createContext<RadioGuideValue | null>(null);
const STORAGE_KEY = 'wanas.radio-follows.v1';

export function RadioGuideProvider({ children }: { children: ReactNode }) {
    const { station } = useRadio();
    const { requestNotificationPermission } = useAdhan();
    const [follows, setFollows] = useState<RadioFollow[]>(loadFollows);
    const [guides, setGuides] = useState<Record<string, RadioGuide>>({});
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [ready, setReady] = useState(!isDesktopRuntime());
    const [error, setError] = useState<string | null>(null);
    const [reminderError, setReminderError] = useState<string | null>(null);
    const [refreshKey, setRefreshKey] = useState(0);
    const receiptsRef = useRef(new Set<string>());
    const seenRef = useRef(new Map<string, string>());
    const pendingRef = useRef(new Set<string>());
    const retryRef = useRef(new Map<string, number>());
    const refresh = useCallback(() => setRefreshKey((value) => value + 1), []);

    useEffect(() => {
        if (!isDesktopRuntime() || ready) return;
        let cancelled = false;
        void loadDesktopRadioFollows()
            .then((saved) => {
                if (!cancelled) {
                    setFollows(saved);
                    setReady(true);
                    setReminderError(null);
                }
            })
            .catch((failure: unknown) => {
                if (!cancelled)
                    setReminderError(
                        failure instanceof Error
                            ? failure.message
                            : 'تعذر تحميل التذكيرات.',
                    );
            });
        return () => {
            cancelled = true;
        };
    }, [ready, refreshKey]);

    useEffect(() => {
        const controller = new AbortController();
        const stations = [
            ...new Set([station.id, ...follows.map((item) => item.stationId)]),
        ];
        setLoading(true);
        void Promise.allSettled(
            stations.map(async (id) => {
                const guide = await getRadioGuide(
                    id,
                    radioDate(id),
                    controller.signal,
                );
                if (!controller.signal.aborted)
                    setGuides((current) => ({ ...current, [id]: guide }));
            }),
        ).then((results) => {
            if (controller.signal.aborted) return;
            setLoading(false);
            setError(
                results.some((result) => result.status === 'rejected')
                    ? 'تعذر تحديث بعض جداول الإذاعات. أعد المحاولة.'
                    : null,
            );
        });
        return () => controller.abort();
    }, [station.id, follows, refreshKey]);

    useEffect(() => {
        const timer = window.setInterval(refresh, 60000);
        window.addEventListener('online', refresh);
        return () => {
            window.clearInterval(timer);
            window.removeEventListener('online', refresh);
        };
    }, [refresh]);

    useEffect(() => {
        if (isDesktopRuntime()) return;
        const tick = () => {
            const now = Date.now();
            for (const guide of Object.values(guides)) {
                if (!guideIsFresh(guide, now)) continue;
                for (const program of guide.programs) {
                    const followed = follows.find(
                        (item) =>
                            item.stationId === guide.stationId &&
                            item.programId === program.programId,
                    );
                    if (!followed) continue;
                    const key = `${guide.stationId}.${program.id}`;
                    const fingerprint = `${program.startsAt}.${program.endsAt}.${program.cancelled}`;
                    const previous = seenRef.current.get(key);
                    const changed =
                        previous !== undefined &&
                        previous !== fingerprint &&
                        Date.parse(program.endsAt) > now;
                    seenRef.current.set(key, fingerprint);
                    const elapsed =
                        now -
                        (Date.parse(program.startsAt) -
                            followed.leadMinutes * 60000);
                    const due =
                        !program.cancelled &&
                        elapsed >= 0 &&
                        elapsed <= 90000 &&
                        Date.parse(program.endsAt) > now;
                    const notices = [
                        ...(changed
                            ? [
                                  {
                                      id: `${key}.change.${fingerprint}`,
                                      title: program.cancelled
                                          ? 'أُلغي موعد البرنامج'
                                          : 'تغيّر موعد البرنامج',
                                  },
                              ]
                            : []),
                        ...(due
                            ? [
                                  {
                                      id: `${key}.reminder.${program.startsAt}.${followed.leadMinutes}`,
                                      title: 'تذكير برنامج · وَنَس',
                                  },
                              ]
                            : []),
                    ];
                    for (const notice of notices) {
                        let stored = false;
                        try {
                            stored =
                                localStorage.getItem(
                                    `wanas.radio-notice.${notice.id}`,
                                ) === '1';
                        } catch {
                            /* Session deduplication remains available. */
                        }
                        if (
                            stored ||
                            receiptsRef.current.has(notice.id) ||
                            pendingRef.current.has(notice.id) ||
                            (retryRef.current.get(notice.id) ?? 0) > now
                        )
                            continue;
                        pendingRef.current.add(notice.id);
                        retryRef.current.set(notice.id, now + 15000);
                        void showBrowserNotification(
                            notice.title,
                            `${program.title} · ${new Date(program.startsAt).toLocaleTimeString('ar-EG', { timeZone: guide.timezone, hour: 'numeric', minute: '2-digit' })} · ${guide.sourceName} · حسب الجدول المعلن`,
                            notice.id,
                        )
                            .then(() => {
                                receiptsRef.current.add(notice.id);
                                try {
                                    localStorage.setItem(
                                        `wanas.radio-notice.${notice.id}`,
                                        '1',
                                    );
                                } catch {
                                    /* Retain the session receipt. */
                                }
                            })
                            .catch((failure: unknown) => {
                                if (changed && previous !== undefined)
                                    seenRef.current.set(key, previous);
                                setError(
                                    failure instanceof Error
                                        ? failure.message
                                        : 'تعذر إرسال تذكير البرنامج.',
                                );
                            })
                            .finally(() =>
                                pendingRef.current.delete(notice.id),
                            );
                    }
                }
            }
        };
        tick();
        const timer = window.setInterval(tick, 15000);
        return () => window.clearInterval(timer);
    }, [guides, follows]);

    const save = async (next: RadioFollow[]) => {
        if (!ready || saving) return;
        setSaving(true);
        setError(null);
        try {
            if (isDesktopRuntime()) await saveDesktopRadioFollows(next);
            else localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
            setFollows(next);
        } catch (failure) {
            setError(
                failure instanceof Error
                    ? failure.message
                    : 'تعذر حفظ المتابعة.',
            );
        } finally {
            setSaving(false);
        }
    };

    const follow = async (program: RadioProgramme, leadMinutes: number) => {
        if (
            follows.length >= 20 &&
            !follows.some(
                (item) =>
                    item.stationId === station.id &&
                    item.programId === program.programId,
            )
        ) {
            setError('يمكن متابعة ٢٠ برنامجًا كحد أقصى.');
            return;
        }
        const permission = await requestNotificationPermission();
        if (permission !== 'granted' && permission !== 'native') {
            setError('اسمح بإشعارات النظام لتفعيل تذكير البرنامج.');
            return;
        }
        await save([
            ...follows.filter(
                (item) =>
                    item.stationId !== station.id ||
                    item.programId !== program.programId,
            ),
            {
                stationId: station.id,
                programId: program.programId,
                leadMinutes,
            },
        ]);
    };

    return (
        <Context.Provider
            value={{
                guide:
                    guides[station.id]?.date === radioDate(station.id)
                        ? guides[station.id]
                        : null,
                loading,
                error: error ?? reminderError,
                saving: saving || !ready,
                follows,
                refresh,
                follow,
                unfollow: (stationId, programId) =>
                    save(
                        follows.filter(
                            (item) =>
                                item.stationId !== stationId ||
                                item.programId !== programId,
                        ),
                    ),
            }}
        >
            {children}
        </Context.Provider>
    );
}

export function useRadioGuide(): RadioGuideValue {
    const value = useContext(Context);
    if (!value)
        throw new Error('useRadioGuide must be used inside RadioGuideProvider');
    return value;
}

function loadFollows(): RadioFollow[] {
    try {
        const saved: unknown = JSON.parse(
            localStorage.getItem(STORAGE_KEY) ?? '[]',
        );
        if (!Array.isArray(saved)) return [];
        return saved
            .filter(
                (item): item is RadioFollow =>
                    item &&
                    typeof item.programId === 'string' &&
                    item.programId.length <= 128 &&
                    radioStations.some(
                        (station) => station.id === item.stationId,
                    ) &&
                    [0, 5, 10, 15].includes(item.leadMinutes),
            )
            .slice(0, 20);
    } catch {
        return [];
    }
}
