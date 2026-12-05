export default function Index() {
    return (
        <>
            <main className="wn-workspace">
                <header className="wn-topbar">
                    <div className="fw-bold">اليوم</div>
                    <div className="wn-topbar-actions">
                        <span className="wn-caption wn-topbar-city">
                            <i aria-hidden="true" className="bi bi-geo-alt"></i>
                            القاهرة، مصر
                        </span>
                        <button
                            aria-label="تبديل المظهر"
                            aria-pressed="false"
                            className="wn-icon-btn"
                            data-ui-theme-toggle=""
                            title="تبديل المظهر"
                            type="button"
                        >
                            <i
                                aria-hidden="true"
                                className="bi bi-moon-stars"
                            ></i>
                        </button>
                        <a
                            aria-label="الإعدادات"
                            className="wn-icon-btn"
                            href="settings.html"
                        >
                            <i aria-hidden="true" className="bi bi-gear"></i>
                        </a>
                    </div>
                </header>
                <div className="wn-content">
                    <header className="wn-page-heading">
                        <div>
                            <h1>السلام عليكم ورحمة الله</h1>
                            <div className="wn-muted">
                                أهلاً بك في مساحتك الهادئة اليوم.
                            </div>
                        </div>
                        <div className="wn-date text-start">
                            <div className="fw-bold">السبت، ٥ ديسمبر</div>
                            <div className="wn-caption">تاريخ تجريبي</div>
                        </div>
                    </header>
                    <section className="wn-hero">
                        <div>
                            <div className="wn-hero-label">
                                <i
                                    aria-hidden="true"
                                    className="bi bi-clock"
                                ></i>
                                الصلاة القادمة
                            </div>
                            <h2 data-bind="next-prayer">صلاة العصر</h2>
                            <div className="wn-countdown" data-bind="countdown">
                                01:24:36
                            </div>
                            <div className="wn-hero-times">
                                الأذان
                                <span data-bind="next-adhan">2:38 م</span>
                                ·  الإقامة
                                <span data-bind="next-iqama">2:53 م</span>
                            </div>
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
                    <div className="wn-section-heading">
                        <h2 className="wn-title">مواقيت الصلاة اليوم</h2>
                        <a className="wn-text-link" href="prayers.html">
                            عرض الجدول
                            <i
                                aria-hidden="true"
                                className="bi bi-arrow-left-short"
                            ></i>
                        </a>
                    </div>
                    <div className="wn-prayer-grid">
                        <article
                            className="wn-card wn-prayer-card"
                            data-prayer="fajr"
                        >
                            <i
                                aria-hidden="true"
                                className="bi bi-moon-stars"
                            ></i>
                            <div className="wn-prayer-name">الفجر</div>
                            <div className="wn-prayer-time" data-bind="adhan">
                                05:10
                                <small>ص</small>
                            </div>
                            <div className="wn-caption">
                                الإقامة
                                <span data-bind="iqama">05:30 ص</span>
                            </div>
                        </article>
                        <article
                            className="wn-card wn-prayer-card"
                            data-prayer="dhuhr"
                        >
                            <i aria-hidden="true" className="bi bi-sun"></i>
                            <div className="wn-prayer-name">الظهر</div>
                            <div className="wn-prayer-time" data-bind="adhan">
                                11:48
                                <small>ص</small>
                            </div>
                            <div className="wn-caption">
                                الإقامة
                                <span data-bind="iqama">12:03 ص</span>
                            </div>
                        </article>
                        <article
                            className="wn-card wn-prayer-card active"
                            data-prayer="asr"
                        >
                            <i
                                aria-hidden="true"
                                className="bi bi-cloud-sun"
                            ></i>
                            <div className="wn-prayer-name">العصر</div>
                            <div className="wn-prayer-time" data-bind="adhan">
                                02:38
                                <small>م</small>
                            </div>
                            <div className="wn-caption">
                                الإقامة
                                <span data-bind="iqama">02:53 م</span>
                            </div>
                        </article>
                        <article
                            className="wn-card wn-prayer-card"
                            data-prayer="maghrib"
                        >
                            <i aria-hidden="true" className="bi bi-sunset"></i>
                            <div className="wn-prayer-name">المغرب</div>
                            <div className="wn-prayer-time" data-bind="adhan">
                                04:55
                                <small>م</small>
                            </div>
                            <div className="wn-caption">
                                الإقامة
                                <span data-bind="iqama">05:05 م</span>
                            </div>
                        </article>
                        <article
                            className="wn-card wn-prayer-card"
                            data-prayer="isha"
                        >
                            <i aria-hidden="true" className="bi bi-moon"></i>
                            <div className="wn-prayer-name">العشاء</div>
                            <div className="wn-prayer-time" data-bind="adhan">
                                06:18
                                <small>م</small>
                            </div>
                            <div className="wn-caption">
                                الإقامة
                                <span data-bind="iqama">06:33 م</span>
                            </div>
                        </article>
                    </div>
                    <div className="wn-home-bottom">
                        <section className="wn-card">
                            <div className="d-flex justify-content-between align-items-center">
                                <h2 className="wn-title">إذاعات القرآن</h2>
                                <a className="wn-text-link" href="radio.html">
                                    كل الإذاعات
                                    <i
                                        aria-hidden="true"
                                        className="bi bi-arrow-left-short"
                                    ></i>
                                </a>
                            </div>
                            <article
                                className="wn-station-row"
                                data-station-id="cairo"
                            >
                                <div className="wn-icon-tile">
                                    <i
                                        aria-hidden="true"
                                        className="bi bi-broadcast"
                                    ></i>
                                </div>
                                <div className="wn-station-info">
                                    <div className="fw-bold">
                                        إذاعة القرآن الكريم من القاهرة
                                    </div>
                                    <div className="wn-caption">
                                        مصر · بث إذاعي
                                    </div>
                                </div>
                                <button
                                    aria-label="تشغيل المحطة"
                                    className="wn-icon-btn"
                                    data-action="play-station"
                                    title="تشغيل المحطة"
                                    type="button"
                                >
                                    <i
                                        aria-hidden="true"
                                        className="bi bi-play-fill"
                                    ></i>
                                </button>
                            </article>
                            <article
                                className="wn-station-row"
                                data-station-id="makkah"
                            >
                                <div className="wn-icon-tile">
                                    <i
                                        aria-hidden="true"
                                        className="bi bi-broadcast"
                                    ></i>
                                </div>
                                <div className="wn-station-info">
                                    <div className="fw-bold">
                                        إذاعة القرآن الكريم من مكة
                                    </div>
                                    <div className="wn-caption">
                                        السعودية · بث إذاعي
                                    </div>
                                </div>
                                <button
                                    aria-label="تشغيل المحطة"
                                    className="wn-icon-btn"
                                    data-action="play-station"
                                    title="تشغيل المحطة"
                                    type="button"
                                >
                                    <i
                                        aria-hidden="true"
                                        className="bi bi-play-fill"
                                    ></i>
                                </button>
                            </article>
                        </section>
                        <section className="wn-card wn-wird-summary">
                            <div className="d-flex justify-content-between align-items-center">
                                <h2 className="wn-title">وردك اليومي</h2>
                                <span className="wn-chip">صفحة من ٤</span>
                            </div>
                            <div className="wn-verse">
                                أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ
                            </div>
                            <div
                                aria-valuemax={100}
                                aria-valuemin={0}
                                aria-valuenow={25}
                                className="wn-progress mb-2"
                                role="progressbar"
                            >
                                <div
                                    className="wn-progress-fill"
                                    style={{ width: '25%' }}
                                />
                            </div>
                            <div className="d-flex align-items-center justify-content-between">
                                <span className="wn-caption">
                                    متابعة القراءة من الصفحة ١
                                </span>
                                <a className="btn wn-btn" href="quran.html">
                                    متابعة القراءة
                                    <i
                                        aria-hidden="true"
                                        className="bi bi-arrow-left-short"
                                    ></i>
                                </a>
                            </div>
                        </section>
                    </div>
                    <p className="wn-caption mt-3 mb-0">
                        جميع الأوقات والحالات المعروضة بيانات تصميم ثابتة وليست
                        مواقيت فعلية.
                    </p>
                </div>
            </main>
        </>
    );
}
