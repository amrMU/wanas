export type SystemPermission =
    | NotificationPermission
    | 'unsupported'
    | 'native';
const notifications = new Set<Notification>();

export function notificationPermission(): SystemPermission {
    if (isDesktopRuntime()) return 'native';
    if (typeof Notification === 'undefined' || !window.isSecureContext)
        return 'unsupported';
    return Notification.permission;
}

export function isDesktopRuntime(): boolean {
    return (
        typeof document !== 'undefined' &&
        document
            .querySelector('meta[name="wanas-runtime"]')
            ?.getAttribute('content') === 'desktop'
    );
}

export async function requestSystemPermission(): Promise<SystemPermission> {
    const current = notificationPermission();
    if (current !== 'default') return current;
    let timeout: number | undefined;
    try {
        return await Promise.race([
            Notification.requestPermission(),
            new Promise<never>((_resolve, reject) => {
                timeout = window.setTimeout(
                    () =>
                        reject(
                            new Error(
                                'لم يصل رد إذن الإشعارات. اسمح بها من إعدادات الموقع في المتصفح، ثم أعد الاختبار.',
                            ),
                        ),
                    20000,
                );
            }),
        ]);
    } finally {
        if (timeout !== undefined) window.clearTimeout(timeout);
    }
}

export async function showBrowserNotification(
    title: string,
    body: string,
    tag: string,
): Promise<boolean> {
    const permission = notificationPermission();
    if (permission === 'unsupported')
        throw new Error(
            'إشعارات النظام غير مدعومة هنا. استخدم HTTPS أو localhost ومتصفحًا يدعم الإشعارات.',
        );
    if (permission !== 'granted')
        throw new Error(
            permission === 'denied'
                ? 'إذن الإشعارات محظور. اسمح بإشعارات وَنَس من إعدادات الموقع والمتصفح والنظام.'
                : 'اسمح بإشعارات الموقع من زر تفعيل الإشعارات أولًا.',
        );
    const notification = new Notification(title, {
        body,
        tag,
        dir: 'rtl',
        silent: true,
    });
    notifications.add(notification);
    const release = () => notifications.delete(notification);
    notification.addEventListener('close', release, { once: true });
    notification.addEventListener(
        'click',
        () => {
            window.focus();
            notification.close();
            release();
        },
        { once: true },
    );
    return new Promise((resolve, reject) => {
        const timeout = window.setTimeout(() => {
            release();
            resolve(true);
        }, 5000);
        notification.addEventListener(
            'show',
            () => {
                window.clearTimeout(timeout);
                resolve(true);
            },
            { once: true },
        );
        notification.addEventListener(
            'error',
            () => {
                window.clearTimeout(timeout);
                release();
                reject(
                    new Error(
                        'تعذر إظهار إشعار النظام. راجع أذونات المتصفح وإعدادات الإشعارات وعدم الإزعاج.',
                    ),
                );
            },
            { once: true },
        );
    });
}
