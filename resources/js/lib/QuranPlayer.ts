import type { RadioAudio } from './RadioPlayer';
import type { QuranVerse } from '@/types/quran';

export type QuranPlaybackStatus =
    | 'stopped'
    | 'loading'
    | 'playing'
    | 'interrupted'
    | 'error';

export class QuranPlayer {
    private audio: RadioAudio | null = null;
    private cleanup: (() => void) | null = null;
    private timer: ReturnType<typeof setTimeout> | null = null;
    private index = 0;
    private requested = false;
    private interrupted = false;
    private disposed = false;

    constructor(
        private readonly verses: QuranVerse[],
        private readonly createAudio: () => RadioAudio,
        private readonly onVerse: (verse: QuranVerse, turned: boolean) => void,
        private readonly onStatus: (status: QuranPlaybackStatus) => void,
    ) {}

    play(verseId: number): void {
        if (this.disposed) return;
        const index = this.verses.findIndex((verse) => verse.id === verseId);
        if (index < 0) return;
        this.release();
        this.index = index;
        this.requested = true;
        this.onVerse(this.verses[index], false);
        this.read();
    }

    stop(): void {
        this.requested = false;
        this.release();
        if (!this.disposed) this.onStatus('stopped');
    }

    setInterrupted(interrupted: boolean): void {
        if (this.interrupted === interrupted || this.disposed) return;
        this.interrupted = interrupted;
        if (!this.requested) return;
        this.release();
        this.read();
    }

    dispose(): void {
        this.disposed = true;
        this.stop();
    }

    private read(): void {
        if (!this.requested || this.disposed) return;
        if (this.interrupted) {
            this.onStatus('interrupted');
            return;
        }
        this.onStatus('loading');
        this.connect(this.verses[this.index].audio, false, () => {
            const previous = this.verses[this.index];
            const next = this.verses[this.index + 1];
            if (!next) {
                this.stop();
                return;
            }
            this.index += 1;
            const turned = previous.page !== next.page;
            this.onVerse(next, turned);
            if (turned) {
                this.connect('/audio/page-turn.wav', true, () => this.read());
            } else {
                this.read();
            }
        });
    }

    private connect(src: string, effect: boolean, ended: () => void): void {
        this.release();
        const audio = this.createAudio();
        this.audio = audio;
        audio.src = src;
        audio.volume = effect ? 0.3 : 0.8;
        const current = () => this.audio === audio && this.requested;
        const complete = () => {
            if (!current()) return;
            this.release();
            ended();
        };
        const failed = () => {
            if (!current()) return;
            if (effect) {
                complete();
                return;
            }
            this.requested = false;
            this.release();
            this.onStatus('error');
        };
        const armTimeout = () => {
            if (this.timer !== null) return;
            this.timer = setTimeout(failed, effect ? 1500 : 20000);
        };
        const playing = () => {
            if (!current()) return;
            if (!effect) {
                this.clearTimer();
                this.onStatus('playing');
            }
        };
        const waiting = () => {
            if (!current()) return;
            if (!effect) this.onStatus('loading');
            armTimeout();
        };
        const listeners: [string, EventListener][] = [
            ['ended', complete],
            ['error', failed],
            ['playing', playing],
            ['waiting', waiting],
            ['stalled', waiting],
        ];
        listeners.forEach(([event, listener]) =>
            audio.addEventListener(event, listener),
        );
        this.cleanup = () =>
            listeners.forEach(([event, listener]) =>
                audio.removeEventListener(event, listener),
            );
        armTimeout();
        void audio.play().catch(failed);
    }

    private clearTimer(): void {
        if (this.timer !== null) clearTimeout(this.timer);
        this.timer = null;
    }

    private release(): void {
        this.clearTimer();
        this.cleanup?.();
        this.cleanup = null;
        const audio = this.audio;
        this.audio = null;
        if (audio) {
            audio.pause();
            audio.removeAttribute('src');
            audio.load();
        }
    }
}
