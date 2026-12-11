import { useAdhan } from '@/contexts/AdhanContext';
import { prayerNames } from '@/lib/prayers';

const duaText =
    'اللهم رب هذه الدعوة التامة، والصلاة القائمة، آتِ محمدًا الوسيلة والفضيلة، وابعثه مقامًا محمودًا الذي وعدته.';

export default function PrayerEventNotice() {
    const {
        playbackStage,
        iqamaPrayer,
        stopPlayback,
        dismissIqamaNotice,
        playbackError,
        notificationError,
        clearAlertErrors,
        testAdhan,
    } = useAdhan();

    if (
        !playbackStage &&
        !iqamaPrayer &&
        (playbackError || notificationError)
    ) {
        return (
            <aside className="wn-prayer-event-notice is-error" role="alert">
                <i aria-hidden="true" className="bi bi-exclamation-triangle" />
                <div>
                    <strong>تعذر تشغيل أحد تنبيهات الصلاة</strong>
                    {playbackError && <p>{playbackError}</p>}
                    {notificationError && <p>{notificationError}</p>}
                    {playbackError && (
                        <button
                            className="btn wn-btn mt-2"
                            type="button"
                            onClick={() => void testAdhan()}
                        >
                            تشغيل الأذان
                        </button>
                    )}
                </div>
                <button
                    className="wn-icon-btn"
                    type="button"
                    onClick={clearAlertErrors}
                    aria-label="إغلاق رسالة التنبيه"
                >
                    <i aria-hidden="true" className="bi bi-x-lg" />
                </button>
            </aside>
        );
    }

    if (!playbackStage && !iqamaPrayer) {
        return null;
    }

    const isIqama = iqamaPrayer !== null;

    return (
        <aside
            aria-live="assertive"
            className={`wn-prayer-event-notice${isIqama ? ' is-iqama' : ''}`}
            role="status"
        >
            <i
                aria-hidden="true"
                className={`bi ${isIqama ? 'bi-bell-fill' : 'bi-volume-up-fill'}`}
            ></i>
            <div>
                <strong>
                    {isIqama
                        ? `حان موعد إقامة صلاة ${prayerNames[iqamaPrayer]}`
                        : playbackStage === 'dua'
                          ? 'دعاء ما بعد الأذان'
                          : 'الأذان الآن'}
                </strong>
                <p>
                    {isIqama
                        ? 'استعد للصلاة؛ هذا الموعد محسوب من الفاصل الذي حددته.'
                        : playbackStage === 'dua'
                          ? duaText
                          : 'حي على الصلاة · حي على الفلاح'}
                </p>
            </div>
            <button
                aria-label={isIqama ? 'إغلاق تنبيه الإقامة' : 'إيقاف الصوت'}
                className="btn wn-btn-outline"
                onClick={isIqama ? dismissIqamaNotice : stopPlayback}
                type="button"
            >
                {isIqama ? 'حسنًا' : 'إيقاف'}
            </button>
        </aside>
    );
}
