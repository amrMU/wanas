import { Link, usePage } from '@inertiajs/react';
import { home, prayers, quran, radio, settings, wird } from '@/routes';

export default function Sidebar() {
    const currentPath = usePage().url.split('?')[0];
    const linkClassName = (path: string) =>
        `wn-nav-link${currentPath === path ? ' active' : ''}`;

    return (
        <aside className="wn-sidebar">
            <Link className="wn-brand" href={home.url()}>
                <span className="wn-logo">
                    <i aria-hidden="true" className="bi bi-moon-stars"></i>
                </span>
                <span className="wn-brand-copy">
                    <span className="wn-brand-name">وَنَس</span>
                    <span className="wn-brand-caption d-block">
                        رفيقك إلى الطمأنينة
                    </span>
                </span>
            </Link>
            <div className="wn-nav-heading">مساحتك اليومية</div>
            <nav aria-label="القائمة الرئيسية" className="wn-nav">
                <Link
                    aria-current={
                        currentPath === home.url() ? 'page' : undefined
                    }
                    aria-label="اليوم"
                    className={linkClassName(home.url())}
                    href={home.url()}
                    title="اليوم"
                >
                    <i aria-hidden="true" className="bi bi-house-door"></i>
                    <span>اليوم</span>
                </Link>
                <Link
                    aria-current={
                        currentPath === prayers.url() ? 'page' : undefined
                    }
                    aria-label="مواقيت الصلاة"
                    className={linkClassName(prayers.url())}
                    href={prayers.url()}
                    title="مواقيت الصلاة"
                >
                    <i aria-hidden="true" className="bi bi-clock"></i>
                    <span>مواقيت الصلاة</span>
                </Link>
                <Link
                    aria-current={
                        currentPath === radio.url() ? 'page' : undefined
                    }
                    aria-label="إذاعات القرآن"
                    className={linkClassName(radio.url())}
                    href={radio.url()}
                    title="إذاعات القرآن"
                >
                    <i aria-hidden="true" className="bi bi-broadcast"></i>
                    <span>إذاعات القرآن</span>
                </Link>
                <Link
                    aria-current={
                        currentPath === quran.url() ? 'page' : undefined
                    }
                    aria-label="المصحف الكريم"
                    className={linkClassName(quran.url())}
                    href={quran.url()}
                    title="المصحف الكريم"
                >
                    <i aria-hidden="true" className="bi bi-book"></i>
                    <span>المصحف الكريم</span>
                </Link>
                <Link
                    aria-current={
                        currentPath === wird.url() ? 'page' : undefined
                    }
                    aria-label="الورد اليومي"
                    className={linkClassName(wird.url())}
                    href={wird.url()}
                    title="الورد اليومي"
                >
                    <i aria-hidden="true" className="bi bi-bookmark-heart"></i>
                    <span>الورد اليومي</span>
                </Link>
                <Link
                    aria-current={
                        currentPath === settings.url() ? 'page' : undefined
                    }
                    aria-label="الإعدادات"
                    className={linkClassName(settings.url())}
                    href={settings.url()}
                    title="الإعدادات"
                >
                    <i aria-hidden="true" className="bi bi-gear"></i>
                    <span>الإعدادات</span>
                </Link>
            </nav>
            <div className="wn-sidebar-bottom">
                <div className="wn-sidebar-note">
                    <i aria-hidden="true" className="bi bi-heart"></i>
                    لحظة سكينة
                    <small>اجعل للقرآن نصيبًا من يومك.</small>
                </div>
                <div className="wn-nav-heading mb-0">Wanas · UI 1.0</div>
            </div>
        </aside>
    );
}
