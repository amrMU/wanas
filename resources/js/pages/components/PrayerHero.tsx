import { Link } from '@inertiajs/react';
import { usePrayerSettings } from '@/contexts/PrayerSettingsContext';
import { formatCountdown, prayerNames } from '@/lib/prayers';
import { settings as settingsRoute } from '@/routes';
import type { NextPrayer } from '@/types/prayer';

interface Props {
    nextPrayer: NextPrayer | null;
    loading: boolean;
    error: string | null;
}

export default function PrayerHero({ nextPrayer, loading, error }: Props) {
    const { settings, locate, locating, locationError } = usePrayerSettings();

    return (
        <section className="wn-hero wn-prayer-hero">
            <div className="position-relative z-1">
                <div className="wn-hero-label">
                    <i aria-hidden="true" className="bi bi-clock"></i>
                    {nextPrayer?.countdownTarget === 'iqama'
                        ? 'الإقامة القادمة'
                        : 'الصلاة القادمة'}
                </div>
                {!settings.location ? (
                    <div className="wn-location-empty">
                        <h2>حدّد موقعك لعرض المواقيت الدقيقة</h2>
                        <p>
                            سنستخدم خط العرض والطول، ثم نعرض القرية أو الحي
                            والمدينة والدولة في الإعدادات.
                        </p>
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
                            {locating
                                ? 'جارٍ تحديد الموقع…'
                                : 'تحديد موقعي بدقة'}
                        </button>
                    </div>
                ) : loading ? (
                    <div className="wn-prayer-loading" aria-live="polite">
                        <span className="spinner-border spinner-border-sm"></span>
                        جارٍ حساب المواقيت حسب موقعك…
                    </div>
                ) : nextPrayer ? (
                    <>
                        <h2>
                            {nextPrayer.countdownTarget === 'iqama'
                                ? 'إقامة صلاة'
                                : 'صلاة'}{' '}
                            {prayerNames[nextPrayer.name]}
                            {nextPrayer.isTomorrow && (
                                <small className="wn-next-day"> غدًا</small>
                            )}
                        </h2>
                        <div className="wn-countdown" aria-live="polite">
                            {formatCountdown(nextPrayer.remainingSeconds)}
                        </div>
                        <div className="wn-hero-label">
                            متبقٍ على{' '}
                            {nextPrayer.countdownTarget === 'iqama'
                                ? 'الإقامة'
                                : 'الأذان'}
                        </div>
                        <div className="wn-hero-times">
                            الأذان <span>{nextPrayer.time}</span>
                            <span aria-hidden="true"> · </span>
                            الإقامة <span>{nextPrayer.iqamaTime}</span>
                        </div>
                    </>
                ) : (
                    <div className="wn-alert-inline">
                        {error ?? 'تعذر تحديد الصلاة القادمة.'}
                    </div>
                )}
                {(locationError || error) && (
                    <div className="wn-alert-inline mt-3" role="alert">
                        {locationError ?? error}
                    </div>
                )}
                {settings.location && (
                    <div className="wn-hero-location">
                        <i aria-hidden="true" className="bi bi-geo-alt"></i>
                        <span>
                            {settings.location.district ??
                                settings.location.city ??
                                'موقعك الحالي'}
                            {settings.location.country
                                ? `، ${settings.location.country}`
                                : ''}
                            {settings.location.accuracyMeters !== null
                                ? ` · دقة ±${Math.round(settings.location.accuracyMeters)}م`
                                : ' · إحداثيات يدوية'}
                        </span>
                        <Link href={settingsRoute.url()}>تغيير الموقع</Link>
                    </div>
                )}
                <div className="wn-hero-rule">
                    <span></span>
                </div>
            </div>
            <svg
                aria-hidden="true"
                className="wn-hero-art"
                fill="none"
                viewBox="0 0 250 160"
                xmlns="http://www.w3.org/2000/svg"
            >
                <g opacity=".65" stroke="#d8bd83" strokeWidth="1.2">
                    <path d="M20 154V63Q20 34 51 14Q82 34 82 63V154 M168 154V63Q168 34 199 14Q230 34 230 63V154"></path>
                    <path d="M63 154V76Q63 36 125 4Q187 36 187 76V154 M75 154V78Q75 43 125 15Q175 43 175 78V154"></path>
                    <path d="M12 154H238M34 154V72M216 154V72"></path>
                    <circle
                        cx="125"
                        cy="75"
                        r="31"
                        strokeDasharray="2 5"
                    ></circle>
                    <path
                        d="M134 53A23 23 0 1 0 149 83A22 22 0 0 1 134 53Z"
                        fill="#d8bd83"
                        opacity=".8"
                    ></path>
                    <path
                        d="M150 48l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"
                        fill="#d8bd83"
                    ></path>
                </g>
            </svg>
        </section>
    );
}
