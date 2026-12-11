import { afterEach, expect, it, vi } from 'vitest';
import { RadioPlayer, type RadioAudio } from './RadioPlayer';
import type { RadioStatus } from './radio';
import { attachRadioHls } from './radioHls';

vi.mock('./radioHls', () => ({ attachRadioHls: vi.fn() }));

class FakeAudio extends EventTarget implements RadioAudio {
    src = '';
    canPlayType = () => '';
    volume = 1;
    preload = '';
    play = vi.fn(() => Promise.resolve());
    pause = vi.fn();
    load = vi.fn();
    removeAttribute(name: string): void {
        if (name === 'src') this.src = '';
    }
}

function createPlayer() {
    vi.useFakeTimers();
    const connections: FakeAudio[] = [];
    const statuses: RadioStatus[] = [];
    const player = new RadioPlayer(
        'https://radio.example/live',
        () => {
            const audio = new FakeAudio();
            connections.push(audio);
            return audio;
        },
        (status) => statuses.push(status),
    );
    return { player, connections, statuses };
}

afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
    vi.clearAllTimers();
    vi.useRealTimers();
});

it('connects only after a listener requests playback and reports live only after playing', () => {
    const { player, connections, statuses } = createPlayer();
    expect(connections).toHaveLength(0);

    player.toggle();

    expect(statuses.at(-1)).toBe('loading');
    expect(connections[0].src).toBe('https://radio.example/live');
    connections[0].dispatchEvent(new Event('playing'));
    expect(statuses.at(-1)).toBe('playing');
});

it('releases the connection on stop and ignores late events from it', () => {
    const { player, connections, statuses } = createPlayer();
    player.toggle();
    const audio = connections[0];

    player.stop();
    audio.dispatchEvent(new Event('playing'));
    audio.dispatchEvent(new Event('error'));
    vi.runAllTimers();

    expect(audio.pause).toHaveBeenCalledOnce();
    expect(audio.src).toBe('');
    expect(audio.load).toHaveBeenCalledOnce();
    expect(statuses.at(-1)).toBe('stopped');
    expect(connections).toHaveLength(1);
});

it('retries a failed connection twice then permits an explicit fresh attempt', () => {
    const { player, connections, statuses } = createPlayer();
    player.toggle();

    connections[0].dispatchEvent(new Event('error'));
    expect(statuses.at(-1)).toBe('reconnecting');
    vi.advanceTimersByTime(1500);
    connections[1].dispatchEvent(new Event('error'));
    vi.advanceTimersByTime(3000);
    connections[2].dispatchEvent(new Event('error'));
    vi.runAllTimers();

    expect(statuses.at(-1)).toBe('error');
    expect(connections).toHaveLength(3);
    player.toggle();
    expect(connections).toHaveLength(4);
    expect(statuses.at(-1)).toBe('loading');
});

it('does not extend a stalled connection deadline on repeated buffering events', () => {
    const { player, connections, statuses } = createPlayer();
    player.toggle();
    vi.advanceTimersByTime(19000);

    connections[0].dispatchEvent(new Event('waiting'));
    connections[0].dispatchEvent(new Event('stalled'));
    vi.advanceTimersByTime(1000);

    expect(statuses.at(-1)).toBe('reconnecting');
    expect(connections[0].src).toBe('');
});

it('clears the startup deadline on live playback and times out later buffering', () => {
    const { player, connections, statuses } = createPlayer();
    player.toggle();
    connections[0].dispatchEvent(new Event('playing'));

    vi.advanceTimersByTime(60000);
    expect(statuses.at(-1)).toBe('playing');
    connections[0].dispatchEvent(new Event('waiting'));
    vi.advanceTimersByTime(20000);

    expect(statuses.at(-1)).toBe('reconnecting');
});

it('reconnects at the live edge after adhan and keeps the selected volume', () => {
    const { player, connections, statuses } = createPlayer();
    player.setVolume(0.3);
    player.toggle();
    connections[0].dispatchEvent(new Event('playing'));

    player.setInterrupted(true);
    expect(statuses.at(-1)).toBe('interrupted');
    expect(connections[0].src).toBe('');
    player.setInterrupted(false);

    expect(connections).toHaveLength(2);
    expect(connections[1].volume).toBe(0.3);
    expect(statuses.at(-1)).toBe('loading');
});

it('does not resume after the listener stops during adhan', () => {
    const { player, connections, statuses } = createPlayer();
    player.toggle();
    player.setInterrupted(true);

    player.toggle();
    player.setInterrupted(false);
    vi.runAllTimers();

    expect(connections).toHaveLength(1);
    expect(statuses.at(-1)).toBe('stopped');
});

it('defers a playback request made during adhan until adhan finishes', () => {
    const { player, connections, statuses } = createPlayer();
    player.setInterrupted(true);

    player.toggle();

    expect(connections).toHaveLength(0);
    expect(statuses.at(-1)).toBe('interrupted');
    player.setInterrupted(false);
    expect(connections).toHaveLength(1);
});

it('reconnects when internet returns only if playback is still requested', () => {
    const { player, connections, statuses } = createPlayer();
    player.setOnline(false);
    player.toggle();
    expect(statuses.at(-1)).toBe('offline');
    expect(connections).toHaveLength(0);

    player.setOnline(true);
    expect(connections).toHaveLength(1);
    player.setOnline(false);
    expect(connections[0].src).toBe('');
    player.stop();
    player.setOnline(true);

    expect(connections).toHaveLength(1);
    expect(statuses.at(-1)).toBe('stopped');
});

it('cancels a scheduled retry when stopped', () => {
    const { player, connections, statuses } = createPlayer();
    player.toggle();
    connections[0].dispatchEvent(new Event('ended'));

    player.stop();
    vi.runAllTimers();

    expect(connections).toHaveLength(1);
    expect(statuses.at(-1)).toBe('stopped');
});

it('reports denied playback without retrying automatically', async () => {
    vi.useFakeTimers();
    const audio = new FakeAudio();
    const denied = new Error('Permission denied');
    denied.name = 'NotAllowedError';
    audio.play.mockRejectedValue(denied);
    const status = vi.fn();
    const player = new RadioPlayer(
        'https://radio.example/live',
        () => audio,
        status,
    );

    player.toggle();
    await Promise.resolve();
    vi.runAllTimers();

    expect(status).toHaveBeenLastCalledWith('blocked');
    expect(audio.play).toHaveBeenCalledOnce();
    expect(audio.src).toBe('');
});

it('ignores an old rejected play promise after starting a newer connection', async () => {
    vi.useFakeTimers();
    const oldAudio = new FakeAudio();
    let rejectOld: (reason: Error) => void = () => {};
    oldAudio.play.mockReturnValue(
        new Promise<void>((_, reject) => {
            rejectOld = reject;
        }),
    );
    const currentAudio = new FakeAudio();
    const factory = vi
        .fn()
        .mockReturnValueOnce(oldAudio)
        .mockReturnValueOnce(currentAudio);
    const status = vi.fn();
    const player = new RadioPlayer(
        'https://radio.example/live',
        factory,
        status,
    );
    player.toggle();
    player.stop();
    player.toggle();
    currentAudio.dispatchEvent(new Event('playing'));

    rejectOld(new Error('Aborted'));
    await Promise.resolve();

    expect(status).toHaveBeenLastCalledWith('playing');
    expect(currentAudio.pause).not.toHaveBeenCalled();
});

it('releases timers and ignores media events after the player is disposed', () => {
    const { player, connections, statuses } = createPlayer();
    player.toggle();
    const previousStatuses = [...statuses];

    player.dispose();
    connections[0].dispatchEvent(new Event('error'));
    player.toggle();
    player.setOnline(false);
    player.setInterrupted(true);
    vi.runAllTimers();

    expect(statuses).toEqual(previousStatuses);
    expect(connections[0].src).toBe('');
    expect(connections).toHaveLength(1);
});

it('updates active audio volume and preserves mute across reconnections', () => {
    const { player, connections } = createPlayer();
    player.toggle();

    player.setVolume(0);
    expect(connections[0].volume).toBe(0);
    connections[0].dispatchEvent(new Event('error'));
    vi.advanceTimersByTime(1500);

    expect(connections[1].volume).toBe(0);
    player.setVolume(Number.NaN);
    expect(connections[1].volume).toBe(0);
    player.setVolume(2);
    expect(connections[1].volume).toBe(1);
});

it('switches stations without overlapping audio and preserves volume', () => {
    const { player, connections, statuses } = createPlayer();
    player.setVolume(0.3);
    player.toggle();
    const previous = connections[0];
    player.selectStream('https://radio.example/second');
    expect(previous.pause).toHaveBeenCalledOnce();
    expect(previous.src).toBe('');
    expect(connections[1].src).toBe('https://radio.example/second');
    expect(connections[1].volume).toBe(0.3);
    previous.dispatchEvent(new Event('playing'));
    expect(statuses.at(-1)).toBe('loading');
});

it('keeps a newly selected station interrupted until recitation ends', () => {
    const { player, connections, statuses } = createPlayer();
    player.setInterrupted(true);
    player.selectStream('https://radio.example/second');
    expect(connections).toHaveLength(0);
    expect(statuses.at(-1)).toBe('interrupted');
    player.setInterrupted(false);
    expect(connections[0].src).toBe('https://radio.example/second');
});

it('disposes an HLS connection that finishes attaching after a station switch', async () => {
    vi.stubGlobal('HTMLMediaElement', FakeAudio);
    let complete!: (cleanup: () => void) => void;
    vi.mocked(attachRadioHls).mockImplementationOnce(
        () =>
            new Promise((resolve) => {
                complete = resolve;
            }),
    );
    const { player, connections } = createPlayer();
    player.selectStream('https://radio.example/live.m3u8');
    player.selectStream('https://radio.example/second');
    const cleanup = vi.fn();
    complete(cleanup);
    await Promise.resolve();
    expect(cleanup).toHaveBeenCalledOnce();
    expect(connections[0].play).not.toHaveBeenCalled();
    expect(connections[1].play).toHaveBeenCalledOnce();
});

it('destroys the active HLS connection on stop', async () => {
    vi.stubGlobal('HTMLMediaElement', FakeAudio);
    const cleanup = vi.fn();
    vi.mocked(attachRadioHls).mockResolvedValueOnce(cleanup);
    const { player, connections } = createPlayer();
    player.selectStream('https://radio.example/live.m3u8');
    await Promise.resolve();
    expect(connections[0].play).toHaveBeenCalledOnce();
    player.stop();
    expect(cleanup).toHaveBeenCalledOnce();
});
