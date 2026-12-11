import { afterEach, expect, it, vi } from 'vitest';
import {
    notificationPermission,
    requestSystemPermission,
    showBrowserNotification,
} from './systemNotifications';

class FakeNotification extends EventTarget {
    static permission: NotificationPermission = 'granted';
    static requestPermission = vi.fn(
        async () => 'granted' as NotificationPermission,
    );
    static latest: FakeNotification;
    close = vi.fn();
    constructor(
        public title: string,
        public options: NotificationOptions,
    ) {
        super();
        FakeNotification.latest = this;
    }
}

function setup() {
    vi.useFakeTimers();
    vi.stubGlobal('Notification', FakeNotification);
    vi.stubGlobal('document', { querySelector: () => null });
    vi.stubGlobal('window', {
        isSecureContext: true,
        setTimeout,
        clearTimeout,
        focus: vi.fn(),
    });
    FakeNotification.permission = 'granted';
}

afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.clearAllMocks();
});

it('reports denied permission rather than claiming alerts are enabled', async () => {
    setup();
    FakeNotification.permission = 'denied';
    expect(notificationPermission()).toBe('denied');
    await expect(requestSystemPermission()).resolves.toBe('denied');
    expect(FakeNotification.requestPermission).not.toHaveBeenCalled();
    await expect(
        showBrowserNotification('test', 'body', 'test.1'),
    ).rejects.toThrow('محظور');
});

it('reports unsupported notifications on an insecure origin', () => {
    setup();
    vi.stubGlobal('window', { isSecureContext: false });
    expect(notificationPermission()).toBe('unsupported');
});

it('requests permission only after an explicit call', async () => {
    setup();
    FakeNotification.permission = 'default';
    expect(notificationPermission()).toBe('default');
    expect(FakeNotification.requestPermission).not.toHaveBeenCalled();
    await expect(requestSystemPermission()).resolves.toBe('granted');
    expect(FakeNotification.requestPermission).toHaveBeenCalledOnce();
});

it('sends an RTL system notification independently of audio and handles OS failure', async () => {
    setup();
    const result = showBrowserNotification('حان موعد الصلاة', 'وَنَس', 'test.1');
    const assertion = expect(result).rejects.toThrow('تعذر إظهار');
    expect(FakeNotification.latest.options).toMatchObject({
        dir: 'rtl',
        tag: 'test.1',
        silent: true,
    });
    FakeNotification.latest.dispatchEvent(new Event('error'));
    await assertion;
});

it('resolves a system notification and focuses the app when clicked', async () => {
    setup();
    const result = showBrowserNotification('test', 'body', 'test.2');
    FakeNotification.latest.dispatchEvent(new Event('show'));
    await expect(result).resolves.toBe(true);
    FakeNotification.latest.dispatchEvent(new Event('click'));
    expect(window.focus).toHaveBeenCalledOnce();
    expect(FakeNotification.latest.close).toHaveBeenCalledOnce();
});

it('reports a permission prompt that never returns instead of leaving the button pending forever', async () => {
    setup();
    FakeNotification.permission = 'default';
    FakeNotification.requestPermission.mockImplementationOnce(
        () => new Promise(() => {}),
    );
    const result = requestSystemPermission();
    const assertion = expect(result).rejects.toThrow('لم يصل رد');
    await vi.advanceTimersByTimeAsync(20000);
    await assertion;
});
