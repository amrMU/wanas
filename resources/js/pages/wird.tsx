import { Link } from '@inertiajs/react';
import { quran } from '@/routes';
import PageTopbar from './components/PageTopbar';

export default function Wird() {
    return (
        <>
            <PageTopbar title="الورد اليومي" />
            <div className="wn-content">
                <header className="wn-page-heading">
                    <div>
                        <h1>الورد اليومي</h1>
                        <div className="wn-muted">
                            خطوات صغيرة للقراءة بانتظام.
                        </div>
                    </div>
                </header>
                <section className="wn-card wn-wird-summary">
                    <div className="d-flex align-items-center justify-content-between">
                        <div>
                            <span className="wn-caption">هدف اليوم</span>
                            <div className="fs-2 fw-bold">١ / ٤ صفحات</div>
                        </div>
                        <span className="wn-icon-tile">
                            <i aria-hidden="true" className="bi bi-book"></i>
                        </span>
                    </div>
                    <div
                        aria-valuemax={100}
                        aria-valuemin={0}
                        aria-valuenow={25}
                        className="wn-progress mt-3 mb-2"
                        role="progressbar"
                    >
                        <div
                            className="wn-progress-fill"
                            style={{ width: '25%' }}
                        ></div>
                    </div>
                    <div className="d-flex justify-content-between align-items-center">
                        <span className="wn-caption">
                            نسبة الإنجاز ٢٥٪ · بيانات تجريبية
                        </span>
                        <Link className="btn wn-btn" href={quran.url()}>
                            متابعة القراءة
                        </Link>
                    </div>
                </section>
                <div className="wn-section-heading">
                    <h2 className="wn-title">الأسبوع الحالي</h2>
                </div>
                <section className="wn-card">
                    <div className="wn-week">
                        <div className="wn-week-day">
                            الخميس
                            <i
                                aria-hidden="true"
                                className="bi bi-check-circle"
                            ></i>
                        </div>
                        <div className="wn-week-day">
                            الجمعة
                            <i
                                aria-hidden="true"
                                className="bi bi-check-circle"
                            ></i>
                        </div>
                        <div className="wn-week-day">
                            السبت
                            <i
                                aria-hidden="true"
                                className="bi bi-circle-half"
                            ></i>
                        </div>
                        <div className="wn-week-day pending">
                            الأحد
                            <i aria-hidden="true" className="bi bi-circle"></i>
                        </div>
                        <div className="wn-week-day pending">
                            الاثنين
                            <i aria-hidden="true" className="bi bi-circle"></i>
                        </div>
                        <div className="wn-week-day pending">
                            الثلاثاء
                            <i aria-hidden="true" className="bi bi-circle"></i>
                        </div>
                        <div className="wn-week-day pending">
                            الأربعاء
                            <i aria-hidden="true" className="bi bi-circle"></i>
                        </div>
                    </div>
                </section>
                <div className="wn-section-heading">
                    <h2 className="wn-title">إعداد هدف القراءة</h2>
                </div>
                <section className="wn-card">
                    <div className="wn-form">
                        <label className="form-label" htmlFor="wird-goal">
                            عدد الصفحات يوميًا
                        </label>
                        <div className="d-flex gap-2">
                            <input
                                className="form-control"
                                id="wird-goal"
                                max={604}
                                min={1}
                                type="number"
                                defaultValue={4}
                            />
                            <button
                                className="btn wn-btn"
                                data-action="save-wird"
                                type="button"
                            >
                                حفظ
                            </button>
                        </div>
                    </div>
                </section>
            </div>
        </>
    );
}
