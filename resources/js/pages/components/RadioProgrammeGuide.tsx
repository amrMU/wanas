import { useEffect, useState } from 'react';
import { useRadio } from '@/contexts/RadioContext';
import { useRadioGuide } from '@/contexts/RadioGuideContext';
import {
    currentProgrammes,
    guideIsFresh,
    radioProgrammeState,
} from '@/lib/radioGuide';
import { radioStations } from '@/lib/radio';

const stateLabels = {
    past: 'انتهى موعده',
    current: 'الآن حسب الجدول',
    next: 'قادم',
    cancelled: 'ملغى',
};

export default function RadioProgrammeGuide() {
    const { station } = useRadio();
    const {
        guide,
        loading,
        error,
        saving,
        follows,
        refresh,
        follow,
        unfollow,
    } = useRadioGuide();
    const [now, setNow] = useState(Date.now);
    const [filter, setFilter] = useState<'all' | 'past' | 'next'>('all');
    const [lead, setLead] = useState(5);
    useEffect(() => {
        const timer = window.setInterval(() => setNow(Date.now()), 15000);
        return () => window.clearInterval(timer);
    }, []);
    const format = (date: string) =>
        new Date(date).toLocaleTimeString('ar-EG', {
            timeZone: guide?.timezone,
            hour: 'numeric',
            minute: '2-digit',
        });
    const fresh = guide ? guideIsFresh(guide, now) : false;
    const timeline = guide ? currentProgrammes(guide, now) : null;
    const available = guide && guide.status !== 'unavailable';
    const programmes =
        guide?.programs.filter(
            (program) =>
                filter === 'all' ||
                radioProgrammeState(program, now) === filter,
        ) ?? [];

    return (
        <section
            className="wn-card wn-radio-guide"
            aria-labelledby="radio-guide-heading"
        >
            <div className="wn-radio-toolbar">
                <div>
                    <span className="wn-caption">{station.name}</span>
                    <h2 id="radio-guide-heading">دليل البرامج والتذكيرات</h2>
                </div>
                <button
                    className="btn wn-btn-outline"
                    type="button"
                    disabled={loading}
                    onClick={refresh}
                >
                    <i
                        className={`bi ${loading ? 'bi-hourglass-split' : 'bi-arrow-clockwise'}`}
                        aria-hidden="true"
                    />{' '}
                    تحديث الجدول
                </button>
            </div>
            {error && (
                <div className="alert alert-warning" role="alert">
                    {error}
                </div>
            )}
            {loading && !guide && (
                <div className="placeholder-glow" role="status">
                    <span className="placeholder col-8" />
                    <span className="placeholder col-5" />
                    <p>جارٍ تحميل جدول الإذاعة…</p>
                </div>
            )}
            {!loading && !available && (
                <div className="wn-radio-guide-empty">
                    <i className="bi bi-calendar2-week" aria-hidden="true" />
                    <h3>جدول هذه الإذاعة غير متاح حاليًا</h3>
                    <p>
                        لم يتوفر مصدر مؤرّخ موثوق للمواعيد. يمكنك الاستماع للبث،
                        وستظهر متابعة البرامج عند توفر جدولها.
                    </p>
                    {guide && (
                        <a
                            href={guide.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            زيارة موقع {guide.sourceName}{' '}
                            <i
                                className="bi bi-arrow-up-left"
                                aria-hidden="true"
                            />
                        </a>
                    )}
                </div>
            )}
            {available && (
                <>
                    <p className="wn-caption">
                        المواعيد بتوقيت الإذاعة ({guide.timezone}) · {guide.date}
                        . المعروض حسب الجدول المعلن؛ قد يتغيّر البث الفعلي أو
                        يتأخر بث الإنترنت.
                    </p>
                    {!fresh && (
                        <div className="alert alert-warning" role="status">
                            تعذر تأكيد أحدث نسخة من الجدول. التذكيرات متوقفة
                            لهذا الجدول حتى تحديثه.
                        </div>
                    )}
                    <div className="wn-radio-timeline">
                        {(
                            [
                                ['السابق', timeline?.previous],
                                ['الآن حسب الجدول', timeline?.current],
                                ['التالي', timeline?.next],
                            ] as const
                        ).map(([label, program]) => (
                            <div
                                key={label}
                                className={
                                    label === 'الآن حسب الجدول'
                                        ? 'is-current'
                                        : ''
                                }
                            >
                                <span className="wn-caption">{label}</span>
                                <strong>
                                    {program?.title ??
                                        'لا تتوفر بيانات لهذه الفترة'}
                                </strong>
                                {program && (
                                    <span className="wn-caption">
                                        {format(program.startsAt)} –{' '}
                                        {format(program.endsAt)}
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>
                    <div className="wn-radio-guide-controls">
                        <div className="wn-radio-filters">
                            {(
                                [
                                    ['all', 'الجدول كاملًا'],
                                    ['past', 'ما فات'],
                                    ['next', 'القادم'],
                                ] as const
                            ).map(([value, label]) => (
                                <button
                                    type="button"
                                    key={value}
                                    aria-pressed={filter === value}
                                    className={`wn-filter ${filter === value ? 'active' : ''}`}
                                    onClick={() => setFilter(value)}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                        <label className="wn-caption">
                            موعد التذكير{' '}
                            <select
                                className="form-select form-select-sm"
                                value={lead}
                                onChange={(event) =>
                                    setLead(Number(event.target.value))
                                }
                            >
                                <option value={0}>عند البداية</option>
                                <option value={5}>قبل ٥ دقائق</option>
                                <option value={10}>قبل ١٠ دقائق</option>
                                <option value={15}>قبل ١٥ دقيقة</option>
                            </select>
                        </label>
                    </div>
                    <div className="wn-programme-list">
                        {programmes.map((program) => {
                            const state = radioProgrammeState(program, now);
                            const followed = follows.find(
                                (item) =>
                                    item.stationId === station.id &&
                                    item.programId === program.programId,
                            );
                            return (
                                <article
                                    key={program.id}
                                    className={`wn-programme-row ${state === 'current' ? 'is-current' : ''}`}
                                >
                                    <div className="wn-programme-time">
                                        <time dateTime={program.startsAt}>
                                            {format(program.startsAt)}
                                        </time>
                                        <span className="wn-caption">
                                            {format(program.endsAt)}
                                        </span>
                                    </div>
                                    <div className="wn-programme-info">
                                        <h3>{program.title}</h3>
                                        <span className="wn-caption">
                                            {stateLabels[state]}
                                            {state === 'next'
                                                ? ` · يبدأ بعد ${Math.ceil((Date.parse(program.startsAt) - now) / 60000).toLocaleString('ar-EG')} دقيقة`
                                                : ''}
                                        </span>
                                        {followed && (
                                            <p className="wn-caption mb-0">
                                                متابَع ·{' '}
                                                {followed.leadMinutes === 0
                                                    ? 'التذكير عند البداية'
                                                    : `التذكير قبل ${followed.leadMinutes.toLocaleString('ar-EG')} دقائق`}
                                            </p>
                                        )}
                                    </div>
                                    <button
                                        className={`btn ${followed ? 'wn-btn' : 'wn-btn-outline'}`}
                                        type="button"
                                        disabled={
                                            saving ||
                                            (!followed &&
                                                (!fresh ||
                                                    state === 'cancelled'))
                                        }
                                        aria-pressed={!!followed}
                                        aria-label={`${followed ? 'إلغاء متابعة' : 'متابعة'} ${program.title}`}
                                        onClick={() =>
                                            void (followed
                                                ? unfollow(
                                                      station.id,
                                                      program.programId,
                                                  )
                                                : follow(program, lead))
                                        }
                                    >
                                        <i
                                            aria-hidden="true"
                                            className={`bi ${followed ? 'bi-bell-fill' : 'bi-bell'}`}
                                        />
                                        <span>
                                            {followed ? 'متابَع' : 'ذكّرني'}
                                        </span>
                                    </button>
                                </article>
                            );
                        })}
                    </div>
                    {programmes.length === 0 && (
                        <p className="wn-caption p-3" role="status">
                            لا توجد برامج منشورة ضمن هذا الاختيار.
                        </p>
                    )}
                    <p className="wn-caption mt-3 mb-0">
                        المصدر:{' '}
                        <a
                            href={guide.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            {guide.sourceName}
                        </a>
                        {guide.updatedAt &&
                            ` · تحديث المصدر: ${new Date(guide.updatedAt).toLocaleString('ar-EG')}`}
                        {guide.fetchedAt &&
                            ` · آخر تحقق: ${new Date(guide.fetchedAt).toLocaleString('ar-EG')}`}
                    </p>
                </>
            )}
            {follows.length > 0 && (
                <details className="mt-3">
                    <summary>
                        البرامج المتابَعة (
                        {follows.length.toLocaleString('ar-EG')})
                    </summary>
                    {follows.map((item) => (
                        <div
                            key={`${item.stationId}.${item.programId}`}
                            className="d-flex justify-content-between align-items-center gap-2 mt-2"
                        >
                            <span className="wn-caption">
                                {guide?.stationId === item.stationId
                                    ? (guide.programs.find(
                                          (program) =>
                                              program.programId ===
                                              item.programId,
                                      )?.title ?? 'برنامج محفوظ')
                                    : 'برنامج محفوظ'}{' '}
                                ·{' '}
                                {
                                    radioStations.find(
                                        (entry) => entry.id === item.stationId,
                                    )?.name
                                }
                            </span>
                            <button
                                type="button"
                                className="btn wn-btn-outline"
                                disabled={saving}
                                onClick={() =>
                                    void unfollow(
                                        item.stationId,
                                        item.programId,
                                    )
                                }
                            >
                                إلغاء المتابعة
                            </button>
                        </div>
                    ))}
                </details>
            )}
            <p className="wn-caption mt-3 mb-0">
                متابعة البرنامج تشمل مواعيده القادمة المنشورة والتنبيه عند تغيير
                الموعد أو إلغائه في المصدر. «ما فات» يعرض المواعيد السابقة، ولا
                يسجّل البث.
            </p>
        </section>
    );
}
