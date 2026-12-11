import { expect, it, vi } from 'vitest';
import { PrayerEventDelivery, type PrayerEvent } from './prayerEvents';

const now = Date.parse('2026-12-11T03:00:00Z');
const event: PrayerEvent = {
    id: 'adhan.2026-12-11.Fajr',
    kind: 'adhan',
    prayer: 'Fajr',
    at: '2026-12-11T03:00:00Z',
};
const enabled = {
    adhanEnabled: true,
    iqamaEnabled: true,
    notificationsEnabled: true,
};

function setup(storage = new Map<string, string>()) {
    const callbacks = {
        playAdhan: vi.fn(),
        showIqama: vi.fn(),
        notify: vi.fn(async () => true),
        onNotificationError: vi.fn(),
    };
    const delivery = new PrayerEventDelivery(
        {
            getItem: (key) => storage.get(key) ?? null,
            setItem: (key, value) => {
                storage.set(key, value);
            },
        },
        callbacks,
    );
    return { delivery, callbacks, storage };
}

it('plays adhan even when the notification service throws', async () => {
    const { delivery, callbacks } = setup();
    callbacks.notify.mockRejectedValueOnce(new Error('denied'));
    delivery.tick([event], enabled, now);
    await vi.waitFor(() =>
        expect(callbacks.onNotificationError).toHaveBeenCalledOnce(),
    );
    expect(callbacks.playAdhan).toHaveBeenCalledOnce();
});

it('sends prayer notifications when adhan sound is disabled', async () => {
    const { delivery, callbacks } = setup();
    delivery.tick([event], { ...enabled, adhanEnabled: false }, now);
    await vi.waitFor(() => expect(callbacks.notify).toHaveBeenCalledOnce());
    expect(callbacks.playAdhan).not.toHaveBeenCalled();
});

it('plays sound when notifications are disabled', () => {
    const { delivery, callbacks } = setup();
    delivery.tick([event], { ...enabled, notificationsEnabled: false }, now);
    expect(callbacks.playAdhan).toHaveBeenCalledOnce();
    expect(callbacks.notify).not.toHaveBeenCalled();
});

it('does not replay accepted channels after a rerender or reload', async () => {
    const first = setup();
    first.delivery.tick([event], enabled, now);
    await vi.waitFor(() => expect(first.storage.size).toBe(2));
    const second = setup(first.storage);
    second.delivery.tick([event], enabled, now + 1000);
    expect(second.callbacks.playAdhan).not.toHaveBeenCalled();
    expect(second.callbacks.notify).not.toHaveBeenCalled();
});

it('retries failed notifications without replaying the adhan', async () => {
    const { delivery, callbacks } = setup();
    callbacks.notify.mockRejectedValueOnce(new Error('unavailable'));
    delivery.tick([event], enabled, now);
    await vi.waitFor(() =>
        expect(callbacks.onNotificationError).toHaveBeenCalledOnce(),
    );
    delivery.tick([event], enabled, now + 15000);
    await vi.waitFor(() => expect(callbacks.notify).toHaveBeenCalledTimes(2));
    expect(callbacks.playAdhan).toHaveBeenCalledOnce();
});

it('ignores future and old events after sleep, but catches a recent due event', () => {
    const { delivery, callbacks } = setup();
    delivery.tick([event], enabled, now - 1);
    delivery.tick([event], enabled, now + 90001);
    expect(callbacks.playAdhan).not.toHaveBeenCalled();
    delivery.tick([event], enabled, now + 40000);
    expect(callbacks.playAdhan).toHaveBeenCalledOnce();
});

it('shows iqama without playing another adhan', async () => {
    const { delivery, callbacks } = setup();
    delivery.tick(
        [{ ...event, kind: 'iqama', id: 'iqama.2026-12-11.Fajr' }],
        enabled,
        now,
    );
    await vi.waitFor(() => expect(callbacks.notify).toHaveBeenCalledOnce());
    expect(callbacks.showIqama).toHaveBeenCalledWith('Fajr');
    expect(callbacks.playAdhan).not.toHaveBeenCalled();
});

it('keeps session deduplication when local storage is denied', () => {
    const callbacks = setup().callbacks;
    const delivery = new PrayerEventDelivery(
        {
            getItem: () => {
                throw new Error('denied');
            },
            setItem: () => {
                throw new Error('denied');
            },
        },
        callbacks,
    );
    delivery.tick([event], { ...enabled, notificationsEnabled: false }, now);
    delivery.tick(
        [event],
        { ...enabled, notificationsEnabled: false },
        now + 1000,
    );
    expect(callbacks.playAdhan).toHaveBeenCalledOnce();
});
