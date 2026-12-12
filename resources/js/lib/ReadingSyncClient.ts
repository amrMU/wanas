import { ReadingApiError } from '@/services/readingApi';
import {
    projectReading,
    type ReadingChange,
    type ReadingDevice,
    type ReadingOperation,
    type ReadingSnapshot,
    type ReadingUser,
} from '@/types/reading';

interface Transport {
    state(token: string | null): Promise<ReadingSnapshot>;
    apply(
        token: string | null,
        operation: ReadingOperation,
    ): Promise<ReadingSnapshot>;
}
interface Store {
    write(device: ReadingDevice): Promise<void>;
}

export class ReadingSyncClient {
    private serial: Promise<unknown> = Promise.resolve();
    private running: Promise<void> | null = null;
    error: string | null = null;
    conflict = false;
    busy = false;
    constructor(
        public device: ReadingDevice,
        private store: Store,
        private api: Transport,
        private changed: () => void,
    ) {}
    get profile() {
        return this.device.session
            ? this.device.profiles[String(this.device.session.user.id)]
            : undefined;
    }
    get snapshot() {
        return this.profile ? projectReading(this.profile) : null;
    }
    private update(change: (next: ReadingDevice) => void): Promise<void> {
        const task = this.serial.then(async () => {
            const next = structuredClone(this.device);
            change(next);
            await this.store.write(next);
            this.device = next;
            this.changed();
        });
        this.serial = task.catch(() => {});
        return task;
    }
    async signIn(
        session: { token: string | null; user: ReadingUser },
        snapshot: ReadingSnapshot,
    ) {
        if (this.running) await this.running;
        this.assertOwner(snapshot, session.user.id);
        await this.update((next) => {
            next.session = session;
            next.profiles[String(session.user.id)] = {
                snapshot,
                reminderReceipts:
                    next.profiles[String(session.user.id)]?.reminderReceipts ??
                    [],
                pending: next.profiles[String(session.user.id)]?.pending ?? [],
            };
        });
        this.error = null;
        this.conflict = false;
        this.changed();
    }
    async rememberReminder(id: string) {
        const userId = this.device.session?.user.id;
        if (!userId) return;
        await this.update((next) => {
            const profile = next.profiles[String(userId)];
            profile.reminderReceipts = [
                ...(profile.reminderReceipts ?? []),
                id,
            ].slice(-60);
        });
    }
    async signOut() {
        if (this.running) await this.running;
        await this.update((next) => {
            next.session = null;
        });
        this.error = null;
        this.conflict = false;
        this.changed();
    }
    async enqueue(change: ReadingChange) {
        const session = this.device.session;
        if (!session) throw new Error('سجّل الدخول أولًا لحفظ القراءة والختمة.');
        if (this.profile?.snapshot.requires_verification)
            throw new Error('أكّد بريدك الإلكتروني أولًا لحفظ القراءة.');
        await this.update((next) => {
            if (next.session?.user.id !== session.user.id)
                throw new Error('تغيّر الحساب. أعد المحاولة.');
            const profile = next.profiles[String(session.user.id)];
            const projected = projectReading(profile);
            const data =
                change.type === 'position'
                    ? {
                          ...change.data,
                          expected_revision:
                              projected.positions.find(
                                  (item) => item.stream === change.data.stream,
                              )?.revision ?? 0,
                      }
                    : change.type === 'reminder'
                      ? {
                            ...change.data,
                            expected_revision:
                                projected.reminder?.revision ?? 0,
                        }
                      : change.data;
            profile.pending.push({
                ...change,
                data,
                operation_id: crypto.randomUUID(),
                owner_id: session.user.id,
            } as ReadingOperation);
        });
        void this.sync();
    }
    sync(): Promise<void> {
        if (this.running) return this.running;
        this.running = this.drain().finally(() => {
            this.running = null;
        });
        return this.running;
    }
    private async drain() {
        const session = this.device.session;
        if (!session || this.conflict) return;
        this.busy = true;
        this.error = null;
        this.changed();
        try {
            await this.serial;
            if (this.profile?.snapshot.requires_verification) {
                const snapshot = await this.api.state(session.token);
                this.assertOwner(snapshot, session.user.id);
                await this.update((next) => {
                    next.profiles[String(session.user.id)].snapshot = snapshot;
                });
                if (snapshot.requires_verification) return;
            }
            while (this.profile?.pending.length) {
                const operation = this.profile.pending[0];
                const snapshot = await this.api.apply(session.token, operation);
                this.assertOwner(snapshot, session.user.id);
                await this.update((next) => {
                    const profile = next.profiles[String(session.user.id)];
                    profile.snapshot = snapshot;
                    profile.pending = profile.pending.filter(
                        (item) => item.operation_id !== operation.operation_id,
                    );
                });
            }
            const snapshot = await this.api.state(session.token);
            this.assertOwner(snapshot, session.user.id);
            await this.update((next) => {
                next.profiles[String(session.user.id)].snapshot = snapshot;
            });
        } catch (error) {
            if (error instanceof ReadingApiError && error.status === 403) {
                try {
                    const snapshot = await this.api.state(session.token);
                    this.assertOwner(snapshot, session.user.id);
                    if (snapshot.requires_verification)
                        await this.update((next) => {
                            next.profiles[String(session.user.id)].snapshot =
                                snapshot;
                        });
                } catch {
                    /* Keep the pending queue if the account status is unavailable. */
                }
            }
            this.error =
                error instanceof Error
                    ? error.message
                    : 'تعذر الاتصال الآن. قراءاتك محفوظة على هذا الجهاز وستُضاف إلى حسابك عند عودة الاتصال.';
            this.conflict =
                error instanceof ReadingApiError && error.status === 409;
        } finally {
            this.busy = false;
            this.changed();
        }
    }
    private assertOwner(snapshot: ReadingSnapshot, expected: number) {
        if (snapshot.user.id !== expected)
            throw new ReadingApiError(
                'تغيّر الحساب في نافذة أخرى. سجّل الدخول مجددًا؛ لن نرسل بيانات حساب إلى حساب آخر.',
                401,
            );
    }
    async resolve(keepDevice: boolean) {
        const session = this.device.session;
        if (!session) return;
        const snapshot = await this.api.state(session.token);
        this.assertOwner(snapshot, session.user.id);
        await this.update((next) => {
            const profile = next.profiles[String(session.user.id)];
            const conflict = profile.pending[0];
            profile.snapshot = snapshot;
            if (conflict?.type === 'position') {
                const operations = profile.pending.filter(
                    (item) =>
                        item.type === 'position' &&
                        item.data.stream === conflict.data.stream,
                );
                profile.pending = profile.pending.filter(
                    (item) =>
                        !(
                            item.type === 'position' &&
                            item.data.stream === conflict.data.stream
                        ),
                );
                const latest = operations.at(-1);
                if (keepDevice && latest?.type === 'position')
                    profile.pending.unshift({
                        ...latest,
                        operation_id: crypto.randomUUID(),
                        data: {
                            ...latest.data,
                            expected_revision:
                                snapshot.positions.find(
                                    (item) =>
                                        item.stream === latest.data.stream,
                                )?.revision ?? 0,
                        },
                    });
            } else if (conflict?.type === 'reminder') {
                const latest = profile.pending
                    .filter((item) => item.type === 'reminder')
                    .at(-1);
                profile.pending = profile.pending.filter(
                    (item) => item.type !== 'reminder',
                );
                if (keepDevice && latest?.type === 'reminder')
                    profile.pending.unshift({
                        ...latest,
                        operation_id: crypto.randomUUID(),
                        data: {
                            ...latest.data,
                            expected_revision: snapshot.reminder?.revision ?? 0,
                        },
                    });
            } else if (conflict) profile.pending.shift();
        });
        this.conflict = false;
        await this.sync();
    }
}
