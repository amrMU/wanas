import { afterEach, expect, it, vi } from 'vitest';
import { QuranPlayer } from './QuranPlayer';
import type { QuranVerse } from '@/types/quran';
import type { RadioAudio } from './RadioPlayer';

class FakeAudio extends EventTarget implements RadioAudio {
    src = '';
    volume = 1;
    preload = '';
    play = vi.fn(() => Promise.resolve());
    pause = vi.fn();
    load = vi.fn();
    removeAttribute() {
        this.src = '';
    }
}
function playerFixture(pages = [1, 1, 2]) {
    vi.useFakeTimers();
    const verses: QuranVerse[] = pages.map((page, index) => ({
        id: index + 1,
        page,
        juz: 1,
        hizbQuarter: 1,
        sajda: false,
        startsJuz: false,
        startsHizbQuarter: false,
        surah: 1,
        surahName: 'اختبار',
        ayah: index + 1,
        text: 'نص اختبار',
        searchText: 'نص اختبار',
        audio: `https://audio.example/${index + 1}.mp3`,
    }));
    const audio: FakeAudio[] = [];
    const onVerse = vi.fn();
    const status = vi.fn();
    const player = new QuranPlayer(
        verses,
        () => {
            const item = new FakeAudio();
            audio.push(item);
            return item;
        },
        onVerse,
        status,
    );
    return { player, audio, onVerse, status };
}
afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
});

it('advances verse by verse then turns the page with paper audio before the next verse', () => {
    const { player, audio, onVerse } = playerFixture();
    player.play(1);

    audio[0].dispatchEvent(new Event('ended'));
    expect(audio[1].src).toBe('https://audio.example/2.mp3');
    audio[1].dispatchEvent(new Event('ended'));

    expect(onVerse).toHaveBeenLastCalledWith(
        expect.objectContaining({ id: 3, page: 2 }),
        true,
    );
    expect(audio[2].src).toBe('/audio/page-turn.wav');
    audio[2].dispatchEvent(new Event('ended'));
    expect(audio[3].src).toBe('https://audio.example/3.mp3');
});

it('continues recitation if the optional paper sound fails', () => {
    const { player, audio } = playerFixture([1, 2]);
    player.play(1);

    audio[0].dispatchEvent(new Event('ended'));
    audio[1].dispatchEvent(new Event('error'));

    expect(audio[2].src).toBe('https://audio.example/2.mp3');
});

it('stops at the end of the Quran without turning beyond the last page', () => {
    const { player, audio, status, onVerse } = playerFixture([604]);
    player.play(1);

    audio[0].dispatchEvent(new Event('ended'));

    expect(status).toHaveBeenLastCalledWith('stopped');
    expect(audio).toHaveLength(1);
    expect(onVerse).toHaveBeenCalledOnce();
});

it('never skips a failed verse and releases a timed-out connection', () => {
    const { player, audio, status, onVerse } = playerFixture();
    player.play(2);

    vi.advanceTimersByTime(20000);

    expect(status).toHaveBeenLastCalledWith('error');
    expect(audio).toHaveLength(1);
    expect(audio[0].src).toBe('');
    expect(onVerse).toHaveBeenCalledOnce();
});

it('restarts the current verse after adhan and cancels resume if stopped', () => {
    const { player, audio, status } = playerFixture();
    player.play(2);

    player.setInterrupted(true);
    expect(status).toHaveBeenLastCalledWith('interrupted');
    player.setInterrupted(false);
    expect(audio[1].src).toBe('https://audio.example/2.mp3');
    player.setInterrupted(true);
    player.stop();
    player.setInterrupted(false);

    expect(audio).toHaveLength(2);
    expect(status).toHaveBeenLastCalledWith('stopped');
});

it('ignores old ended events after the listener selects a different verse', () => {
    const { player, audio, onVerse } = playerFixture();
    player.play(1);
    const previous = audio[0];
    player.play(3);

    previous.dispatchEvent(new Event('ended'));

    expect(onVerse).toHaveBeenLastCalledWith(
        expect.objectContaining({ id: 3 }),
        false,
    );
    expect(audio).toHaveLength(2);
});

it('releases audio and timers on navigation away', () => {
    const { player, audio, status } = playerFixture();
    player.play(1);
    const calls = status.mock.calls.length;

    player.dispose();
    audio[0].dispatchEvent(new Event('ended'));
    vi.runAllTimers();

    expect(audio[0].src).toBe('');
    expect(status).toHaveBeenCalledTimes(calls);
    expect(audio).toHaveLength(1);
});
