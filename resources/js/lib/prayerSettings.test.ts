import { expect, it } from 'vitest';
import { normalizePrayerSettings, parseCoordinates } from './prayerSettings';
import { LatestSettingsWriter } from './LatestSettingsWriter';

it('rejects empty or invalid coordinates while allowing zero', () => {
    expect(parseCoordinates('', '')).toBeNull();
    expect(parseCoordinates('91', '20')).toBeNull();
    expect(parseCoordinates('0', '0')).toEqual({ latitude: 0, longitude: 0 });
});

it('normalizes damaged saved settings without inventing a location', () => {
    expect(
        normalizePrayerSettings({ location: { latitude: 200, longitude: 30 } })
            .location,
    ).toBeNull();
    expect(normalizePrayerSettings(null).onboardingCompleted).toBe(false);
});

it('coalesces settings and serializes changes made during a write', async () => {
    const calls: [string, number][] = [];
    let release!: () => void;
    const writer = new LatestSettingsWriter<string>(
        async (value, revision) => {
            calls.push([value, revision]);
            if (value === 'latest')
                await new Promise<void>((resolve) => {
                    release = resolve;
                });
        },
        5,
        () => {},
    );
    writer.schedule('old');
    writer.schedule('latest');
    const pending = writer.flush();
    writer.schedule('newest');
    release();
    await pending;
    writer.dispose();
    expect(calls).toEqual([
        ['latest', 6],
        ['newest', 7],
    ]);
});

it('retains failed writes for retry', async () => {
    let attempts = 0;
    const writer = new LatestSettingsWriter<string>(
        async () => {
            if (++attempts === 1) throw new Error('offline');
        },
        0,
        () => {},
    );
    writer.schedule('saved location');
    await expect(writer.flush()).rejects.toThrow('offline');
    await writer.flush();
    writer.dispose();
    expect(attempts).toBe(2);
});
