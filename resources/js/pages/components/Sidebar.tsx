export default function Sidebar() {
    return (
          <aside className="wn-sidebar">
                <a className="wn-brand" href="index.html">
                    <span className="wn-logo">
                        <i aria-hidden="true" className="bi bi-moon-stars">
                        </i>
                    </span>
                    <span className="wn-brand-copy">
                        <span className="wn-brand-name">
                            وَنَس
                        </span>
                        <span className="wn-brand-caption d-block">
                            رفيقك إلى الطمأنينة
                        </span>
                    </span>
                </a>
                <div className="wn-nav-heading">
                    مساحتك اليومية
                </div>
                <nav aria-label="القائمة الرئيسية" className="wn-nav">
                    <a aria-current="page" aria-label="اليوم" className="wn-nav-link active" href="index.html" title="اليوم">
                        <i aria-hidden="true" className="bi bi-house-door">
                        </i>
                        <span>
                            اليوم
                        </span>
                    </a>
                    <a aria-label="مواقيت الصلاة" className="wn-nav-link" href="prayers.html" title="مواقيت الصلاة">
                        <i aria-hidden="true" className="bi bi-clock">
                        </i>
                        <span>
                            مواقيت الصلاة
                        </span>
                    </a>
                    <a aria-label="إذاعات القرآن" className="wn-nav-link" href="radio.html" title="إذاعات القرآن">
                        <i aria-hidden="true" className="bi bi-broadcast">
                        </i>
                        <span>
                            إذاعات القرآن
                        </span>
                    </a>
                    <a aria-label="المصحف الكريم" className="wn-nav-link" href="quran.html" title="المصحف الكريم">
                        <i aria-hidden="true" className="bi bi-book">
                        </i>
                        <span>
                            المصحف الكريم
                        </span>
                    </a>
                    <a aria-label="الورد اليومي" className="wn-nav-link" href="wird.html" title="الورد اليومي">
                        <i aria-hidden="true" className="bi bi-bookmark-heart">
                        </i>
                        <span>
                            الورد اليومي
                        </span>
                    </a>
                    <a aria-label="الإعدادات" className="wn-nav-link" href="settings.html" title="الإعدادات">
                        <i aria-hidden="true" className="bi bi-gear">
                        </i>
                        <span>
                            الإعدادات
                        </span>
                    </a>
                </nav>
                <div className="wn-sidebar-bottom">
                    <div className="wn-sidebar-note">
                        <i aria-hidden="true" className="bi bi-heart">
                        </i>
                        لحظة سكينة
                        <small>
                            اجعل للقرآن نصيبًا من يومك.
                        </small>
                    </div>
                    <div className="wn-nav-heading mb-0">
                        Wanas · UI 1.0
                    </div>
                </div>
            </aside>

    );
}
