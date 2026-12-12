import { Link } from '@inertiajs/react';
import type { CSSProperties } from 'react';
import { useReading } from '@/contexts/ReadingContext';
import { useQuranPlayback } from '@/contexts/QuranContext';
import { khatmaProgress } from '@/types/reading';
import { quran } from '@/routes';

const number = (value: number) => value.toLocaleString('ar-EG');

export default function ReadingJourney() {
    const reading = useReading();
    const mushaf = useQuranPlayback();
    const khatma = reading.khatma;
    if (!khatma) return null;
    const progress = khatmaProgress(khatma);
    const dailyTarget = Math.min(
        khatma.daily_goal,
        progress.total - progress.completed + progress.today,
    );
    const dailyPercent = dailyTarget
        ? Math.min(100, (progress.today / dailyTarget) * 100)
        : 100;
    const complete = progress.next === null;
    const dailyDone = progress.remainingToday === 0;
    const percent = Math.round((progress.completed / progress.total) * 100);
    return (
        <section className="wn-journey" aria-label="وردك اليومي وتقدم ختمتك">
            <div className="wn-journey-top">
                <span>
                    <i className="bi bi-stars" aria-hidden="true" /> رحلة يطمئن
                    بها قلبك
                </span>
                <span className="wn-journey-status" role="status">
                    {reading.syncing
                        ? 'جارٍ حفظ تقدّمك…'
                        : reading.pending
                          ? 'محفوظ على جهازك'
                          : 'قراءاتك محفوظة'}
                </span>
            </div>
            <div className="wn-journey-main">
                <div>
                    <span className="wn-journey-eyebrow">
                        وردك اليومي · من {khatma.title}
                    </span>
                    <h2>
                        {complete
                            ? 'أتممت الرحلة، تقبّل الله منك'
                            : dailyDone
                              ? 'أتممت ورد اليوم، بارك الله لك'
                              : 'وقت قليل، وأثر يبقى'}
                    </h2>
                    <p>
                        {dailyDone
                            ? 'كل صفحة قرأتها اليوم قرّبتك من إتمام ختمتك.'
                            : `متبقّي ${number(progress.remainingToday)} صفحات من وردك اليوم. نكملها معًا؟`}
                    </p>
                    {progress.next !== null && (
                        <Link
                            href={quran.url()}
                            className="wn-journey-cta"
                            onClick={() => mushaf.goToPage(progress.next!)}
                        >
                            <i className="bi bi-book" aria-hidden="true" />
                            {dailyDone ? 'أقرأ المزيد' : 'أكمل وردي'}
                            <span>من صفحة {number(progress.next)}</span>
                            <i
                                className="bi bi-arrow-left"
                                aria-hidden="true"
                            />
                        </Link>
                    )}
                </div>
                <div
                    className="wn-journey-ring"
                    style={
                        {
                            '--reading-angle': `${dailyPercent * 3.6}deg`,
                        } as CSSProperties
                    }
                    role="progressbar"
                    aria-label="صفحات ورد اليوم"
                    aria-valuemin={0}
                    aria-valuemax={Math.max(dailyTarget, progress.today)}
                    aria-valuenow={progress.today}
                >
                    <div>
                        <strong>{number(progress.today)}</strong>
                        <span>من {number(dailyTarget)} صفحات</span>
                        <small>
                            {dailyDone ? 'ورد اليوم مكتمل' : 'قرأت اليوم'}
                        </small>
                    </div>
                </div>
            </div>
            <div className="wn-journey-total">
                <div className="wn-journey-total-heading">
                    <div>
                        <span>تقدّم الختمة</span>
                        <h3>{khatma.title}</h3>
                    </div>
                    <strong>{number(percent)}٪</strong>
                </div>
                <div
                    className="wn-journey-track"
                    role="progressbar"
                    aria-label="تقدم الختمة"
                    aria-valuemin={0}
                    aria-valuemax={progress.total}
                    aria-valuenow={progress.completed}
                >
                    <span style={{ width: `${percent}%` }} />
                </div>
                <div className="wn-journey-total-caption">
                    <span>
                        {number(progress.completed)} من {number(progress.total)}{' '}
                        صفحة
                    </span>
                    <span>ورد اليوم محسوب ضمن الختمة</span>
                </div>
            </div>
            {(reading.snapshot?.khatmas.length ?? 0) > 1 && (
                <label className="wn-journey-switch">
                    متابعة ختمة أخرى
                    <select
                        className="form-select"
                        value={khatma.id}
                        onChange={(event) =>
                            reading.selectKhatma(event.target.value)
                        }
                    >
                        {reading.snapshot?.khatmas.map((item) => (
                            <option key={item.id} value={item.id}>
                                {item.title}
                            </option>
                        ))}
                    </select>
                </label>
            )}
        </section>
    );
}
