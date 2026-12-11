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
import { usePrayerSettings } from '@/contexts/PrayerSettingsContext';
import { useTodayPrayerTimes } from '@/hooks/usePrayerData';
import { prayerNames } from '@/lib/prayers';
import {
    buildPrayerEvents,
    PrayerEventDelivery,
    type PrayerEvent,
} from '@/lib/prayerEvents';
import {
    isDesktopRuntime,
    notificationPermission,
    requestSystemPermission,
    showBrowserNotification,
    type SystemPermission,
} from '@/lib/systemNotifications';
import {
    sendDesktopNotification,
    syncDesktopPrayerEvents,
} from '@/services/desktopApi';
import type { PrayerAudioStage, PrayerName } from '@/types/prayer';

const AUDIO_PATHS: Record<PrayerAudioStage, string> = {
    adhan: '/audio/adhan.ogg',
    dua: '/audio/dua-after-adhan.mp3',
};
const IQAMA_NOTICE_MS = 120000;

interface AdhanContextValue {
    isPlaying: boolean;
    playbackStage: PrayerAudioStage | null;
    iqamaPrayer: PrayerName | null;
    playbackError: string | null;
    testAdhan: () => Promise<void>;
    testDua: () => Promise<void>;
    testIqama: () => void;
    stopPlayback: () => void;
    dismissIqamaNotice: () => void;
    requestNotificationPermission: () => Promise<SystemPermission>;
    testNotification: () => Promise<boolean>;
    notificationPermission: SystemPermission;
    notificationError: string | null;
    notificationStatus: string | null;
    scheduleError: string | null;
    clearAlertErrors: () => void;
}

const AdhanContext = createContext<AdhanContextValue | null>(null);

export function AdhanProvider({ children }: { children: ReactNode }) {
    const { settings } = usePrayerSettings();
    const schedule = useTodayPrayerTimes();
    const audioRef = useRef<HTMLAudioElement>(null);
    const playbackQueueRef = useRef<PrayerAudioStage[]>([]);
    const currentStageRef = useRef<PrayerAudioStage | null>(null);
    const playbackGenerationRef = useRef(0);
    const iqamaTimerRef = useRef<number | null>(null);
    const [playbackStage, setPlaybackStage] = useState<PrayerAudioStage | null>(
        null,
    );
    const [iqamaPrayer, setIqamaPrayer] = useState<PrayerName | null>(null);
    const [playbackError, setPlaybackError] = useState<string | null>(null);
    const [notificationError, setNotificationError] = useState<string | null>(
        null,
    );
    const [backgroundError, setBackgroundError] = useState<string | null>(null);
    const [notificationStatus, setNotificationStatus] = useState<string | null>(
        null,
    );
    const [permission, setPermission] = useState<SystemPermission>(
        notificationPermission,
    );
    const deliveryRef = useRef<PrayerEventDelivery | null>(null);
    const callbacksRef = useRef({
        enqueuePlayback: (_stages: PrayerAudioStage[]) => {},
        showIqamaNotice: (_prayer: PrayerName) => {},
    });
    const settingsRef = useRef(settings);
    settingsRef.current = settings;

    const startNextPlayback = useCallback(async () => {
        const audio = audioRef.current;

        if (!audio || currentStageRef.current) {
            return;
        }

        const stage = playbackQueueRef.current.shift();

        if (!stage) {
            return;
        }

        const generation = ++playbackGenerationRef.current;
        currentStageRef.current = stage;
        setPlaybackStage(stage);
        setPlaybackError(null);
        audio.src = AUDIO_PATHS[stage];
        audio.volume = settings.adhanVolume;
        audio.currentTime = 0;

        try {
            await audio.play();
        } catch (error) {
            if (generation !== playbackGenerationRef.current) return;
            playbackQueueRef.current = [];
            currentStageRef.current = null;
            setPlaybackStage(null);
            setPlaybackError(
                error instanceof Error && error.name === 'NotAllowedError'
                    ? 'منع المتصفح التشغيل التلقائي. جرّب الأذان واسمح بالتشغيل التلقائي من إعدادات الموقع.'
                    : 'تعذر تشغيل ملف الصوت. جرّب الأذان مجددًا وتأكد أن المتصفح يدعم صيغة الصوت.',
            );
        }
    }, [settings.adhanVolume]);

    const enqueuePlayback = useCallback(
        (stages: PrayerAudioStage[]) => {
            playbackQueueRef.current.push(...stages);
            void startNextPlayback();
        },
        [startNextPlayback],
    );

    const finishCurrentPlayback = useCallback(() => {
        currentStageRef.current = null;
        setPlaybackStage(null);
        void startNextPlayback();
    }, [startNextPlayback]);

    const stopPlayback = useCallback(() => {
        playbackGenerationRef.current += 1;
        const audio = audioRef.current;

        playbackQueueRef.current = [];
        currentStageRef.current = null;
        setPlaybackStage(null);

        if (audio) {
            audio.pause();
            audio.currentTime = 0;
        }
    }, []);

    const playTestSequence = useCallback(
        async (stages: PrayerAudioStage[]) => {
            stopPlayback();
            enqueuePlayback(stages);
        },
        [enqueuePlayback, stopPlayback],
    );

    const dismissIqamaNotice = useCallback(() => {
        if (iqamaTimerRef.current !== null) {
            window.clearTimeout(iqamaTimerRef.current);
            iqamaTimerRef.current = null;
        }

        setIqamaPrayer(null);
    }, []);

    const showIqamaNotice = useCallback(
        (prayer: PrayerName) => {
            dismissIqamaNotice();
            setIqamaPrayer(prayer);
            iqamaTimerRef.current = window.setTimeout(
                dismissIqamaNotice,
                IQAMA_NOTICE_MS,
            );
        },
        [dismissIqamaNotice],
    );

    const notifyPrayerEvent = useCallback(
        async (event: PrayerEvent): Promise<boolean> => {
            const isIqama = event.kind === 'iqama';
            if (isDesktopRuntime()) return sendDesktopNotification(event);
            return showBrowserNotification(
                isIqama
                    ? `حان موعد إقامة صلاة ${prayerNames[event.prayer]}`
                    : `حان الآن موعد صلاة ${prayerNames[event.prayer]}`,
                isIqama ? 'استعد للصلاة · وَنَس' : 'حي على الصلاة · وَنَس',
                event.id,
            );
        },
        [],
    );

    useEffect(() => {
        callbacksRef.current = { enqueuePlayback, showIqamaNotice };
    }, [enqueuePlayback, showIqamaNotice]);

    useEffect(() => {
        const refreshPermission = () => setPermission(notificationPermission());
        window.addEventListener('focus', refreshPermission);
        document.addEventListener('visibilitychange', refreshPermission);
        return () => {
            window.removeEventListener('focus', refreshPermission);
            document.removeEventListener('visibilitychange', refreshPermission);
        };
    }, []);

    const events = useMemo(
        () =>
            buildPrayerEvents(
                [schedule.data.today, schedule.data.tomorrow].filter(
                    (day) => day !== null,
                ),
                settings,
            ),
        [schedule.data.today, schedule.data.tomorrow, settings],
    );

    useEffect(() => {
        const delivery = new PrayerEventDelivery(
            {
                getItem: (key) => window.localStorage.getItem(key),
                setItem: (key, value) =>
                    window.localStorage.setItem(key, value),
            },
            {
                playAdhan: () =>
                    callbacksRef.current.enqueuePlayback([
                        'adhan',
                        ...(settingsRef.current.duaAfterAdhanEnabled
                            ? ['dua' as const]
                            : []),
                    ]),
                showIqama: (prayer) =>
                    callbacksRef.current.showIqamaNotice(prayer),
                notify: notifyPrayerEvent,
                onNotificationError: (error) =>
                    setNotificationError(
                        error instanceof Error
                            ? error.message
                            : 'تعذر عرض إشعار النظام.',
                    ),
            },
        );
        deliveryRef.current = delivery;
        return () => {
            deliveryRef.current = null;
        };
    }, [notifyPrayerEvent]);

    useEffect(() => {
        const tick = () =>
            deliveryRef.current?.tick(events, settingsRef.current, Date.now());
        tick();
        const timer = window.setInterval(tick, 1000);
        window.addEventListener('focus', tick);
        window.addEventListener('pageshow', tick);
        document.addEventListener('visibilitychange', tick);
        return () => {
            window.clearInterval(timer);
            window.removeEventListener('focus', tick);
            window.removeEventListener('pageshow', tick);
            document.removeEventListener('visibilitychange', tick);
        };
    }, [events]);

    useEffect(() => {
        if (!isDesktopRuntime()) return;
        let cancelled = false;
        const sync = () => {
            const enabled = settings.notificationsEnabled
                ? events.filter(
                      (event) =>
                          event.kind === 'adhan' || settings.iqamaEnabled,
                  )
                : [];
            void syncDesktopPrayerEvents(enabled)
                .then(() => {
                    if (!cancelled) setBackgroundError(null);
                })
                .catch(() => {
                    if (!cancelled)
                        setBackgroundError(
                            'تعذر حفظ تذكيرات الخلفية. ستتم إعادة المحاولة تلقائيًا.',
                        );
                });
        };
        sync();
        const timer = window.setInterval(sync, 60000);
        return () => {
            cancelled = true;
            window.clearInterval(timer);
        };
    }, [events, settings.notificationsEnabled, settings.iqamaEnabled]);

    useEffect(
        () => () => {
            if (iqamaTimerRef.current !== null) {
                window.clearTimeout(iqamaTimerRef.current);
            }
        },
        [],
    );

    const requestNotificationPermission = useCallback(async () => {
        setNotificationError(null);
        setNotificationStatus(null);
        try {
            const result = await requestSystemPermission();
            setPermission(result);
            if (result === 'denied' || result === 'unsupported') {
                setNotificationError(
                    result === 'denied'
                        ? 'الإشعارات محظورة. اسمح بها من إعدادات الموقع والمتصفح والنظام.'
                        : 'هذا المتصفح أو عنوان الموقع لا يدعم إشعارات النظام.',
                );
            }
            return result;
        } catch (error) {
            setNotificationError(
                error instanceof Error
                    ? error.message
                    : 'تعذر طلب إذن الإشعارات. راجع إعدادات الموقع.',
            );
            return 'denied' as const;
        }
    }, []);

    const testNotification = useCallback(async (): Promise<boolean> => {
        setNotificationError(null);
        setNotificationStatus(null);
        try {
            const accepted = isDesktopRuntime()
                ? await sendDesktopNotification({
                      kind: 'test',
                      id: `test.${Date.now()}`,
                  })
                : await showBrowserNotification(
                      'إشعار تجريبي من وَنَس',
                      'هذا اختبار لإشعارات سطح المكتب. الأذان له تحكم صوت مستقل.',
                      `test.${Date.now()}`,
                  );
            setNotificationStatus(
                'نجح اختبار إرسال الإشعار إلى النظام. إذا لم تظهر اللافتة، راجع مركز الإشعارات ووضع التركيز أو عدم الإزعاج.',
            );
            return accepted;
        } catch (error) {
            setNotificationError(
                error instanceof Error ? error.message : 'تعذر إرسال الإشعار.',
            );
            return false;
        }
    }, []);

    const value = useMemo(
        () => ({
            isPlaying: playbackStage !== null,
            playbackStage,
            iqamaPrayer,
            playbackError,
            testAdhan: () =>
                playTestSequence([
                    'adhan',
                    ...(settings.duaAfterAdhanEnabled
                        ? (['dua'] as PrayerAudioStage[])
                        : []),
                ]),
            testDua: () => playTestSequence(['dua']),
            testIqama: () => {
                showIqamaNotice('Dhuhr');
                if (settings.notificationsEnabled)
                    void notifyPrayerEvent({
                        id: `test.iqama.${Date.now()}`,
                        prayer: 'Dhuhr',
                        kind: 'iqama',
                        at: new Date().toISOString(),
                    }).catch((error: unknown) =>
                        setNotificationError(
                            error instanceof Error
                                ? error.message
                                : 'تعذر إرسال الإشعار.',
                        ),
                    );
            },
            stopPlayback,
            dismissIqamaNotice,
            requestNotificationPermission,
            testNotification,
            notificationPermission: permission,
            notificationError: notificationError ?? backgroundError,
            notificationStatus,
            scheduleError: schedule.error,
            clearAlertErrors: () => {
                setPlaybackError(null);
                setNotificationError(null);
                setBackgroundError(null);
            },
        }),
        [
            playbackStage,
            iqamaPrayer,
            playbackError,
            playTestSequence,
            settings.duaAfterAdhanEnabled,
            showIqamaNotice,
            notifyPrayerEvent,
            stopPlayback,
            dismissIqamaNotice,
            requestNotificationPermission,
            testNotification,
            permission,
            notificationError,
            backgroundError,
            notificationStatus,
            schedule.error,
            settings.notificationsEnabled,
        ],
    );

    return (
        <AdhanContext.Provider value={value}>
            {children}
            <audio
                onEnded={finishCurrentPlayback}
                onError={() => {
                    playbackQueueRef.current = [];
                    currentStageRef.current = null;
                    setPlaybackStage(null);
                    setPlaybackError('تعذر تحميل ملف الصوت.');
                }}
                preload="auto"
                ref={audioRef}
            />
        </AdhanContext.Provider>
    );
}

export function useAdhan(): AdhanContextValue {
    const context = useContext(AdhanContext);

    if (!context) {
        throw new Error('useAdhan must be used inside AdhanProvider');
    }

    return context;
}
