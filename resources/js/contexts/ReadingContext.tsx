import { usePage } from '@inertiajs/react';
import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from 'react';
import {
    isDesktopRuntime,
    showBrowserNotification,
} from '@/lib/systemNotifications';
import { sendDesktopNotification } from '@/services/desktopApi';
import { ReadingSyncClient } from '@/lib/ReadingSyncClient';
import { ReadingStorage } from '@/lib/readingStorage';
import { ReadingApi } from '@/services/readingApi';
import {
    khatmaProgress,
    localDate,
    type ReadingChange,
    type ReadingPosition,
} from '@/types/reading';

function useReadingState() {
    const { readingApiOrigin } = usePage<{ readingApiOrigin: string | null }>()
        .props;
    const [api] = useState(() => new ReadingApi(readingApiOrigin ?? null));
    const [client, setClient] = useState<ReadingSyncClient | null>(null);
    const [, render] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const [working, setWorking] = useState(false);
    const [notice, setNotice] = useState<string | null>(null);
    const [selected, setSelected] = useState<string | null>(null);
    const snapshot = client?.snapshot ?? null;
    const khatma =
        snapshot?.khatmas.find((item) => item.id === selected) ??
        snapshot?.khatmas[0] ??
        null;
    useEffect(() => {
        let cancelled = false;
        const storage = new ReadingStorage(
            readingApiOrigin || window.location.origin,
        );
        void storage
            .read()
            .then((device) => {
                if (cancelled) return;
                const instance = new ReadingSyncClient(
                    device,
                    storage,
                    api,
                    () => render((value) => value + 1),
                );
                setClient(instance);
                void instance.sync();
            })
            .catch((failure: unknown) =>
                setError(
                    failure instanceof Error
                        ? failure.message
                        : 'تعذر فتح بيانات القراءة.',
                ),
            );
        return () => {
            cancelled = true;
        };
    }, [api, readingApiOrigin]);
    useEffect(() => {
        const sync = () => {
            void client?.sync();
        };
        window.addEventListener('online', sync);
        window.addEventListener('focus', sync);
        const timer = window.setInterval(sync, 30000);
        return () => {
            window.removeEventListener('online', sync);
            window.removeEventListener('focus', sync);
            window.clearInterval(timer);
        };
    }, [client]);

    useEffect(() => {
        if (!client) return;
        let running = false;
        async function tick() {
            const state = client!.snapshot;
            const reminder = state?.reminder;
            if (!state || !reminder?.enabled || running) return;
            const now = new Date();
            const parts = new Intl.DateTimeFormat('en-GB', {
                timeZone: reminder.timezone,
                hour: '2-digit',
                minute: '2-digit',
                hourCycle: 'h23',
            }).formatToParts(now);
            const minutes =
                Number(parts.find((part) => part.type === 'hour')?.value) * 60 +
                Number(parts.find((part) => part.type === 'minute')?.value);
            const [hour, minute] = reminder.time.split(':').map(Number);
            if (
                minutes < hour * 60 + minute ||
                minutes > hour * 60 + minute + 5
            )
                return;
            const id = `wird.${state.user.id}.${localDate(reminder.timezone, now)}`;
            if (
                client!.profile?.reminderReceipts?.includes(id) ||
                !state.khatmas.some(
                    (item) => khatmaProgress(item, now).remainingToday > 0,
                )
            )
                return;
            running = true;
            try {
                if (isDesktopRuntime())
                    await sendDesktopNotification({ kind: 'wird', id });
                else
                    await showBrowserNotification(
                        'موعد وردك اليومي',
                        'عندك ورد لم يكتمل اليوم. افتح وَنَس وتابع ختمتك.',
                        id,
                    );
                await client!.rememberReminder(id);
            } catch (failure) {
                setError(
                    failure instanceof Error
                        ? failure.message
                        : 'تعذر عرض تذكير الورد.',
                );
            } finally {
                running = false;
            }
        }
        const timer = window.setInterval(() => void tick(), 30000);
        void tick();
        return () => window.clearInterval(timer);
    }, [client]);

    async function perform(action: () => Promise<void>) {
        setError(null);
        setWorking(true);
        try {
            await action();
            return true;
        } catch (failure) {
            setError(
                failure instanceof Error
                    ? failure.message
                    : 'تعذر حفظ القراءة.',
            );
            return false;
        } finally {
            setWorking(false);
        }
    }
    async function account(register: boolean, data: Record<string, string>) {
        return perform(async () => {
            if (!client) throw new Error('انتظر تهيئة تخزين الجهاز.');
            const session = await api.account(register, data);
            const state = await api.state(session.token);
            setNotice(session.message ?? null);
            await client.signIn(session, state);
            await client.sync();
        });
    }
    async function enqueue(change: ReadingChange) {
        return perform(async () => {
            if (!client) throw new Error('انتظر تهيئة تخزين الجهاز.');
            await client.enqueue(change);
        });
    }
    function position(
        stream: ReadingPosition['stream'],
        page: number,
        verse_id: number | null,
    ) {
        const current = client?.snapshot?.positions.find(
            (item) => item.stream === stream,
        );
        if (
            !client?.device.session ||
            (current?.page === page && current.verse_id === verse_id)
        )
            return;
        void enqueue({
            type: 'position',
            data: {
                stream,
                page,
                verse_id,
                expected_revision: current?.revision ?? 0,
            },
        });
    }
    async function complete(page: number) {
        if (!khatma) {
            setError('أنشئ ختمة أولًا لتسجيل الصفحات التي قرأتها.');
            return false;
        }
        if (page < khatma.start_page || page > khatma.end_page) {
            setError('هذه الصفحة خارج نطاق الختمة المختارة.');
            return false;
        }
        return enqueue({
            type: 'complete',
            data: {
                khatma_id: khatma.id,
                page,
                completed_on: localDate(khatma.timezone),
            },
        });
    }
    async function logout() {
        if (!client?.device.session) return;
        await perform(async () => {
            await client.sync();
            if (client.profile?.pending.length)
                throw new Error(
                    'بعض قراءاتك محفوظة على هذا الجهاز فقط. اتصل بالإنترنت واضغط «تحديث قراءاتي» قبل تسجيل الخروج.',
                );
            await api.logout(client.device.session!.token);
            await client.signOut();
            setSelected(null);
        });
    }
    return {
        snapshot,
        khatma,
        selectKhatma: setSelected,
        ready: !!client,
        working,
        error: error ?? client?.error ?? null,
        pending: client?.profile?.pending.length ?? 0,
        syncing: client?.busy ?? false,
        conflict: client?.conflict ?? false,
        account,
        logout,
        enqueue,
        position,
        complete,
        sync: () => client?.sync(),
        resolve: (keepDevice: boolean) =>
            perform(async () => {
                await client?.resolve(keepDevice);
            }),
        notice,
        resendVerification: () =>
            perform(async () => {
                if (!client?.device.session) return;
                const result = await api.resendVerification(
                    client.device.session.token,
                );
                setNotice(result.message);
            }),
        configured: readingApiOrigin !== null,
    };
}
const ReadingContext = createContext<ReturnType<typeof useReadingState> | null>(
    null,
);
export function ReadingProvider({ children }: { children: ReactNode }) {
    const reading = useReadingState();
    return (
        <ReadingContext.Provider value={reading}>
            {children}
        </ReadingContext.Provider>
    );
}
export function useReading() {
    const reading = useContext(ReadingContext);
    if (!reading) throw new Error('ReadingProvider is required.');
    return reading;
}
