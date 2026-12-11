/** Coalesces rapid changes, serializes writes and retains failed data for retry. */
export class LatestSettingsWriter<T> {
    private latest: T | null = null;
    private running: Promise<void> | null = null;
    private timer: ReturnType<typeof setTimeout> | null = null;
    private disposed = false;

    constructor(
        private readonly write: (value: T, revision: number) => Promise<void>,
        private revision: number,
        private readonly onState: (
            saving: boolean,
            error: string | null,
        ) => void,
    ) {}

    schedule(value: T): void {
        this.disposed = false;
        this.latest = value;
        this.onState(true, null);
        if (this.timer) clearTimeout(this.timer);
        this.timer = setTimeout(() => {
            this.timer = null;
            void this.flush().catch(() => {});
        }, 250);
    }

    flush(): Promise<void> {
        if (this.timer) clearTimeout(this.timer);
        this.timer = null;
        if (this.running) return this.running;
        this.running = this.drain().finally(() => {
            this.running = null;
        });
        return this.running;
    }

    dispose(): void {
        this.disposed = true;
        if (this.timer) clearTimeout(this.timer);
    }

    private async drain(): Promise<void> {
        while (this.latest !== null) {
            const value = this.latest;
            this.latest = null;
            try {
                await this.write(value, ++this.revision);
            } catch (error) {
                if (this.latest === null) this.latest = value;
                if (!this.disposed)
                    this.onState(
                        false,
                        error instanceof Error
                            ? error.message
                            : 'تعذر حفظ الإعدادات على الجهاز.',
                    );
                throw error;
            }
        }
        if (!this.disposed) this.onState(false, null);
    }
}
