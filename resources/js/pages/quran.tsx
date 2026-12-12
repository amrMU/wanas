import { Fragment, useEffect } from 'react';
import { Link } from '@inertiajs/react';
import { useReading } from '@/contexts/ReadingContext';
import { wird } from '@/routes';
import { useQuran } from '@/hooks/useQuran';
import PageTopbar from './components/PageTopbar';
import QuranSearch from './components/QuranSearch';
import QuranAyah from './components/QuranAyah';
import {
    QuranDivisionMarker,
    QuranMarkersGuide,
} from './components/QuranMarkers';

const labels = {
    stopped: 'اختر آية أو استمع من بداية الصفحة.',
    loading: 'جارٍ تحميل التلاوة…',
    playing: 'التلاوة قيد التشغيل',
    interrupted: 'متوقف مؤقتًا أثناء الأذان والدعاء',
    error: 'تعذر تشغيل التلاوة. اضغط استماع للمحاولة من الآية الحالية.',
};

export default function Quran() {
    const quran = useQuran();
    const reading = useReading();
    const active = ['playing', 'loading', 'interrupted'].includes(quran.status);
    useEffect(() => {
        if (quran.selectedId !== null)
            document
                .getElementById(`ayah-${quran.selectedId}`)
                ?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }, [quran.selectedId]);
    return (
        <>
            <PageTopbar title="المصحف الكريم" />
            <div className="wn-content">
                <header className="wn-page-heading">
                    <div>
                        <h1>المصحف الكريم</h1>
                        <div className="wn-muted">
                            اقرأ، وابحث، واستمع مع تقليب الصفحات تلقائيًا.
                        </div>
                    </div>
                    <span className="wn-chip">رواية حفص · النص العثماني</span>
                </header>
                {!quran.library && !quran.error && (
                    <div
                        className="wn-card placeholder-glow"
                        role="status"
                        aria-busy="true"
                    >
                        جارٍ تحميل المصحف وفهرس البحث…
                        <div className="placeholder mt-3 col-12" />
                        <div className="placeholder mt-3 col-9" />
                    </div>
                )}
                {quran.error && (
                    <div className="wn-card" role="alert">
                        <p>{quran.error}</p>
                        <button
                            className="btn wn-btn"
                            onClick={quran.retry}
                            type="button"
                        >
                            إعادة المحاولة
                        </button>
                    </div>
                )}
                {quran.library && (
                    <div className="wn-reader-grid">
                        <aside className="wn-reader-tools wn-form">
                            <section className="wn-card">
                                <h2 className="wn-title mb-3">التلاوة</h2>
                                <div className="form-label">القارئ</div>
                                <p>مشاري راشد العفاسي</p>
                                <button
                                    className="btn wn-btn w-100"
                                    onClick={quran.toggle}
                                    type="button"
                                >
                                    <i
                                        aria-hidden="true"
                                        className={`bi ${active ? 'bi-stop-fill' : 'bi-play-fill'}`}
                                    />{' '}
                                    {active ? 'إيقاف التلاوة' : 'استماع'}
                                </button>
                                {reading.snapshot?.positions.some(
                                    (item) => item.stream === 'listen',
                                ) && (
                                    <button
                                        type="button"
                                        className="btn wn-btn-outline mt-2 w-100"
                                        onClick={quran.resumeListening}
                                    >
                                        استكمال آخر استماع محفوظ
                                    </button>
                                )}
                                <div className="wn-caption mt-2" role="status">
                                    {labels[quran.status]}
                                </div>
                                <p className="wn-caption mt-2">
                                    تُظلّل الآية أثناء التلاوة، وتُقلب الصفحة تلقائيًا
                                    عند انتهائها.
                                </p>
                            </section>
                            <section className="wn-card">
                                <h2 className="wn-title mb-3">الانتقال</h2>
                                <label className="form-label" htmlFor="surah">
                                    السورة
                                </label>
                                <select
                                    className="form-select mb-3"
                                    id="surah"
                                    value={
                                        quran.verses.find(
                                            (verse) =>
                                                verse.id === quran.selectedId,
                                        )?.surah ??
                                        quran.verses[0]?.surah ??
                                        1
                                    }
                                    onChange={(event) => {
                                        const verse = quran.surahs.find(
                                            (verse) =>
                                                verse.surah ===
                                                Number(event.target.value),
                                        );
                                        if (verse) quran.select(verse);
                                    }}
                                >
                                    {quran.surahs.map((verse) => (
                                        <option
                                            key={verse.surah}
                                            value={verse.surah}
                                        >
                                            {verse.surahName}
                                        </option>
                                    ))}
                                </select>
                                <QuranSearch
                                    query={quran.query}
                                    setQuery={quran.setQuery}
                                    search={quran.search}
                                    onSelect={quran.select}
                                />
                            </section>
                        </aside>
                        <div>
                            <article
                                key={quran.turn}
                                className={`wn-reader-paper ${quran.turn > 0 ? 'wn-page-turn' : ''}`}
                                aria-label={`صفحة ${quran.page}`}
                            >
                                <div className="wn-reader-inner">
                                    {quran.verses[0] && (
                                        <div className="wn-quran-page-section">
                                            الجزء{' '}
                                            {quran.verses[0].juz.toLocaleString(
                                                'ar-EG',
                                            )}
                                            {' · '}الحزب{' '}
                                            {Math.ceil(
                                                quran.verses[0].hizbQuarter / 4,
                                            ).toLocaleString('ar-EG')}
                                        </div>
                                    )}
                                    <div className="wn-quran-text" dir="rtl">
                                        {quran.verses.map((verse, index) => (
                                            <Fragment key={verse.id}>
                                                {(index === 0 ||
                                                    quran.verses[index - 1]
                                                        .surah !==
                                                        verse.surah) && (
                                                    <h2 className="wn-surah-title">
                                                        {verse.surahName}
                                                    </h2>
                                                )}
                                                <QuranDivisionMarker
                                                    verse={verse}
                                                />
                                                <QuranAyah
                                                    verse={verse}
                                                    selected={
                                                        quran.selectedId ===
                                                        verse.id
                                                    }
                                                    onSelect={quran.select}
                                                />
                                            </Fragment>
                                        ))}
                                    </div>
                                    <div className="wn-reader-footer">
                                        {quran.page.toLocaleString('ar-EG')}
                                    </div>
                                </div>
                            </article>
                            <nav
                                className="wn-reader-pagination"
                                aria-label="صفحات المصحف"
                            >
                                <button
                                    className="btn wn-btn-outline"
                                    disabled={quran.page === 1}
                                    onClick={() =>
                                        quran.goToPage(quran.page - 1)
                                    }
                                    type="button"
                                >
                                    السابقة
                                </button>
                                <span className="wn-caption" aria-live="polite">
                                    صفحة {quran.page.toLocaleString('ar-EG')} من
                                    ٦٠٤
                                </span>
                                <button
                                    className="btn wn-btn-outline"
                                    disabled={quran.page === 604}
                                    onClick={() =>
                                        quran.goToPage(quran.page + 1)
                                    }
                                    type="button"
                                >
                                    التالية
                                </button>
                            </nav>
                            <QuranMarkersGuide />
                            <section className="wn-card mt-3">
                                <h2 className="wn-title">تسجيل القراءة</h2>
                                {reading.khatma ? (
                                    <>
                                        <p className="wn-caption">
                                            الختمة: {reading.khatma.title}.
                                            التصفح والاستماع لا يضيفان صفحات
                                            للورد.
                                        </p>
                                        <button
                                            className="btn wn-btn"
                                            type="button"
                                            disabled={
                                                reading.working ||
                                                reading.khatma.pages.some(
                                                    (item) =>
                                                        item.page ===
                                                        quran.page,
                                                )
                                            }
                                            onClick={() =>
                                                void reading.complete(
                                                    quran.page,
                                                )
                                            }
                                        >
                                            {reading.khatma.pages.some(
                                                (item) =>
                                                    item.page === quran.page,
                                            )
                                                ? 'هذه الصفحة مسجّلة كمقروءة'
                                                : `تمت قراءة الصفحة ${quran.page.toLocaleString('ar-EG')}`}
                                        </button>
                                        <p
                                            role="status"
                                            className="wn-caption mt-2"
                                        >
                                            {reading.syncing
                                                ? 'جارٍ المزامنة…'
                                                : reading.pending
                                                  ? 'محفوظ على الجهاز وبانتظار المزامنة.'
                                                  : 'لا توجد تغييرات قراءة بانتظار المزامنة.'}
                                        </p>
                                    </>
                                ) : (
                                    <p>
                                        سجّل الدخول وأنشئ ختمة لتسجيل إنجاز
                                        القراءة.
                                    </p>
                                )}
                                <Link
                                    className="wn-text-link"
                                    href={wird.url()}
                                >
                                    إدارة الورد والحساب
                                </Link>
                                {reading.error && (
                                    <p
                                        role="alert"
                                        className="text-warning mt-2"
                                    >
                                        {reading.error}
                                    </p>
                                )}
                            </section>
                            <button
                                className="btn wn-btn mt-3"
                                onClick={quran.bookmark}
                                type="button"
                            >
                                <i
                                    aria-hidden="true"
                                    className="bi bi-bookmark"
                                />{' '}
                                حفظ الموضع
                            </button>
                            <div className="wn-caption mt-2" role="status">
                                {quran.notice}
                            </div>
                            <p className="wn-caption mt-3">
                                النص والتلاوة:{' '}
                                <a
                                    href="https://alquran.cloud"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    Al Quran Cloud
                                </a>
                                . توزيع الصفحات وفق مصحف المدينة؛ العرض النصي
                                يعيد ترتيب السطور بحسب حجم النافذة. التلاوة تحتاج
                                اتصالًا بالإنترنت.
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
