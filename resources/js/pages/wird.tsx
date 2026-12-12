import { useState, useEffect, type FormEvent } from 'react';
import { useAdhan } from '@/contexts/AdhanContext';
import { useReading } from '@/contexts/ReadingContext';
import { khatmaProgress } from '@/types/reading';
import ReadingJourney from './components/ReadingJourney';
import ReadingAccount from './components/ReadingAccount';
import PageTopbar from './components/PageTopbar';
import ReadingTimePicker, {
    formatReadingTime,
} from './components/ReadingTimePicker';

export default function Wird() {
    const reading = useReading();
    const { requestNotificationPermission, notificationError } = useAdhan();
    const [reminderTime, setReminderTime] = useState('20:00');
    const [reminderEnabled, setReminderEnabled] = useState(false);
    useEffect(() => {
        setReminderTime(reading.snapshot?.reminder?.time ?? '20:00');
        setReminderEnabled(!!reading.snapshot?.reminder?.enabled);
    }, [reading.snapshot?.reminder?.time, reading.snapshot?.reminder?.enabled]);
    async function saveReminder(event: FormEvent) {
        event.preventDefault();
        if (reminderEnabled) {
            const permission = await requestNotificationPermission();
            if (!['native', 'granted'].includes(permission)) return;
        }
        const success = await reading.enqueue({
            type: 'reminder',
            data: {
                enabled: reminderEnabled,
                time: reminderTime,
                timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
                expected_revision: reading.snapshot?.reminder?.revision ?? 0,
            },
        });
        if (success)
            setNotice('تم حفظ اختيارك على الجهاز. سيُضاف إلى حسابك عند الاتصال.');
    }
    const [title, setTitle] = useState('ختمتي');
    const [goal, setGoal] = useState(4);
    const [start, setStart] = useState(1);
    const [end, setEnd] = useState(604);
    const [notice, setNotice] = useState('');
    const khatma = reading.khatma;
    const progress = khatma ? khatmaProgress(khatma) : null;
    async function create(event: FormEvent) {
        event.preventDefault();
        const id = crypto.randomUUID();
        const success = await reading.enqueue({
            type: 'khatma',
            data: {
                id,
                title,
                start_page: start,
                end_page: end,
                daily_goal: goal,
                timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            },
        });
        if (success) {
            reading.selectKhatma(id);
            setNotice(
                'ختمتك جاهزة على هذا الجهاز. ستظهر على أجهزتك الأخرى بعد اكتمال حفظها في حسابك.',
            );
        }
    }
    return (
        <>
            <PageTopbar title="الورد اليومي" />
            <div className="wn-content wn-reading-page">
                <header className="wn-page-heading">
                    <div>
                        <span className="wn-page-eyebrow">
                            مساحة للسكينة، كل يوم
                        </span>
                        <h1>ورد اليوم، وأثر يدوم</h1>
                        <p className="wn-muted">
                            خطوة صغيرة كل يوم، تقرّبك من ختمة كاملة.
                        </p>
                    </div>
                </header>
                <div className="wn-reading-explainer">
                    <i className="bi bi-book" aria-hidden="true" />
                    <div>
                        <strong>ختمة واحدة، وورد يتجدد كل يوم</strong>
                        <p>
                            الختمة هي رحلتك لقراءة القرآن. وردك هو عدد الصفحات
                            التي تقرؤها اليوم منها؛ كل صفحة تؤكد قراءتها تُضاف
                            لهدف اليوم ولتقدّم الختمة معًا.
                        </p>
                    </div>
                </div>
                {reading.snapshot && !reading.snapshot.requires_verification ? (
                    <details className="wn-reading-account">
                        <summary>حسابي وحفظ القراءة</summary>
                        <ReadingAccount />
                    </details>
                ) : (
                    <ReadingAccount />
                )}
                {reading.snapshot &&
                    !reading.snapshot.requires_verification && (
                        <>
                            {khatma && progress && <ReadingJourney />}
                            <div className="wn-reading-settings-grid">
                                <details className="wn-card wn-form mb-3 wn-reading-settings">
                                    <summary className="wn-title">
                                        <span className="wn-section-icon">
                                            <i
                                                className="bi bi-bell"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <span>
                                            تذكير بالورد
                                            <small>
                                                {reminderEnabled
                                                    ? `كل يوم · ${formatReadingTime(reminderTime)}`
                                                    : 'موعد ثابت لعادتك الجميلة'}
                                            </small>
                                        </span>
                                        <i
                                            className="bi bi-chevron-down wn-disclosure-arrow"
                                            aria-hidden="true"
                                        />
                                    </summary>
                                    <form
                                        onSubmit={(event) =>
                                            void saveReminder(event)
                                        }
                                    >
                                        <label className="wn-reminder-toggle">
                                            <span>
                                                <strong>
                                                    تذكيري بورد اليوم
                                                </strong>
                                                <small>
                                                    يصلك التذكير إذا بقيت صفحات
                                                    لم تقرأها.
                                                </small>
                                            </span>
                                            <input
                                                type="checkbox"
                                                role="switch"
                                                checked={reminderEnabled}
                                                onChange={(event) =>
                                                    setReminderEnabled(
                                                        event.target.checked,
                                                    )
                                                }
                                            />
                                        </label>
                                        <ReadingTimePicker
                                            value={reminderTime}
                                            onChange={setReminderTime}
                                            disabled={
                                                !reminderEnabled ||
                                                reading.working
                                            }
                                        />
                                        <button
                                            className="btn wn-btn"
                                            disabled={reading.working}
                                        >
                                            حفظ التذكير
                                        </button>
                                    </form>
                                    <p className="wn-caption mt-3">
                                        <i
                                            className="bi bi-info-circle"
                                            aria-hidden="true"
                                        />{' '}
                                        حسب توقيت جهازك (
                                        {
                                            Intl.DateTimeFormat().resolvedOptions()
                                                .timeZone
                                        }
                                        ). أبقِ الموقع مفتوحًا أو التطبيق يعمل في
                                        الخلفية لتصلك التنبيهات.
                                    </p>
                                    {notificationError && (
                                        <p
                                            className="text-warning"
                                            role="alert"
                                        >
                                            {notificationError}
                                        </p>
                                    )}
                                </details>
                                <details
                                    className="wn-card wn-form mb-3 wn-reading-settings"
                                    open={khatma ? undefined : true}
                                >
                                    <summary className="wn-title">
                                        <span className="wn-section-icon">
                                            <i
                                                className="bi bi-journal-plus"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <span>
                                            {khatma
                                                ? 'إنشاء ختمة جديدة'
                                                : 'إعداد ختمتك الأولى'}
                                            <small>
                                                خطّة قراءة على قدر وقتك
                                            </small>
                                        </span>
                                        <i
                                            className="bi bi-chevron-down wn-disclosure-arrow"
                                            aria-hidden="true"
                                        />
                                    </summary>
                                    <p className="wn-muted mt-3">
                                        اختر وردًا يناسب يومك، وسنتابع تقدّمك في
                                        الختمة تلقائيًا.
                                    </p>
                                    <form
                                        onSubmit={(event) => void create(event)}
                                    >
                                        <label className="d-block mb-2">
                                            اسم الختمة
                                            <input
                                                className="form-control"
                                                required
                                                maxLength={120}
                                                value={title}
                                                onChange={(event) =>
                                                    setTitle(event.target.value)
                                                }
                                            />
                                        </label>
                                        <div
                                            className="wn-reading-presets"
                                            aria-label="اختيار الورد اليومي"
                                        >
                                            {[2, 4, 10, 20].map((pages) => (
                                                <button
                                                    type="button"
                                                    key={pages}
                                                    aria-pressed={
                                                        goal === pages
                                                    }
                                                    className={
                                                        goal === pages
                                                            ? 'is-selected'
                                                            : ''
                                                    }
                                                    onClick={() =>
                                                        setGoal(pages)
                                                    }
                                                >
                                                    <strong>
                                                        {pages.toLocaleString(
                                                            'ar-EG',
                                                        )}
                                                    </strong>
                                                    <span>صفحات يوميًا</span>
                                                </button>
                                            ))}
                                        </div>
                                        <p className="wn-caption">
                                            بهذا الورد، تحتاج حوالي{' '}
                                            {Math.ceil(
                                                (end - start + 1) /
                                                    Math.max(1, goal),
                                            ).toLocaleString('ar-EG')}{' '}
                                            يومًا لإتمام النطاق المختار، حسب
                                            التزامك اليومي.
                                        </p>
                                        <details className="wn-reading-advanced">
                                            <summary>
                                                <i
                                                    className="bi bi-sliders"
                                                    aria-hidden="true"
                                                />{' '}
                                                تخصيص الصفحات والهدف اليومي
                                            </summary>
                                            <p className="wn-caption mt-2">
                                                الافتراضي ختمة كاملة من الصفحة ١
                                                إلى ٦٠٤. عدّل النطاق إذا كنت بدأت
                                                القراءة بالفعل.
                                            </p>
                                            <div className="row g-2 mb-3">
                                                <label className="col-sm-4">
                                                    من صفحة
                                                    <input
                                                        className="form-control"
                                                        type="number"
                                                        required
                                                        min={1}
                                                        max={end}
                                                        value={start}
                                                        onChange={(event) =>
                                                            setStart(
                                                                Number(
                                                                    event.target
                                                                        .value,
                                                                ),
                                                            )
                                                        }
                                                    />
                                                </label>
                                                <label className="col-sm-4">
                                                    إلى صفحة
                                                    <input
                                                        className="form-control"
                                                        type="number"
                                                        required
                                                        min={start}
                                                        max={604}
                                                        value={end}
                                                        onChange={(event) =>
                                                            setEnd(
                                                                Number(
                                                                    event.target
                                                                        .value,
                                                                ),
                                                            )
                                                        }
                                                    />
                                                </label>
                                                <label className="col-sm-4">
                                                    وردك اليومي · عدد الصفحات
                                                    <input
                                                        className="form-control"
                                                        type="number"
                                                        required
                                                        min={1}
                                                        max={604}
                                                        value={goal}
                                                        onChange={(event) =>
                                                            setGoal(
                                                                Number(
                                                                    event.target
                                                                        .value,
                                                                ),
                                                            )
                                                        }
                                                    />
                                                </label>
                                            </div>
                                        </details>
                                        <button
                                            className="btn wn-btn"
                                            disabled={reading.working}
                                        >
                                            ابدأ الختمة
                                        </button>
                                    </form>
                                </details>
                            </div>
                        </>
                    )}
                {reading.error && (
                    <p role="alert" className="alert alert-warning">
                        {reading.error}
                    </p>
                )}
                {notice && (
                    <p role="status" className="wn-caption">
                        {notice}
                    </p>
                )}
            </div>
        </>
    );
}
