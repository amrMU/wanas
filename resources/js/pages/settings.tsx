import PageTopbar from './components/PageTopbar';

export default function Settings() {
    return (
        <>
            <PageTopbar title="الإعدادات" />
            <div className="wn-content">
                <header className="wn-page-heading">
                    <div>
                        <h1>الإعدادات</h1>
                        <div className="wn-muted">
                            خصص تجربة وَنَس بما يناسب يومك.
                        </div>
                    </div>
                </header>
                <div className="wn-settings-grid wn-form">
                    <section className="wn-card">
                        <h2 className="wn-title mb-3">الموقع ومواقيت الصلاة</h2>
                        <label className="form-label" htmlFor="city">
                            المدينة
                        </label>
                        <select
                            className="form-select mb-3"
                            id="city"
                            defaultValue="القاهرة، مصر"
                        >
                            <option>القاهرة، مصر</option>
                            <option>الرياض، السعودية</option>
                            <option>الكويت</option>
                        </select>
                        <label className="form-label" htmlFor="method">
                            طريقة الحساب
                        </label>
                        <select
                            className="form-select"
                            id="method"
                            defaultValue="الهيئة المصرية العامة للمساحة"
                        >
                            <option>الهيئة المصرية العامة للمساحة</option>
                            <option>أم القرى</option>
                            <option>رابطة العالم الإسلامي</option>
                        </select>
                    </section>
                    <section className="wn-card">
                        <h2 className="wn-title mb-3">التنبيهات</h2>
                        <div className="wn-setting-row">
                            <div>
                                <label
                                    className="fw-bold"
                                    htmlFor="notify-adhan"
                                >
                                    تنبيه الأذان
                                </label>
                                <div className="wn-caption">
                                    قبل وقت الصلاة أو عند دخول الوقت
                                </div>
                            </div>
                            <div className="form-check form-switch">
                                <input
                                    className="form-check-input"
                                    id="notify-adhan"
                                    type="checkbox"
                                    defaultChecked
                                />
                            </div>
                        </div>
                        <div className="wn-setting-row">
                            <div>
                                <label
                                    className="fw-bold"
                                    htmlFor="notify-iqama"
                                >
                                    تنبيه الإقامة
                                </label>
                                <div className="wn-caption">
                                    حسب المدة المحددة لكل صلاة
                                </div>
                            </div>
                            <div className="form-check form-switch">
                                <input
                                    className="form-check-input"
                                    id="notify-iqama"
                                    type="checkbox"
                                    defaultChecked
                                />
                            </div>
                        </div>
                        <div className="wn-setting-row">
                            <div>
                                <label
                                    className="fw-bold"
                                    htmlFor="notify-wird"
                                >
                                    تذكير الورد
                                </label>
                                <div className="wn-caption">
                                    تذكير يومي بالقراءة
                                </div>
                            </div>
                            <div className="form-check form-switch">
                                <input
                                    className="form-check-input"
                                    id="notify-wird"
                                    type="checkbox"
                                />
                            </div>
                        </div>
                    </section>
                    <section className="wn-card">
                        <h2 className="wn-title mb-3">
                            الفاصل بين الأذان والإقامة
                        </h2>
                        <div className="row g-3">
                            <div className="col-6">
                                <label
                                    className="form-label"
                                    htmlFor="iqama-fajr"
                                >
                                    الفجر (دقيقة)
                                </label>
                                <input
                                    className="form-control"
                                    id="iqama-fajr"
                                    max={120}
                                    min={0}
                                    type="number"
                                    defaultValue={20}
                                />
                            </div>
                            <div className="col-6">
                                <label
                                    className="form-label"
                                    htmlFor="iqama-dhuhr"
                                >
                                    الظهر (دقيقة)
                                </label>
                                <input
                                    className="form-control"
                                    id="iqama-dhuhr"
                                    max={120}
                                    min={0}
                                    type="number"
                                    defaultValue={15}
                                />
                            </div>
                            <div className="col-6">
                                <label
                                    className="form-label"
                                    htmlFor="iqama-asr"
                                >
                                    العصر (دقيقة)
                                </label>
                                <input
                                    className="form-control"
                                    id="iqama-asr"
                                    max={120}
                                    min={0}
                                    type="number"
                                    defaultValue={15}
                                />
                            </div>
                            <div className="col-6">
                                <label
                                    className="form-label"
                                    htmlFor="iqama-maghrib"
                                >
                                    المغرب (دقيقة)
                                </label>
                                <input
                                    className="form-control"
                                    id="iqama-maghrib"
                                    max={120}
                                    min={0}
                                    type="number"
                                    defaultValue={10}
                                />
                            </div>
                            <div className="col-6">
                                <label
                                    className="form-label"
                                    htmlFor="iqama-isha"
                                >
                                    العشاء (دقيقة)
                                </label>
                                <input
                                    className="form-control"
                                    id="iqama-isha"
                                    max={120}
                                    min={0}
                                    type="number"
                                    defaultValue={15}
                                />
                            </div>
                        </div>
                    </section>
                    <section className="wn-card">
                        <h2 className="wn-title mb-3">المظهر والقراءة</h2>
                        <label className="form-label" htmlFor="reader-size">
                            حجم خط المصحف
                        </label>
                        <select
                            className="form-select mb-3"
                            id="reader-size"
                            defaultValue="متوسط"
                        >
                            <option>متوسط</option>
                            <option>كبير</option>
                        </select>
                        <div className="wn-setting-row">
                            <div>
                                <label
                                    className="fw-bold"
                                    htmlFor="auto-scroll"
                                >
                                    التمرير التلقائي
                                </label>
                                <div className="wn-caption">أثناء التلاوة</div>
                            </div>
                            <div className="form-check form-switch">
                                <input
                                    className="form-check-input"
                                    id="auto-scroll"
                                    type="checkbox"
                                />
                            </div>
                        </div>
                    </section>
                </div>
                <button
                    className="btn wn-btn mt-3"
                    data-action="save-settings"
                    type="button"
                >
                    حفظ الإعدادات
                </button>
                <p className="wn-caption mt-3">
                    عناصر النموذج جاهزة للربط؛ لا يتم تخزين الإعدادات.
                </p>
            </div>
        </>
    );
}
