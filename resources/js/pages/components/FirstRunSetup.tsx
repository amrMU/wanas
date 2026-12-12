import { Link } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { usePrayerSettings } from '@/contexts/PrayerSettingsContext';
import { useAdhan } from '@/contexts/AdhanContext';
import { settings as settingsRoute } from '@/routes';

export default function FirstRunSetup() {
    const {
        settings,
        updateSettings,
        flushSettings,
        locate,
        locating,
        saving,
        locationError,
        settingsError,
    } = usePrayerSettings();
    const {
        requestNotificationPermission,
        testNotification,
        notificationError,
        notificationStatus,
    } = useAdhan();
    const [dismissed, setDismissed] = useState(false);
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const dialogRef = useRef<HTMLDivElement>(null);
    const visible = !settings.onboardingCompleted && !dismissed;

    useEffect(() => {
        if (!visible) return;
        const previous = document.activeElement as HTMLElement | null;
        const app = document.querySelector<HTMLElement>('.wn-app');
        if (app) app.inert = true;
        dialogRef.current?.focus();
        return () => {
            if (app) app.inert = false;
            previous?.focus();
        };
    }, [visible]);

    async function activate() {
        setBusy(true);
        setMessage(null);
        const permissionRequest = requestNotificationPermission();
        const locationRequest = settings.location
            ? Promise.resolve(true)
            : locate();
        try {
            const permission = await permissionRequest;
            const enabled = permission === 'granted' || permission === 'native';
            updateSettings({ notificationsEnabled: enabled });
            if (enabled) await testNotification();
            const saved = await locationRequest;
            await flushSettings();
            setMessage(
                saved
                    ? 'تم اعتماد موقع الصلاة. راجع نتيجة اختبار الإشعار، ثم اضغط «ابدأ استخدام وَنَس».'
                    : 'تعذر تحديد الموقع تلقائيًا. يمكنك البحث عنه أو اختياره على الخريطة من الإعدادات.',
            );
        } catch {
            setMessage(
                'تعذر إكمال الإعداد. يمكنك المتابعة الآن وضبط الموقع والإشعارات من الإعدادات.',
            );
        } finally {
            setBusy(false);
        }
    }

    async function finish() {
        updateSettings({ onboardingCompleted: true });
        await flushSettings();
    }

    if (!visible) return null;
    return (
        <div className="wn-setup-backdrop">
            <div
                className="wn-setup-dialog"
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="wn-setup-title"
                tabIndex={-1}
                onKeyDown={(event) => {
                    if (event.key !== 'Tab') return;
                    const controls =
                        dialogRef.current?.querySelectorAll<HTMLElement>(
                            'button:not(:disabled), a[href]',
                        );
                    if (!controls?.length) return;
                    const first = controls[0];
                    const last = controls[controls.length - 1];
                    if (
                        event.shiftKey &&
                        (document.activeElement === first ||
                            document.activeElement === dialogRef.current)
                    ) {
                        event.preventDefault();
                        last.focus();
                    } else if (
                        !event.shiftKey &&
                        document.activeElement === last
                    ) {
                        event.preventDefault();
                        first.focus();
                    }
                }}
            >
                <span className="wn-logo">
                    <i className="bi bi-moon-stars" aria-hidden="true" />
                </span>
                <span className="wn-caption">إعداد أول تشغيل</span>
                <h1 id="wn-setup-title">أهلًا بك في وَنَس</h1>
                <p>
                    حدّد موقع الصلاة واسمح بإشعارات النظام، عشان توصلك تنبيهات
                    الأذان والإقامة في مواعيدها.
                </p>
                <div className="wn-setup-check">
                    <i
                        className={`bi ${settings.location ? 'bi-check-circle-fill' : 'bi-geo-alt'}`}
                        aria-hidden="true"
                    />
                    <div>
                        <strong>
                            {settings.location
                                ? 'موقع الصلاة معتمد'
                                : 'موقع الصلاة لم يُحدّد بعد'}
                        </strong>
                        <span>
                            {settings.location
                                ? (settings.location.displayName ??
                                  'الإحداثيات محفوظة؛ اسم المكان ليس شرطًا لحساب المواقيت.')
                                : 'هنطلب إذن الجهاز. تقدر تختار المكان يدويًا لو التحديد التلقائي مش متاح.'}
                        </span>
                    </div>
                </div>
                <div className="wn-setup-check">
                    <i
                        className={`bi ${settings.notificationsEnabled ? 'bi-bell-fill' : 'bi-bell'}`}
                        aria-hidden="true"
                    />
                    <div>
                        <strong>
                            {settings.notificationsEnabled
                                ? 'تنبيهات الصلاة مطلوبة — إذن النظام غير مؤكّد'
                                : 'إشعارات النظام'}
                        </strong>
                        <span>
                            إظهار التنبيه يحتاج أيضًا إلى السماح لوَنَس من إعدادات
                            نظام التشغيل.
                        </span>
                    </div>
                </div>
                <p className="wn-caption">
                    الموقع المعتمد محفوظ على جهازك. تُرسل الإحداثيات لمزوّد
                    المواقيت وOpenStreetMap لجلب المواقيت واسم المكان فقط.
                </p>
                {notificationStatus && (
                    <div
                        className="wn-operation-feedback is-success"
                        role="status"
                    >
                        <i
                            aria-hidden="true"
                            className="bi bi-check-circle-fill"
                        />
                        <span>{notificationStatus}</span>
                    </div>
                )}
                {(locationError || settingsError || notificationError) && (
                    <div className="alert alert-warning" role="alert">
                        {locationError && <p>{locationError}</p>}
                        {settingsError && <p>{settingsError}</p>}
                        {notificationError && <p>{notificationError}</p>}
                    </div>
                )}
                {message && (
                    <p role="status" className="wn-caption">
                        {message}
                    </p>
                )}
                <button
                    type="button"
                    className="btn wn-btn"
                    disabled={busy || locating || saving}
                    onClick={() => void activate()}
                >
                    {busy || locating
                        ? 'جارٍ طلب الأذونات والإعداد…'
                        : 'تفعيل الموقع والإشعارات'}
                </button>
                <div className="wn-setup-actions">
                    <Link
                        className="btn wn-btn-outline"
                        href={settingsRoute()}
                        onClick={() => setDismissed(true)}
                    >
                        اختيار الموقع يدويًا
                    </Link>
                    <button
                        type="button"
                        className="btn wn-btn-outline"
                        disabled={saving}
                        onClick={() => void finish()}
                    >
                        {settings.location
                            ? 'ابدأ استخدام وَنَس'
                            : 'المتابعة بدون تحديد الموقع الآن'}
                    </button>
                </div>
            </div>
        </div>
    );
}
