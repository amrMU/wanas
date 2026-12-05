import PageTopbar from './components/PageTopbar';

export default function Quran() {
    return (
        <>
            <PageTopbar title="المصحف الكريم" />
            <div className="wn-content">
                <header className="wn-page-heading">
                    <div>
                        <h1>المصحف الكريم</h1>
                        <div className="wn-muted">
                            اقرأ، واستمع، واحتفظ بموضع وردك.
                        </div>
                    </div>
                    <span className="wn-chip">رواية حفص · نموذج نصي</span>
                </header>
                <div className="wn-reader-grid">
                    <aside className="wn-reader-tools wn-form">
                        <section className="wn-card">
                            <h2 className="wn-title mb-3">التلاوة</h2>
                            <label className="form-label" htmlFor="reciter">
                                القارئ
                            </label>
                            <select
                                className="form-select mb-3"
                                id="reciter"
                                defaultValue="مشاري العفاسي"
                            >
                                <option>مشاري العفاسي</option>
                                <option>عبد الباسط عبد الصمد</option>
                            </select>
                            <button
                                className="btn wn-btn w-100"
                                data-action="play-recitation"
                                type="button"
                            >
                                <i
                                    aria-hidden="true"
                                    className="bi bi-play-fill"
                                ></i>
                                استماع
                            </button>
                            <div className="wn-caption mt-2">
                                معاينة تظليل الآية والكلمة
                            </div>
                        </section>
                        <section className="wn-card">
                            <h2 className="wn-title mb-3">الانتقال</h2>
                            <label className="form-label" htmlFor="surah">
                                السورة
                            </label>
                            <select
                                className="form-select mb-3"
                                id="surah"
                                defaultValue="الفاتحة"
                            >
                                <option>الفاتحة</option>
                            </select>
                            <label className="form-label" htmlFor="page">
                                رقم الصفحة
                            </label>
                            <input
                                className="form-control mb-3"
                                id="page"
                                max={604}
                                min={1}
                                type="number"
                                defaultValue={1}
                            />
                            <button
                                className="btn wn-btn-outline w-100"
                                data-action="go-page"
                                type="button"
                            >
                                انتقال
                            </button>
                        </section>
                    </aside>
                    <div>
                        <article className="wn-reader-paper">
                            <div className="wn-reader-inner">
                                <h2 className="wn-surah-title">
                                    ✧   سُورَةُ الْفَاتِحَةِ   ✧
                                </h2>
                                <div className="wn-quran-text" data-page="1">
                                    <span
                                        className="wn-ayah"
                                        data-ayah-id="1:1"
                                    >
                                        <span
                                            className="wn-word"
                                            data-word-id="1:1:1"
                                            data-word-index="1"
                                        >
                                            بِسْمِ
                                        </span>{' '}
                                        <span
                                            className="wn-word"
                                            data-word-id="1:1:2"
                                            data-word-index="2"
                                        >
                                            ٱللَّهِ
                                        </span>{' '}
                                        <span
                                            className="wn-word"
                                            data-word-id="1:1:3"
                                            data-word-index="3"
                                        >
                                            ٱلرَّحْمَٰنِ
                                        </span>{' '}
                                        <span
                                            className="wn-word"
                                            data-word-id="1:1:4"
                                            data-word-index="4"
                                        >
                                            ٱلرَّحِيمِ
                                        </span>{' '}
                                        <span className="wn-ayah-number">
                                            ﴿١﴾
                                        </span>
                                    </span>{' '}
                                    <span
                                        className="wn-ayah is-current"
                                        data-ayah-id="1:2"
                                    >
                                        <span
                                            className="wn-word"
                                            data-word-id="1:2:1"
                                            data-word-index="1"
                                        >
                                            ٱلْحَمْدُ
                                        </span>{' '}
                                        <span
                                            className="wn-word is-active"
                                            data-word-id="1:2:2"
                                            data-word-index="2"
                                        >
                                            لِلَّهِ
                                        </span>{' '}
                                        <span
                                            className="wn-word"
                                            data-word-id="1:2:3"
                                            data-word-index="3"
                                        >
                                            رَبِّ
                                        </span>{' '}
                                        <span
                                            className="wn-word"
                                            data-word-id="1:2:4"
                                            data-word-index="4"
                                        >
                                            ٱلْعَٰلَمِينَ
                                        </span>{' '}
                                        <span className="wn-ayah-number">
                                            ﴿٢﴾
                                        </span>
                                    </span>{' '}
                                    <span
                                        className="wn-ayah"
                                        data-ayah-id="1:3"
                                    >
                                        <span className="wn-word">ٱلرَّحْمَٰنِ</span>{' '}
                                        <span className="wn-word">ٱلرَّحِيمِ</span>{' '}
                                        <span className="wn-ayah-number">
                                            ﴿٣﴾
                                        </span>
                                    </span>{' '}
                                    <span
                                        className="wn-ayah"
                                        data-ayah-id="1:4"
                                    >
                                        <span className="wn-word">مَٰلِكِ</span>{' '}
                                        <span className="wn-word">يَوْمِ</span>{' '}
                                        <span className="wn-word">ٱلدِّينِ</span>{' '}
                                        <span className="wn-ayah-number">
                                            ﴿٤﴾
                                        </span>
                                    </span>{' '}
                                    <span
                                        className="wn-ayah"
                                        data-ayah-id="1:5"
                                    >
                                        <span className="wn-word">إِيَّاكَ</span>{' '}
                                        <span className="wn-word">نَعْبُدُ</span>{' '}
                                        <span className="wn-word">وَإِيَّاكَ</span>{' '}
                                        <span className="wn-word">نَسْتَعِينُ</span>{' '}
                                        <span className="wn-ayah-number">
                                            ﴿٥﴾
                                        </span>
                                    </span>{' '}
                                    <span
                                        className="wn-ayah"
                                        data-ayah-id="1:6"
                                    >
                                        <span className="wn-word">ٱهْدِنَا</span>{' '}
                                        <span className="wn-word">ٱلصِّرَٰطَ</span>{' '}
                                        <span className="wn-word">
                                            ٱلْمُسْتَقِيمَ
                                        </span>{' '}
                                        <span className="wn-ayah-number">
                                            ﴿٦﴾
                                        </span>
                                    </span>{' '}
                                    <span
                                        className="wn-ayah"
                                        data-ayah-id="1:7"
                                    >
                                        <span className="wn-word">صِرَٰطَ</span>{' '}
                                        <span className="wn-word">ٱلَّذِينَ</span>{' '}
                                        <span className="wn-word">
                                            أَنْعَمْتَ عَلَيْهِمْ غَيْرِ ٱلْمَغْضُوبِ عَلَيْهِمْ وَلَا
                                            ٱلضَّآلِّينَ
                                        </span>{' '}
                                        <span className="wn-ayah-number">
                                            ﴿٧﴾
                                        </span>
                                    </span>
                                </div>
                                <div className="wn-reader-footer">١</div>
                            </div>
                        </article>
                        <div className="wn-reader-pagination">
                            <button
                                className="btn wn-btn-outline"
                                data-action="previous-page"
                                type="button"
                            >
                                <i
                                    aria-hidden="true"
                                    className="bi bi-chevron-right"
                                ></i>
                                السابقة
                            </button>
                            <span className="wn-caption">صفحة ١ من ٦٠٤</span>
                            <button
                                className="btn wn-btn-outline"
                                data-action="next-page"
                                type="button"
                            >
                                التالية
                                <i
                                    aria-hidden="true"
                                    className="bi bi-chevron-left"
                                ></i>
                            </button>
                        </div>
                        <div className="d-flex gap-2 mt-3 flex-wrap">
                            <button
                                className="btn wn-btn"
                                data-action="mark-read"
                                type="button"
                            >
                                <i
                                    aria-hidden="true"
                                    className="bi bi-check2"
                                ></i>
                                تم قراءة الصفحة
                            </button>
                            <button
                                className="btn wn-btn-outline"
                                data-action="bookmark"
                                type="button"
                            >
                                <i
                                    aria-hidden="true"
                                    className="bi bi-bookmark"
                                ></i>
                                حفظ الموضع
                            </button>
                        </div>
                        <p className="wn-caption mt-3">
                            الفاتحة فقط كنموذج للعرض؛ التظليل ثابت لتوضيح الشكل،
                            وليس تلاوة متزامنة.
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}
