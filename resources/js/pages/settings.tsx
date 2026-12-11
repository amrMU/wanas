import { Head } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { useAdhan } from '@/contexts/AdhanContext';
import { usePrayerSettings } from '@/contexts/PrayerSettingsContext';
import { mainPrayers, prayerNames } from '@/lib/prayers';
import { parseCoordinates } from '@/lib/prayerSettings';
import type { LocationSearchResult, PrayerSettings } from '@/types/prayer';
import LocationPickerMap from './components/LocationPickerMap';
import LocationSearch from './components/LocationSearch';
import PageTopbar from './components/PageTopbar';

const calculationMethods = [
    { id: 5, label: 'الهيئة المصرية العامة للمساحة' },
    { id: 4, label: 'أم القرى – مكة المكرمة' },
    { id: 3, label: 'رابطة العالم الإسلامي' },
    { id: 2, label: 'الجمعية الإسلامية لأمريكا الشمالية' },
];

export default function Settings() {
    const {
        settings,
        updateSettings: updatePrayerSettings,
        flushSettings,
        saving,
        settingsError,
        locate,
        setCoordinates,
        locating,
        locationError,
    } = usePrayerSettings();
    const {
        isPlaying,
        playbackStage,
        playbackError,
        testAdhan,
        testDua,
        testIqama,
        stopPlayback,
        requestNotificationPermission,
        testNotification,
        notificationPermission,
        notificationError,
        notificationStatus,
        scheduleError,
    } = useAdhan();
    const [saved, setSaved] = useState(false);
    const [saveFeedback, setSaveFeedback] = useState<{
        success: boolean;
        message: string;
    } | null>(null);
    const feedbackRef = useRef<HTMLDivElement>(null);

    function reportSave(success: boolean, message?: string) {
        setSaved(success);
        setSaveFeedback({
            success,
            message:
                message ??
                (success
                    ? 'تم حفظ الإعدادات والموقع بنجاح على هذا الجهاز.'
                    : 'لم يتم حفظ الإعدادات. راجع رسالة الخطأ وحاول مرة أخرى.'),
        });
    }

    useEffect(() => {
        if (!saveFeedback) return;
        // Scroll the actual workspace after the feedback has rendered. Scrolling
        // the message itself to the top places it behind the sticky page header.
        const workspace =
            feedbackRef.current?.closest<HTMLElement>('.wn-workspace');
        const behavior = window.matchMedia('(prefers-reduced-motion: reduce)')
            .matches
            ? 'instant'
            : 'smooth';
        if (workspace) workspace.scrollTo({ top: 0, behavior });
        else window.scrollTo({ top: 0, behavior });
    }, [saveFeedback]);
    const [notificationBusy, setNotificationBusy] = useState(false);
    const [manualLatitude, setManualLatitude] = useState('');
    const [manualLongitude, setManualLongitude] = useState('');
    const [coordinateError, setCoordinateError] = useState<string | null>(null);

    useEffect(() => {
        if (settings.location) {
            setManualLatitude(String(settings.location.latitude));
            setManualLongitude(String(settings.location.longitude));
        }
    }, [settings.location]);

    function updateSettings(update: Partial<PrayerSettings>) {
        updatePrayerSettings(update);
        setSaved(false);
        setSaveFeedback(null);
    }

    async function saveManualCoordinates(): Promise<boolean> {
        setSaveFeedback(null);
        setSaved(false);
        const coordinates = parseCoordinates(manualLatitude, manualLongitude);
        if (!coordinates) {
            const message =
                'اختر مكانًا على الخريطة أو أدخل خط عرض وطول صالحين.';
            setCoordinateError(message);
            reportSave(false, message);
            return false;
        }
        setCoordinateError(null);
        const success = await setCoordinates(
            coordinates.latitude,
            coordinates.longitude,
        );
        reportSave(success);
        return success;
    }

    async function saveAllSettings() {
        setSaveFeedback(null);
        setSaved(false);
        const coordinates = parseCoordinates(manualLatitude, manualLongitude);
        const changed =
            coordinates &&
            (!settings.location ||
                coordinates.latitude !== settings.location.latitude ||
                coordinates.longitude !== settings.location.longitude);
        if (changed) await saveManualCoordinates();
        else if (
            (manualLatitude.trim() || manualLongitude.trim()) &&
            !coordinates
        ) {
            const message = 'أدخل خط عرض وطول صالحين قبل الحفظ.';
            setCoordinateError(message);
            reportSave(false, message);
        } else reportSave(await flushSettings());
    }

    function chooseSearchResult(result: LocationSearchResult) {
        setManualLatitude(result.latitude.toFixed(6));
        setManualLongitude(result.longitude.toFixed(6));
        setCoordinateError(null);
        setSaved(false);
        setSaveFeedback(null);
    }

    function updateMapCoordinates(latitude: number, longitude: number) {
        setManualLatitude(latitude.toFixed(6));
        setManualLongitude(longitude.toFixed(6));
        setCoordinateError(null);
        setSaved(false);
        setSaveFeedback(null);
    }

    async function enableNotifications() {
        setNotificationBusy(true);
        try {
            const permission = await requestNotificationPermission();
            const enabled = permission === 'granted' || permission === 'native';
            updateSettings({ notificationsEnabled: enabled });
            if (enabled) await testNotification();
        } finally {
            setNotificationBusy(false);
        }
    }

    return (
        <>
            <Head title="الإعدادات" />
            <PageTopbar title="الإعدادات" />
            <div className="wn-content">
                <div ref={feedbackRef} className="wn-settings-feedback-anchor">
                    {saveFeedback && (
                        <div
                            key={`${saved}.${saveFeedback.message}`}
                            className={`wn-operation-feedback ${saveFeedback.success ? 'is-success' : 'is-error'}`}
                            role={saveFeedback.success ? 'status' : 'alert'}
                        >
                            <i
                                aria-hidden="true"
                                className={`bi ${saveFeedback.success ? 'bi-check-circle-fill' : 'bi-exclamation-triangle'}`}
                            />
                            <span>
                                {saveFeedback.message}
                                {!saveFeedback.success && settingsError
                                    ? ` ${settingsError}`
                                    : ''}
                            </span>
                        </div>
                    )}
                </div>
                <header className="wn-page-heading">
                    <div>
                        <h1>الإعدادات</h1>
                        <div className="wn-muted">
                            خصص الموقع وطريقة الحساب وفواصل الإقامة.
                        </div>
                    </div>
                </header>
                <div className="wn-settings-grid wn-form">
                    <section className="wn-card wn-location-settings">
                        <div className="d-flex align-items-center justify-content-between gap-3 mb-3">
                            <div>
                                <h2 className="wn-title mb-1">الموقع الدقيق</h2>
                                <p className="wn-caption mb-0">
                                    تُحسب المواقيت بالإحداثيات وليس باسم المدينة.
                                </p>
                            </div>
                            <button
                                className="btn wn-btn"
                                disabled={locating}
                                onClick={() => void locate()}
                                type="button"
                            >
                                <i
                                    aria-hidden="true"
                                    className="bi bi-crosshair"
                                ></i>
                                {locating ? 'جارٍ التحديد…' : 'تحديد موقعي'}
                            </button>
                        </div>
                        <p className="wn-caption" role="status">
                            {locating
                                ? 'جارٍ تحديد موقع الجهاز…'
                                : settings.location
                                  ? `موقع الصلاة معتمد · ${settings.location.accuracyMeters === null ? 'اختيار يدوي' : 'قراءة من الجهاز'}`
                                  : 'موقع الصلاة غير معتمد بعد. اختيار الدبوس وحده لا يحفظه.'}
                        </p>
                        {saving && (
                            <p className="wn-caption" role="status">
                                جارٍ حفظ الموقع والإعدادات على الجهاز…
                            </p>
                        )}
                        {settingsError && (
                            <div className="alert alert-warning" role="alert">
                                {settingsError}
                            </div>
                        )}
                        {locationError && (
                            <div className="alert alert-warning" role="alert">
                                {locationError}
                            </div>
                        )}
                        {settings.location ? (
                            <div className="row g-3">
                                <ReadOnlyField
                                    label="الدولة"
                                    value={settings.location.country}
                                />
                                <ReadOnlyField
                                    label="المدينة"
                                    value={settings.location.city}
                                />
                                <ReadOnlyField
                                    label="القرية / الحي"
                                    value={settings.location.district}
                                />
                                <ReadOnlyField
                                    label="الشارع"
                                    value={settings.location.road}
                                />
                                <ReadOnlyField
                                    label="خط العرض"
                                    value={settings.location.latitude.toFixed(
                                        6,
                                    )}
                                />
                                <ReadOnlyField
                                    label="خط الطول"
                                    value={settings.location.longitude.toFixed(
                                        6,
                                    )}
                                />
                                <ReadOnlyField
                                    label="دقة قراءة الجهاز"
                                    value={
                                        settings.location.accuracyMeters ===
                                        null
                                            ? 'إحداثيات مدخلة يدويًا'
                                            : `± ${Math.round(settings.location.accuracyMeters)} متر`
                                    }
                                />
                                {settings.location.displayName && (
                                    <div className="col-12">
                                        <div className="wn-caption mb-1">
                                            العنوان التقريبي من OpenStreetMap
                                        </div>
                                        <div className="wn-resolved-address">
                                            <i
                                                aria-hidden="true"
                                                className="bi bi-geo-alt-fill"
                                            ></i>
                                            {settings.location.displayName}
                                        </div>
                                    </div>
                                )}
                                {settings.location.accuracyMeters !== null &&
                                    settings.location.accuracyMeters > 100 && (
                                        <div className="col-12">
                                            <div
                                                className="alert alert-warning mb-0"
                                                role="alert"
                                            >
                                                قراءة الجهاز تقريبية بنطاق{' '}
                                                {Math.round(
                                                    settings.location
                                                        .accuracyMeters,
                                                )}{' '}
                                                متر. استخدم إحداثيات دقيقة يدويًا
                                                إذا كان الجهاز يعتمد على شبكة
                                                الإنترنت فقط.
                                            </div>
                                        </div>
                                    )}
                            </div>
                        ) : (
                            <div className="wn-location-placeholder">
                                <i aria-hidden="true" className="bi bi-map"></i>
                                <strong>لم يتم حفظ موقع بعد</strong>
                                <span>
                                    سيجمع التطبيق عدة قراءات ويختار الأدق منها.
                                </span>
                            </div>
                        )}
                        <div className="wn-location-picker mt-3">
                            <div className="wn-section-heading mt-0">
                                <div>
                                    <h3 className="wn-title">
                                        ابحث ثم ثبّت الدبوس
                                    </h3>
                                    <p className="wn-caption mb-0">
                                        ابحث باسم القرية أو الحي، ثم حرّك الدبوس
                                        فوق موقعك الفعلي.
                                    </p>
                                </div>
                            </div>
                            <LocationSearch onChoose={chooseSearchResult} />
                            <LocationPickerMap
                                latitude={validCoordinate(
                                    manualLatitude,
                                    -90,
                                    90,
                                )}
                                longitude={validCoordinate(
                                    manualLongitude,
                                    -180,
                                    180,
                                )}
                                onCoordinatesChange={updateMapCoordinates}
                            />
                            <p className="wn-caption mt-2 mb-0">
                                بيانات الخريطة © OpenStreetMap. الاقتراحات أثناء
                                الكتابة من الدليل المحلي؛ البحث الشامل يحدث عند
                                الضغط على الزر. حفظ الإعدادات يعتمد الموقع
                                المختار أيضًا.
                            </p>
                        </div>
                        <div className="wn-manual-coordinates mt-3">
                            <div>
                                <strong>الموقع المختار</strong>
                                <p className="wn-caption mb-0">
                                    هذه مسودة حتى تضغط «اعتماد هذا الموقع» أو
                                    «حفظ الإعدادات».
                                </p>
                            </div>
                            <input
                                aria-label="خط العرض اليدوي"
                                className="form-control"
                                inputMode="decimal"
                                onChange={(event) =>
                                    setManualLatitude(event.target.value)
                                }
                                placeholder="31.018700"
                                value={manualLatitude}
                            />
                            <input
                                aria-label="خط الطول اليدوي"
                                className="form-control"
                                inputMode="decimal"
                                onChange={(event) =>
                                    setManualLongitude(event.target.value)
                                }
                                placeholder="31.441100"
                                value={manualLongitude}
                            />
                            <button
                                className="btn wn-btn-outline"
                                disabled={locating}
                                onClick={() => void saveManualCoordinates()}
                                type="button"
                            >
                                {locating
                                    ? 'جارٍ الاعتماد…'
                                    : 'اعتماد هذا الموقع'}
                            </button>
                        </div>
                        {coordinateError && (
                            <div className="text-danger wn-caption mt-2">
                                {coordinateError}
                            </div>
                        )}
                    </section>

                    <section className="wn-card">
                        <h2 className="wn-title mb-3">طريقة حساب المواقيت</h2>
                        <label className="form-label" htmlFor="method">
                            الجهة المعتمدة
                        </label>
                        <select
                            className="form-select"
                            id="method"
                            onChange={(event) =>
                                updateSettings({
                                    method: Number(event.target.value),
                                })
                            }
                            value={settings.method}
                        >
                            {calculationMethods.map((method) => (
                                <option key={method.id} value={method.id}>
                                    {method.label}
                                </option>
                            ))}
                        </select>
                        <p className="wn-caption mt-3 mb-0">
                            الافتراضي في مصر هو الهيئة المصرية العامة للمساحة.
                        </p>
                    </section>

                    <section className="wn-card">
                        <h2 className="wn-title mb-3">تصحيح وقت الأذان</h2>
                        <p className="wn-caption">
                            أضف أو اطرح دقائق لمطابقة تقويم الجهة الرسمية أو
                            مسجدك. يُطبق التصحيح على العرض والعدّاد والأذان.
                        </p>
                        <div className="row g-3">
                            {mainPrayers.map((name) => (
                                <div className="col-6" key={name}>
                                    <label
                                        className="form-label"
                                        htmlFor={`adjustment-${name}`}
                                    >
                                        {prayerNames[name]} (دقيقة)
                                    </label>
                                    <input
                                        className="form-control"
                                        id={`adjustment-${name}`}
                                        max={30}
                                        min={-30}
                                        onChange={(event) =>
                                            updateSettings({
                                                prayerAdjustments: {
                                                    ...settings.prayerAdjustments,
                                                    [name]: Number(
                                                        event.target.value,
                                                    ),
                                                },
                                            })
                                        }
                                        type="number"
                                        value={settings.prayerAdjustments[name]}
                                    />
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="wn-card wn-adhan-settings">
                        <h2 className="wn-title mb-3">
                            الأذان والدعاء والتنبيهات
                        </h2>
                        <div className="wn-setting-row">
                            <div>
                                <label
                                    className="fw-bold"
                                    htmlFor="adhan-enabled"
                                >
                                    تشغيل الأذان عند دخول الوقت
                                </label>
                                <div className="wn-caption">
                                    يعمل وفق الوقت المصحح الظاهر في الجدول.
                                </div>
                            </div>
                            <div className="form-check form-switch">
                                <input
                                    checked={settings.adhanEnabled}
                                    className="form-check-input"
                                    id="adhan-enabled"
                                    onChange={(event) =>
                                        updateSettings({
                                            adhanEnabled: event.target.checked,
                                        })
                                    }
                                    type="checkbox"
                                />
                            </div>
                        </div>
                        <div className="wn-setting-row">
                            <div>
                                <label
                                    className="fw-bold"
                                    htmlFor="dua-after-adhan-enabled"
                                >
                                    دعاء ما بعد الأذان
                                </label>
                                <div className="wn-caption">
                                    يُشغّل «اللهم رب هذه الدعوة التامة…» بعد
                                    انتهاء الأذان.
                                </div>
                            </div>
                            <div className="form-check form-switch">
                                <input
                                    checked={settings.duaAfterAdhanEnabled}
                                    className="form-check-input"
                                    id="dua-after-adhan-enabled"
                                    onChange={(event) =>
                                        updateSettings({
                                            duaAfterAdhanEnabled:
                                                event.target.checked,
                                        })
                                    }
                                    type="checkbox"
                                />
                            </div>
                        </div>
                        <div className="wn-setting-row">
                            <div>
                                <label
                                    className="fw-bold"
                                    htmlFor="iqama-enabled"
                                >
                                    تنبيه موعد الإقامة
                                </label>
                                <div className="wn-caption">
                                    إشعار سطح مكتب وتنبيه داخل وَنَس، بدون تشغيل
                                    تسجيل إقامة.
                                </div>
                            </div>
                            <div className="form-check form-switch">
                                <input
                                    checked={settings.iqamaEnabled}
                                    className="form-check-input"
                                    id="iqama-enabled"
                                    onChange={(event) =>
                                        updateSettings({
                                            iqamaEnabled: event.target.checked,
                                        })
                                    }
                                    type="checkbox"
                                />
                            </div>
                        </div>
                        <label
                            className="form-label mt-3"
                            htmlFor="adhan-volume"
                        >
                            مستوى صوت الأذان
                        </label>
                        <input
                            className="form-range"
                            id="adhan-volume"
                            max={1}
                            min={0.1}
                            onChange={(event) =>
                                updateSettings({
                                    adhanVolume: Number(event.target.value),
                                })
                            }
                            step={0.05}
                            type="range"
                            value={settings.adhanVolume}
                        />
                        <div className="d-flex gap-2 mt-3 flex-wrap">
                            <button
                                className="btn wn-btn"
                                onClick={() =>
                                    isPlaying
                                        ? stopPlayback()
                                        : void testAdhan()
                                }
                                type="button"
                            >
                                <i
                                    aria-hidden="true"
                                    className={`bi ${isPlaying ? 'bi-stop-fill' : 'bi-volume-up-fill'}`}
                                ></i>
                                {isPlaying
                                    ? `إيقاف ${playbackStage === 'dua' ? 'الدعاء' : 'الأذان'}`
                                    : 'اختبار الأذان والدعاء'}
                            </button>
                            <button
                                className="btn wn-btn-outline"
                                onClick={() => void testDua()}
                                type="button"
                            >
                                <i
                                    aria-hidden="true"
                                    className="bi bi-volume-up"
                                ></i>
                                اختبار الدعاء
                            </button>
                            <button
                                className="btn wn-btn-outline"
                                onClick={testIqama}
                                type="button"
                            >
                                <i
                                    aria-hidden="true"
                                    className="bi bi-bell-fill"
                                ></i>
                                اختبار تنبيه الإقامة
                            </button>
                            <button
                                className="btn wn-btn-outline"
                                onClick={() => void enableNotifications()}
                                disabled={notificationBusy}
                                aria-busy={notificationBusy}
                                type="button"
                            >
                                <i
                                    aria-hidden="true"
                                    className="bi bi-bell"
                                ></i>
                                {notificationBusy
                                    ? 'جارٍ انتظار الإذن أو نتيجة الاختبار…'
                                    : 'تفعيل واختبار إشعارات سطح المكتب'}
                            </button>
                        </div>
                        <div className="wn-caption mt-3" role="status">
                            إذن الإشعارات:{' '}
                            {notificationPermission === 'native'
                                ? 'من إعدادات نظام التشغيل'
                                : notificationPermission === 'granted'
                                  ? 'مسموح من المتصفح'
                                  : notificationPermission === 'denied'
                                    ? 'محظور'
                                    : notificationPermission === 'unsupported'
                                      ? 'غير مدعوم'
                                      : 'لم يُطلب بعد'}
                            {' · '}
                            {settings.notificationsEnabled
                                ? 'تنبيهات الصلاة مفعلة'
                                : 'تنبيهات الصلاة معطلة'}
                        </div>
                        {settings.notificationsEnabled && (
                            <button
                                className="btn wn-btn-outline mt-2"
                                type="button"
                                onClick={() =>
                                    updateSettings({
                                        notificationsEnabled: false,
                                    })
                                }
                            >
                                إيقاف إشعارات الصلاة
                            </button>
                        )}
                        {notificationStatus && (
                            <div
                                className="wn-operation-feedback is-success mt-3"
                                role="status"
                            >
                                <i
                                    aria-hidden="true"
                                    className="bi bi-check-circle-fill"
                                />
                                <span>{notificationStatus}</span>
                            </div>
                        )}
                        {notificationError && (
                            <div
                                className="alert alert-warning mt-3"
                                role="alert"
                            >
                                {notificationError}
                            </div>
                        )}
                        {scheduleError && (
                            <div
                                className="alert alert-warning mt-3"
                                role="alert"
                            >
                                تعذر تحديث جدول الصلاة: {scheduleError}
                            </div>
                        )}
                        {!settings.location && (
                            <p className="text-warning mt-3">
                                حدّد موقعك أولًا لجدولة الأذان والإقامة.
                            </p>
                        )}
                        <p className="wn-caption mt-3">
                            صوت الأذان وإشعار سطح المكتب إعدادان مستقلان. جرّب
                            كليهما الآن. في Safari قد تحتاج إلى السماح بالتشغيل
                            التلقائي من إعدادات الموقع. إذا كان الإذن مسموحًا ولم
                            يظهر التنبيه، فعّل إشعارات المتصفح من إعدادات النظام
                            وراجع وضع التركيز أو عدم الإزعاج.
                        </p>
                        <p className="wn-caption">
                            {notificationPermission === 'native'
                                ? 'إغلاق النافذة يُبقي وَنَس في شريط النظام للتنبيهات والصوت. الخروج الكامل يوقفه؛ والجهاز النائم أو المغلق لا يشغّل الأذان.'
                                : 'اترك الموقع مفتوحًا لتشغيل الأذان والتنبيهات. إغلاق علامة التبويب يوقفهما، وقد يؤخر المتصفح التنبيه إذا جمّد الصفحة في الخلفية.'}
                        </p>
                        {playbackError && (
                            <div className="alert alert-warning mt-3 mb-0">
                                {playbackError}
                            </div>
                        )}
                        <p className="wn-caption mt-3 mb-0">
                            الأذان: Adam-synagda بترخيص CC0. دعاء ما بعد الأذان:
                            تسجيل عام مرخّص لإعادة الاستخدام. الإقامة تنبيه فقط
                            وليست تسجيلًا صوتيًا.
                        </p>
                    </section>

                    <section className="wn-card">
                        <h2 className="wn-title mb-3">
                            الفاصل بين الأذان والإقامة
                        </h2>
                        <div className="row g-3">
                            {mainPrayers.map((name) => (
                                <div className="col-6" key={name}>
                                    <label
                                        className="form-label"
                                        htmlFor={`iqama-${name}`}
                                    >
                                        {prayerNames[name]} (دقيقة)
                                    </label>
                                    <input
                                        className="form-control"
                                        id={`iqama-${name}`}
                                        max={120}
                                        min={0}
                                        onChange={(event) =>
                                            updateSettings({
                                                iqamaDelays: {
                                                    ...settings.iqamaDelays,
                                                    [name]: Number(
                                                        event.target.value,
                                                    ),
                                                },
                                            })
                                        }
                                        type="number"
                                        value={settings.iqamaDelays[name]}
                                    />
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
                <button
                    className="btn wn-btn mt-3"
                    onClick={() => void saveAllSettings()}
                    disabled={saving || locating}
                    type="button"
                >
                    <i aria-hidden="true" className="bi bi-check2"></i>
                    {saving || locating ? 'جارٍ الحفظ…' : 'حفظ الإعدادات والموقع'}
                </button>
                {settingsError && (
                    <p className="text-warning mt-2" role="alert">
                        {settingsError}
                    </p>
                )}
                {saved && (
                    <span className="wn-save-confirmation" role="status">
                        تم حفظ إعدادات المواقيت على هذا الجهاز.
                    </span>
                )}
            </div>
        </>
    );
}

function validCoordinate(
    value: string,
    minimum: number,
    maximum: number,
): number | null {
    if (!value.trim()) return null;
    const coordinate = Number(value);

    return Number.isFinite(coordinate) &&
        coordinate >= minimum &&
        coordinate <= maximum
        ? coordinate
        : null;
}

function ReadOnlyField({
    label,
    value,
}: {
    label: string;
    value: string | null;
}) {
    return (
        <div className="col-6">
            <label className="form-label">{label}</label>
            <div className="form-control wn-readonly-field">
                {value || 'غير متاح'}
            </div>
        </div>
    );
}
