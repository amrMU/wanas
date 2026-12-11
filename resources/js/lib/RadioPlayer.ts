import type { RadioStatus } from './radio';
import { attachRadioHls } from './radioHls';

export interface RadioAudio extends EventTarget {
    src: string;
    volume: number;
    preload: string;
    play: () => Promise<void>;
    pause: () => void;
    load: () => void;
    removeAttribute: (name: string) => void;
}

const CONNECTION_TIMEOUT_MS = 20000;
const RETRY_DELAYS_MS = [1500, 3000];

/** Owns the live connection independently of page navigation and rendering. */
export class RadioPlayer {
    private audio: RadioAudio | null = null;
    private releaseHls: (() => void) | null = null;
    private removeListeners: (() => void) | null = null;
    private timer: ReturnType<typeof setTimeout> | null = null;
    private requested = false;
    private interrupted = false;
    private online = true;
    private volume = 0.65;
    private retries = 0;
    private disposed = false;

    constructor(
        private streamUrl: string,
        private readonly createAudio: () => RadioAudio,
        private readonly onStatus: (status: RadioStatus) => void,
    ) {}

    toggle(): void {
        if (this.disposed) return;
        if (this.requested) {
            this.stop();
            return;
        }
        this.requested = true;
        this.retries = 0;
        this.connect();
    }

    selectStream(streamUrl: string): void {
        if (this.disposed) return;
        this.release();
        this.streamUrl = streamUrl;
        this.requested = true;
        this.retries = 0;
        this.connect();
    }

    stop(): void {
        this.requested = false;
        this.release();
        this.onStatus('stopped');
    }

    setVolume(volume: number): void {
        if (!Number.isFinite(volume)) return;
        this.volume = Math.max(0, Math.min(1, volume));
        if (this.audio) this.audio.volume = this.volume;
    }

    setInterrupted(interrupted: boolean): void {
        if (this.interrupted === interrupted || this.disposed) return;
        this.interrupted = interrupted;
        if (this.requested) {
            this.release();
            this.connect();
        }
    }

    setOnline(online: boolean): void {
        if (this.online === online || this.disposed) return;
        this.online = online;
        if (this.requested) {
            this.release();
            this.retries = 0;
            this.connect();
        }
    }

    dispose(): void {
        this.disposed = true;
        this.requested = false;
        this.release();
    }

    private connect(): void {
        if (!this.requested || this.disposed) return;
        if (this.interrupted) {
            this.onStatus('interrupted');
            return;
        }
        if (!this.online) {
            this.onStatus('offline');
            return;
        }

        this.release();
        const audio = this.createAudio();
        this.audio = audio;
        audio.preload = 'none';
        audio.volume = this.volume;

        const isCurrent = () => this.audio === audio && this.requested;
        const playing = () => {
            if (!isCurrent()) return;
            this.clearTimer();
            this.onStatus('playing');
        };
        const waiting = () => {
            if (!isCurrent()) return;
            this.onStatus('loading');
            this.armTimeout(audio);
        };
        const failed = () => {
            if (isCurrent()) this.fail();
        };
        const paused = () => {
            if (isCurrent()) this.stop();
        };
        const listeners: [string, EventListener][] = [
            ['playing', playing],
            ['waiting', waiting],
            ['stalled', waiting],
            ['error', failed],
            ['ended', failed],
            ['pause', paused],
        ];
        for (const [event, listener] of listeners) {
            audio.addEventListener(event, listener);
        }
        this.removeListeners = () => {
            for (const [event, listener] of listeners) {
                audio.removeEventListener(event, listener);
            }
        };
        this.onStatus('loading');
        this.armTimeout(audio);
        const start = (): Promise<void> => {
            if (
                this.streamUrl.includes('.m3u8') &&
                typeof HTMLMediaElement !== 'undefined' &&
                audio instanceof HTMLMediaElement &&
                !audio.canPlayType('application/vnd.apple.mpegurl')
            ) {
                return attachRadioHls(
                    audio,
                    this.streamUrl,
                    isCurrent,
                    failed,
                ).then((release) => {
                    if (!isCurrent()) {
                        release?.();
                        return;
                    }
                    this.releaseHls = release;
                    return audio.play();
                });
            }
            audio.src = this.streamUrl;
            return audio.play();
        };
        void start().catch((error: unknown) => {
            if (!isCurrent()) return;
            const blocked =
                error instanceof Error && error.name === 'NotAllowedError';
            this.fail(blocked);
        });
    }

    private fail(blocked = false): void {
        this.release();
        const delay = RETRY_DELAYS_MS[this.retries];
        if (blocked || delay === undefined) {
            this.requested = false;
            this.onStatus(blocked ? 'blocked' : 'error');
            return;
        }
        this.retries += 1;
        this.onStatus('reconnecting');
        this.timer = setTimeout(() => this.connect(), delay);
    }

    private armTimeout(audio: RadioAudio): void {
        // Repeated stalled/waiting events must not extend the same deadline.
        if (this.timer !== null) return;
        this.timer = setTimeout(() => {
            this.timer = null;
            if (this.audio === audio) this.fail();
        }, CONNECTION_TIMEOUT_MS);
    }

    private clearTimer(): void {
        if (this.timer !== null) clearTimeout(this.timer);
        this.timer = null;
    }

    private release(): void {
        this.clearTimer();
        this.removeListeners?.();
        this.removeListeners = null;
        const audio = this.audio;
        this.audio = null;
        this.releaseHls?.();
        this.releaseHls = null;
        if (audio) {
            audio.pause();
            audio.removeAttribute('src');
            audio.load();
        }
    }
}
