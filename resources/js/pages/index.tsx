import { Head, Link } from '@inertiajs/react';
import { useReading } from '@/contexts/ReadingContext';
import { khatmaProgress } from '@/types/reading';
import { useTodayPrayerTimes, useNextPrayer } from '@/hooks/usePrayerData';
import { prayers, radio, wird } from '@/routes';
import PageTopbar from './components/PageTopbar';
import PrayerHero from './components/PrayerHero';
import PrayerTable from './components/PrayerTable';

export default function Index() {
    const reading = useReading();
    const progress = reading.khatma ? khatmaProgress(reading.khatma) : null;
    const schedule = useTodayPrayerTimes();
    const nextPrayer = useNextPrayer(
        schedule.data.today,
        schedule.data.tomorrow,
    );
    const today = schedule.data.today;

    return (
        <>
            <Head title="اليوم" />
            <PageTopbar title="اليوم" />
            <div className="wn-content">
                <header className="wn-page-heading">
                    <div>
                        <h1>السلام عليكم ورحمة الله</h1>
                        <div className="wn-muted">
                            أهلاً بك في مساحتك الهادئة اليوم.
                        </div>
                    </div>
                    {today && (
                        <div className="wn-date text-start">
                            <div className="fw-bold">
                                {today.date.hijri.weekday.ar}،{' '}
                                {today.date.gregorian.day}{' '}
                                {new Date(
                                    Number(today.date.timestamp) * 1000,
                                ).toLocaleDateString('ar-EG', {
                                    month: 'long',
                                })}
                            </div>
                            <div className="wn-caption">
                                {today.date.hijri.day}{' '}
                                {today.date.hijri.month.ar}{' '}
                                {today.date.hijri.year} هـ
                            </div>
                        </div>
                    )}
                </header>

                <PrayerHero
                    error={schedule.error}
                    loading={schedule.loading}
                    nextPrayer={nextPrayer}
                />

                {today && (
                    <>
                        <div className="wn-section-heading">
                            <h2 className="wn-title">مواقيت الصلاة اليوم</h2>
                            <Link className="wn-text-link" href={prayers.url()}>
                                عرض التقويم
                                <i
                                    aria-hidden="true"
                                    className="bi bi-arrow-left-short"
                                ></i>
                            </Link>
                        </div>
                        <PrayerTable
                            activePrayer={
                                nextPrayer?.isTomorrow
                                    ? undefined
                                    : nextPrayer?.name
                            }
                            compact
                            day={today}
                        />
                    </>
                )}

                <div className="wn-home-bottom">
                    <section className="wn-card wn-home-link-card">
                        <div className="wn-icon-tile">
                            <i
                                aria-hidden="true"
                                className="bi bi-broadcast"
                            ></i>
                        </div>
                        <div>
                            <h2 className="wn-title">إذاعات القرآن</h2>
                            <p className="wn-caption mb-0">
                                استمع إلى تلاوة هادئة أثناء يومك.
                            </p>
                        </div>
                        <Link className="btn wn-btn-outline" href={radio.url()}>
                            فتح الإذاعات
                        </Link>
                    </section>
                    <section className="wn-card wn-wird-summary">
                        <div className="d-flex justify-content-between align-items-center">
                            <h2 className="wn-title">وردك اليومي</h2>
                            <span className="wn-chip">
                                {progress
                                    ? `${progress.today} / ${reading.khatma!.daily_goal} اليوم`
                                    : 'وردك مستقل عن موضع المصحف'}
                            </span>
                        </div>
                        <div className="wn-verse">
                            أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ
                        </div>
                        <div
                            aria-valuemax={progress?.total ?? 604}
                            aria-valuemin={0}
                            aria-valuenow={progress?.completed ?? 0}
                            className="wn-progress mb-2"
                            role="progressbar"
                            aria-label="إنجاز الختمة المؤكد"
                        >
                            <div
                                className="wn-progress-fill"
                                style={{
                                    width: `${progress ? (progress.completed / progress.total) * 100 : 0}%`,
                                }}
                            />
                        </div>
                        <div className="d-flex align-items-center justify-content-between">
                            <span className="wn-caption">
                                {progress
                                    ? `متبقي اليوم ${progress.remainingToday} صفحات`
                                    : 'أنشئ ختمة لتسجيل القراءة'}
                            </span>
                            <Link className="btn wn-btn" href={wird.url()}>
                                متابعة القراءة
                                <i
                                    aria-hidden="true"
                                    className="bi bi-arrow-left-short"
                                ></i>
                            </Link>
                        </div>
                    </section>
                </div>
            </div>
        </>
    );
}
