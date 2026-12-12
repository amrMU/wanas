import { useRef, useState } from 'react';
import { Link } from '@inertiajs/react';
import { useReading } from '@/contexts/ReadingContext';
import { useQuran } from '@/hooks/useQuran';
import { khatmaProgress } from '@/types/reading';
import { wird } from '@/routes';

export default function QuranReadingProgress() {
    const reading = useReading();
    const quran = useQuran();
    const [saving, setSaving] = useState(false);
    const [notice, setNotice] = useState('');
    const currentPage = useRef(quran.page);
    currentPage.current = quran.page;
    const khatma = reading.khatma;
    const progress = khatma ? khatmaProgress(khatma) : null;
    const recorded = khatma?.pages.some((item) => item.page === quran.page);
    const inRange =
        !!khatma &&
        quran.page >= khatma.start_page &&
        quran.page <= khatma.end_page;
    const available = !!khatma && !reading.snapshot?.requires_verification;
    async function complete() {
        if (saving || reading.working || !available || !inRange || recorded)
            return;
        const page = quran.page;
        setSaving(true);
        try {
            if (await reading.complete(page)) {
                setNotice(
                    `تم احتساب الصفحة ${page.toLocaleString('ar-EG')} في وردك وختمتك.`,
                );
                if (currentPage.current === page && page < khatma!.end_page)
                    quran.goToPage(page + 1);
            }
        } finally {
            setSaving(false);
        }
    }
    return (
        <section className="wn-reading-dock" aria-label="تسجيل إنجاز القراءة">
            <div className="wn-reading-dock-heading">
                <span className="wn-section-icon">
                    <i className="bi bi-bookmark-check" aria-hidden="true" />
                </span>
                <div>
                    <h2>وردك من الختمة</h2>
                    <p>{available ? khatma.title : 'كل صفحة، خطوة في ختمتك'}</p>
                </div>
                {progress && (
                    <span className="wn-dock-count">
                        {progress.today.toLocaleString('ar-EG')}
                        <small>صفحات اليوم</small>
                    </span>
                )}
            </div>
            {available ? (
                <>
                    <div
                        className="wn-dock-track"
                        role="progressbar"
                        aria-label="تقدم ورد اليوم"
                        aria-valuemin={0}
                        aria-valuemax={khatma.daily_goal}
                        aria-valuenow={Math.min(
                            progress!.today,
                            khatma.daily_goal,
                        )}
                    >
                        <span
                            style={{
                                width: `${Math.min(100, (progress!.today / khatma.daily_goal) * 100)}%`,
                            }}
                        />
                    </div>
                    <p className="wn-caption">
                        {recorded
                            ? 'هذه الصفحة محسوبة بالفعل؛ تابع القراءة إلى الصفحة التالية.'
                            : inRange
                              ? 'أتممت الصفحة؟ سجّلها وواصل. تُحسب في ورد اليوم والختمة معًا.'
                              : 'هذه الصفحة خارج نطاق ختمتك الحالية. يمكنك تصفحها دون احتسابها.'}
                    </p>
                    {recorded && quran.page < khatma.end_page ? (
                        <button
                            className="btn wn-btn wn-dock-action"
                            type="button"
                            onClick={() => quran.goToPage(quran.page + 1)}
                        >
                            متابعة للصفحة التالية{' '}
                            <i
                                className="bi bi-arrow-left"
                                aria-hidden="true"
                            />
                        </button>
                    ) : (
                        <button
                            className="btn wn-btn wn-dock-action"
                            type="button"
                            disabled={
                                saving ||
                                reading.working ||
                                recorded ||
                                !inRange
                            }
                            onClick={() => void complete()}
                        >
                            {saving
                                ? 'جارٍ حفظ إنجازك…'
                                : recorded
                                  ? 'تم احتساب الصفحة'
                                  : quran.page < khatma.end_page
                                    ? 'أتممت الصفحة · التالية'
                                    : 'أتممت الصفحة · حفظ الإنجاز'}
                            <i
                                className="bi bi-check2-circle"
                                aria-hidden="true"
                            />
                        </button>
                    )}
                </>
            ) : (
                <p>
                    ابدأ ختمة، وسنربط صفحاتك المقروءة بوردك اليومي في مكان واحد.
                </p>
            )}
            <div className="wn-dock-footer">
                <Link href={wird.url()}>
                    {available ? 'عرض وردي وختمتي' : 'إعداد وردي'}
                </Link>
                <span>
                    {reading.syncing
                        ? 'جارٍ حفظ تقدّمك…'
                        : reading.pending
                          ? 'محفوظ على الجهاز'
                          : 'التصفح لا يُحسب قراءة'}
                </span>
            </div>
            {notice && (
                <p role="status" className="wn-dock-feedback">
                    {notice}
                </p>
            )}
            {reading.error && (
                <p role="alert" className="text-warning">
                    {reading.error}
                </p>
            )}
        </section>
    );
}
