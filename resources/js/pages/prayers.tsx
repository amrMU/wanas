import { Link } from '@inertiajs/react';
import { settings } from '@/routes';
import PageTopbar from './components/PageTopbar';

export default function Prayers() {
    return (
        <>
            <PageTopbar title="مواقيت الصلاة" />
            <div className="wn-content">
                <header className="wn-page-heading">
                    <div>
                        <h1>مواقيت الصلاة</h1>
                        <div className="wn-muted">
                            مواعيد الأذان والإقامة حسب موقعك.
                        </div>
                    </div>
                    <Link className="btn wn-btn-outline" href={settings.url()}>
                        <i aria-hidden="true" className="bi bi-geo-alt"></i>
                        تغيير المدينة
                    </Link>
                </header>
                <section className="wn-hero">
                    <div>
                        <div className="wn-hero-label">
                            <i aria-hidden="true" className="bi bi-clock"></i>
                            الصلاة القادمة
                        </div>
                        <h2 data-bind="next-prayer">صلاة العصر</h2>
                        <div className="wn-countdown" data-bind="countdown">
                            01:24:36
                        </div>
                        <div className="wn-hero-times">
                            الأذان
                            <span data-bind="next-adhan">2:38 م</span>· الإقامة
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
                            <path d="M20 154V63Q20 34 51 14Q82 34 82 63V154 M168 154V63Q168 34 199 14Q230 34 230 63V154 M63 154V76Q63 36 125 4Q187 36 187 76V154 M75 154V78Q75 43 125 15Q175 43 175 78V154"></path>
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
                    <h2 className="wn-title">جدول اليوم</h2>
                    <span className="wn-caption">
                        الشروق 06:42 ص · مثال فقط
                    </span>
                </div>
                <section className="wn-card">
                    <div className="table-responsive">
                        <table className="wn-table table">
                            <thead>
                                <tr>
                                    <th>الصلاة</th>
                                    <th>الأذان</th>
                                    <th>الإقامة</th>
                                    <th>المدة بعد الأذان</th>
                                    <th>تنبيه</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr data-prayer="fajr">
                                    <td>
                                        <i
                                            aria-hidden="true"
                                            className="bi bi-moon-stars"
                                        ></i>
                                        <strong>الفجر</strong>
                                    </td>
                                    <td data-bind="adhan">05:10 ص</td>
                                    <td data-bind="iqama">05:30 ص</td>
                                    <td>20 دقيقة</td>
                                    <td>
                                        <i
                                            aria-hidden="true"
                                            className="bi bi-bell"
                                        ></i>
                                    </td>
                                </tr>
                                <tr data-prayer="dhuhr">
                                    <td>
                                        <i
                                            aria-hidden="true"
                                            className="bi bi-sun"
                                        ></i>
                                        <strong>الظهر</strong>
                                    </td>
                                    <td data-bind="adhan">11:48 ص</td>
                                    <td data-bind="iqama">12:03 ص</td>
                                    <td>15 دقيقة</td>
                                    <td>
                                        <i
                                            aria-hidden="true"
                                            className="bi bi-bell"
                                        ></i>
                                    </td>
                                </tr>
                                <tr className="wn-highlight" data-prayer="asr">
                                    <td>
                                        <i
                                            aria-hidden="true"
                                            className="bi bi-cloud-sun"
                                        ></i>
                                        <strong>العصر</strong>
                                    </td>
                                    <td data-bind="adhan">02:38 م</td>
                                    <td data-bind="iqama">02:53 م</td>
                                    <td>15 دقيقة</td>
                                    <td>
                                        <i
                                            aria-hidden="true"
                                            className="bi bi-bell"
                                        ></i>
                                    </td>
                                </tr>
                                <tr data-prayer="maghrib">
                                    <td>
                                        <i
                                            aria-hidden="true"
                                            className="bi bi-sunset"
                                        ></i>
                                        <strong>المغرب</strong>
                                    </td>
                                    <td data-bind="adhan">04:55 م</td>
                                    <td data-bind="iqama">05:05 م</td>
                                    <td>10 دقيقة</td>
                                    <td>
                                        <i
                                            aria-hidden="true"
                                            className="bi bi-bell"
                                        ></i>
                                    </td>
                                </tr>
                                <tr data-prayer="isha">
                                    <td>
                                        <i
                                            aria-hidden="true"
                                            className="bi bi-moon"
                                        ></i>
                                        <strong>العشاء</strong>
                                    </td>
                                    <td data-bind="adhan">06:18 م</td>
                                    <td data-bind="iqama">06:33 م</td>
                                    <td>15 دقيقة</td>
                                    <td>
                                        <i
                                            aria-hidden="true"
                                            className="bi bi-bell"
                                        ></i>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </section>
                <p className="wn-caption mt-3">
                    المواعيد ثابتة للمعاينة؛ الإقامة تُضبط من الإعدادات عند ربط
                    التطبيق.
                </p>
            </div>
        </>
    );
}
