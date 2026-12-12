import { Link } from '@inertiajs/react';
import { usePrayerSettings } from '@/contexts/PrayerSettingsContext';
import { settings, wird } from '@/routes';

interface Props {
    title: string;
}

export default function PageTopbar({ title }: Props) {
    const { settings: prayerSettings } = usePrayerSettings();
    const location = prayerSettings.location;

    return (
        <header className="wn-topbar">
            <div className="fw-bold">{title}</div>
            <div className="wn-topbar-actions">
                <span className="wn-caption wn-topbar-city">
                    <i aria-hidden="true" className="bi bi-geo-alt"></i>
                    {location
                        ? [location.district ?? location.city, location.country]
                              .filter(Boolean)
                              .join('، ') || 'موقع محفوظ'
                        : 'لم يتم تحديد الموقع'}
                </span>
                <Link
                    className="wn-icon-btn"
                    href={wird.url()}
                    aria-label="حسابي والورد اليومي"
                    title="حسابي والورد اليومي"
                >
                    <i className="bi bi-person-circle" aria-hidden="true" />
                </Link>
                <button
                    aria-label="تبديل المظهر"
                    aria-pressed="false"
                    className="wn-icon-btn"
                    data-ui-theme-toggle=""
                    title="تبديل المظهر"
                    type="button"
                >
                    <i aria-hidden="true" className="bi bi-moon-stars"></i>
                </button>
                <Link
                    aria-label="الإعدادات"
                    className="wn-icon-btn"
                    href={settings.url()}
                >
                    <i aria-hidden="true" className="bi bi-gear"></i>
                </Link>
            </div>
        </header>
    );
}
