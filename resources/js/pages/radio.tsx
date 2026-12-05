import PageTopbar from './components/PageTopbar';

export default function Radio() {
    return (
        <>
            <PageTopbar title="إذاعات القرآن" />
            <div className="wn-content">
                <header className="wn-page-heading">
                    <div>
                        <h1>إذاعات القرآن الكريم</h1>
                        <div className="wn-muted">
                            استمع إلى إذاعات القرآن من مختلف أنحاء العالم.
                        </div>
                    </div>
                </header>
                <div className="wn-radio-feature">
                    <span className="wn-icon-tile">
                        <i
                            aria-hidden="true"
                            className="bi bi-broadcast-pin"
                        ></i>
                    </span>
                    <div className="flex-grow-1">
                        <span className="wn-chip">مصر · محطة مميزة</span>
                        <h2 className="wn-title mt-2">
                            إذاعة القرآن الكريم من القاهرة
                        </h2>
                        <div className="wn-caption mt-1">
                            تلاوات وبرامج قرآنية على مدار اليوم
                        </div>
                    </div>
                    <button
                        aria-label="تشغيل إذاعة القاهرة"
                        className="wn-play"
                        data-action="play-cairo"
                        type="button"
                    >
                        <i aria-hidden="true" className="bi bi-play-fill"></i>
                    </button>
                </div>
                <div className="wn-form mb-3">
                    <label className="visually-hidden" htmlFor="station-search">
                        البحث
                    </label>
                    <input
                        className="form-control"
                        data-bind="station-search"
                        id="station-search"
                        placeholder="ابحث عن إذاعة أو دولة..."
                        type="search"
                    />
                </div>
                <div className="wn-filter-bar" data-ui-choice-group="">
                    <button
                        aria-pressed="true"
                        className="wn-filter active"
                        data-country="all"
                        data-ui-choice=""
                        type="button"
                    >
                        الكل
                    </button>
                    <button
                        aria-pressed="false"
                        className="wn-filter"
                        data-country="eg"
                        data-ui-choice=""
                        type="button"
                    >
                        مصر
                    </button>
                    <button
                        aria-pressed="false"
                        className="wn-filter"
                        data-country="sa"
                        data-ui-choice=""
                        type="button"
                    >
                        السعودية
                    </button>
                    <button
                        aria-pressed="false"
                        className="wn-filter"
                        data-country="kw"
                        data-ui-choice=""
                        type="button"
                    >
                        الكويت
                    </button>
                    <button
                        aria-pressed="false"
                        className="wn-filter"
                        data-country="ae"
                        data-ui-choice=""
                        type="button"
                    >
                        الإمارات
                    </button>
                    <button
                        aria-pressed="false"
                        className="wn-filter"
                        data-country="other"
                        data-ui-choice=""
                        type="button"
                    >
                        دول أخرى
                    </button>
                </div>
                <div className="wn-radio-grid">
                    <article className="wn-station-row" data-station-id="cairo">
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
                            <div className="wn-caption">مصر · بث إذاعي</div>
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
                    <article
                        className="wn-station-row"
                        data-station-id="kuwait"
                    >
                        <div className="wn-icon-tile">
                            <i
                                aria-hidden="true"
                                className="bi bi-broadcast"
                            ></i>
                        </div>
                        <div className="wn-station-info">
                            <div className="fw-bold">
                                إذاعة القرآن الكريم الكويت
                            </div>
                            <div className="wn-caption">الكويت · بث إذاعي</div>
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
                        data-station-id="abu-dhabi"
                    >
                        <div className="wn-icon-tile">
                            <i
                                aria-hidden="true"
                                className="bi bi-broadcast"
                            ></i>
                        </div>
                        <div className="wn-station-info">
                            <div className="fw-bold">
                                إذاعة القرآن الكريم أبوظبي
                            </div>
                            <div className="wn-caption">الإمارات · بث إذاعي</div>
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
                        data-station-id="algeria"
                    >
                        <div className="wn-icon-tile">
                            <i
                                aria-hidden="true"
                                className="bi bi-broadcast"
                            ></i>
                        </div>
                        <div className="wn-station-info">
                            <div className="fw-bold">
                                إذاعة القرآن الكريم الجزائر
                            </div>
                            <div className="wn-caption">الجزائر · بث إذاعي</div>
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
                        data-station-id="morocco"
                    >
                        <div className="wn-icon-tile">
                            <i
                                aria-hidden="true"
                                className="bi bi-broadcast"
                            ></i>
                        </div>
                        <div className="wn-station-info">
                            <div className="fw-bold">
                                إذاعة محمد السادس للقرآن الكريم
                            </div>
                            <div className="wn-caption">المغرب · بث إذاعي</div>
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
                </div>
                <p className="wn-caption mt-3">
                    أسماء محطات للعرض؛ لا توجد روابط بث أو تصفية فعلية في هذه
                    النسخة.
                </p>
            </div>
        </>
    );
}
