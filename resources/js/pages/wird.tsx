import { Link } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import { useAdhan } from '@/contexts/AdhanContext';
import { useEffect } from 'react';
import { useReading } from '@/contexts/ReadingContext';
import { useQuranPlayback } from '@/contexts/QuranContext';
import { khatmaProgress } from '@/types/reading';
import { quran } from '@/routes';
import ReadingAccount from './components/ReadingAccount';
import PageTopbar from './components/PageTopbar';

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
            setNotice(
                'تم حفظ إعداد التذكير على الجهاز، تابع حالة المزامنة أعلاه.',
            );
    }
    const mushaf = useQuranPlayback();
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
                'تم حفظ الختمة على الجهاز، وستظهر على أجهزتك بعد المزامنة.',
            );
        }
    }
    return (
        <>
            <PageTopbar title="الورد اليومي" />
            <div className="wn-content">
                <header className="wn-page-heading">
                    <div>
                        <h1>وردك وختماتك</h1>
                        <p className="wn-muted">
                            إنجازك هو الصفحات التي تؤكد قراءتها بنفسك، ومستقل عن
                            التصفح والاستماع.
                        </p>
                    </div>
                </header>
                <ReadingAccount />
                {reading.snapshot &&
                    !reading.snapshot.requires_verification && (
                        <>
                            {khatma && progress && (
                                <section className="wn-card wn-wird-summary mb-3 wn-form">
                                    <label
                                        className="form-label"
                                        htmlFor="active-khatma"
                                    >
                                        الختمة المختارة
                                    </label>
                                    <select
                                        id="active-khatma"
                                        className="form-select mb-3"
                                        value={khatma.id}
                                        onChange={(event) =>
                                            reading.selectKhatma(
                                                event.target.value,
                                            )
                                        }
                                    >
                                        {reading.snapshot.khatmas.map(
                                            (item) => (
                                                <option
                                                    key={item.id}
                                                    value={item.id}
                                                >
                                                    {item.title}
                                                </option>
                                            ),
                                        )}
                                    </select>
                                    <h2 className="wn-title">{khatma.title}</h2>
                                    <p>
                                        قرأت اليوم{' '}
                                        {progress.today.toLocaleString('ar-EG')}{' '}
                                        من هدف{' '}
                                        {khatma.daily_goal.toLocaleString(
                                            'ar-EG',
                                        )}{' '}
                                        صفحات · المتبقي اليوم{' '}
                                        {progress.remainingToday.toLocaleString(
                                            'ar-EG',
                                        )}
                                    </p>
                                    <div
                                        className="wn-progress mb-2"
                                        role="progressbar"
                                        aria-label="إنجاز الختمة المؤكد"
                                        aria-valuemin={0}
                                        aria-valuemax={progress.total}
                                        aria-valuenow={progress.completed}
                                    >
                                        <div
                                            className="wn-progress-fill"
                                            style={{
                                                width: `${(100 * progress.completed) / progress.total}%`,
                                            }}
                                        />
                                    </div>
                                    <p className="wn-caption">
                                        إجمالي الختمة: {progress.completed} /{' '}
                                        {progress.total} صفحة · توقيت اليوم:{' '}
                                        {khatma.timezone}
                                    </p>
                                    {progress.next ? (
                                        <Link
                                            className="btn wn-btn"
                                            href={quran.url()}
                                            onClick={() =>
                                                mushaf.goToPage(progress.next!)
                                            }
                                        >
                                            متابعة الورد من الصفحة{' '}
                                            {progress.next.toLocaleString(
                                                'ar-EG',
                                            )}
                                        </Link>
                                    ) : (
                                        <p role="status">
                                            اكتملت الختمة. تقبّل الله منك.
                                        </p>
                                    )}
                                </section>
                            )}
                            <section className="wn-card wn-form mb-3">
                                <h2 className="wn-title">تذكير الورد اليومي</h2>
                                <form
                                    onSubmit={(event) =>
                                        void saveReminder(event)
                                    }
                                >
                                    <label className="d-block my-2">
                                        <input
                                            type="checkbox"
                                            checked={reminderEnabled}
                                            onChange={(event) =>
                                                setReminderEnabled(
                                                    event.target.checked,
                                                )
                                            }
                                        />{' '}
                                        تذكيري إذا لم أُكمل هدف القراءة اليوم
                                    </label>
                                    <label className="d-block mb-2">
                                        وقت التذكير
                                        <input
                                            className="form-control"
                                            type="time"
                                            required
                                            value={reminderTime}
                                            onChange={(event) =>
                                                setReminderTime(
                                                    event.target.value,
                                                )
                                            }
                                        />
                                    </label>
                                    <button
                                        className="btn wn-btn"
                                        disabled={reading.working}
                                    >
                                        حفظ التذكير
                                    </button>
                                </form>
                                <p className="wn-caption mt-2">
                                    التوقيت:{' '}
                                    {
                                        Intl.DateTimeFormat().resolvedOptions()
                                            .timeZone
                                    }
                                    . التذكير يعمل أثناء فتح الموقع أو بقاء
                                    تطبيق سطح المكتب قيد التشغيل في الخلفية.
                                    إغلاق المتصفح بالكامل يحتاج دعم Web Push
                                    لاحقًا؛ الخروج الكامل من التطبيق يوقف التذكير.
                                </p>
                                {notificationError && (
                                    <p className="text-warning" role="alert">
                                        {notificationError}
                                    </p>
                                )}
                            </section>
                            <section className="wn-card wn-form mb-3">
                                <h2 className="wn-title">إنشاء ختمة جديدة</h2>
                                <form onSubmit={(event) => void create(event)}>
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
                                                            event.target.value,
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
                                                            event.target.value,
                                                        ),
                                                    )
                                                }
                                            />
                                        </label>
                                        <label className="col-sm-4">
                                            هدف الصفحات يوميًا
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
                                                            event.target.value,
                                                        ),
                                                    )
                                                }
                                            />
                                        </label>
                                    </div>
                                    <button
                                        className="btn wn-btn"
                                        disabled={reading.working}
                                    >
                                        بدء الختمة
                                    </button>
                                </form>
                            </section>
                        </>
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
