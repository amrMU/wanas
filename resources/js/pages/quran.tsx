import { Fragment, useEffect, useState } from 'react';
import { useReading } from '@/contexts/ReadingContext';
import { useQuran } from '@/hooks/useQuran';
import PageTopbar from './components/PageTopbar';
import QuranSearch from './components/QuranSearch';
import QuranAyah from './components/QuranAyah';
import QuranReadingProgress from './components/QuranReadingProgress';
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
    const [fontSize, setFontSize] = useState(30);
    const [focused, setFocused] = useState(false);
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
            <div
                className={`wn-content wn-mushaf-page ${focused ? 'is-focused' : ''}`}
            >
                <header className="wn-page-heading">
                    <div>
                        <span className="wn-page-eyebrow">
                            بين يديك، باب للطمأنينة
                        </span>
                        <h1>المصحف الكريم</h1>
                        <div className="wn-muted">
                            صفحة تقرؤها بتأنٍّ، وخطوة تُضاف إلى ختمتك.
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
                    <div className="wn-mushaf-toolbar">
                        <span>
                            <i className="bi bi-book" aria-hidden="true" />{' '}
                            {quran.verses[0]?.surahName}{' '}
                            <small>
                                · صفحة {quran.page.toLocaleString('ar-EG')}
                            </small>
                        </span>
                        <div className="wn-mushaf-controls">
                            <div role="group" aria-label="حجم خط المصحف">
                                <button
                                    type="button"
                                    aria-label="تصغير خط المصحف"
                                    disabled={fontSize <= 22}
                                    onClick={() =>
                                        setFontSize((value) => value - 2)
                                    }
                                >
                                    أ−
                                </button>
                                <span>حجم الخط</span>
                                <button
                                    type="button"
                                    aria-label="تكبير خط المصحف"
                                    disabled={fontSize >= 42}
                                    onClick={() =>
                                        setFontSize((value) => value + 2)
                                    }
                                >
                                    أ+
                                </button>
                            </div>
                            <button
                                type="button"
                                aria-pressed={focused}
                                onClick={() => setFocused(!focused)}
                            >
                                <i
                                    className={`bi ${focused ? 'bi-layout-sidebar' : 'bi-arrows-fullscreen'}`}
                                    aria-hidden="true"
                                />{' '}
                                {focused ? 'إظهار الأدوات' : 'قراءة هادئة'}
                            </button>
                        </div>
                    </div>
                )}
                {quran.library && (
                    <div className="wn-reader-grid">
                        <aside className="wn-reader-tools wn-form">
                            <details className="wn-card wn-mushaf-tool">
                                <summary className="wn-tool-heading">
                                    <span className="wn-section-icon">
                                        <i
                                            className="bi bi-headphones"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <h2 className="wn-title">استمع وتدبّر</h2>
                                </summary>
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
                            </details>
                            <details className="wn-card wn-mushaf-tool">
                                <summary className="wn-tool-heading">
                                    <span className="wn-section-icon">
                                        <i
                                            className="bi bi-search"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <h2 className="wn-title">إلى آية تحبها</h2>
                                </summary>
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
                            </details>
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
                                    <div
                                        className="wn-quran-text"
                                        dir="rtl"
                                        style={{ fontSize }}
                                    >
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
                                    <i
                                        className="bi bi-chevron-right"
                                        aria-hidden="true"
                                    />{' '}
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
                                    التالية{' '}
                                    <i
                                        className="bi bi-chevron-left"
                                        aria-hidden="true"
                                    />
                                </button>
                            </nav>
                            <QuranReadingProgress />
                            <QuranMarkersGuide />
                            <button
                                className="btn wn-btn-outline mt-3 wn-bookmark-action"
                                onClick={quran.bookmark}
                                type="button"
                            >
                                <i
                                    aria-hidden="true"
                                    className="bi bi-bookmark"
                                />{' '}
                                حفظ علامة للرجوع لاحقًا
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
