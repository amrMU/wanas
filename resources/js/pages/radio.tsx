import { useState } from 'react';
import { useRadio } from '@/contexts/RadioContext';
import { isRadioActive, radioStations, radioStatusLabels } from '@/lib/radio';
import PageTopbar from './components/PageTopbar';
import RadioProgrammeGuide from './components/RadioProgrammeGuide';

const countries = [
    'الكل',
    ...new Set(radioStations.map((item) => item.country)),
];
const normalize = (value: string) =>
    value
        .normalize('NFD')
        .replace(/[\u064B-\u065F\u0670]/g, '')
        .replace(/[أإآ]/g, 'ا')
        .replace(/ى/g, 'ي');

export default function Radio() {
    const {
        station,
        status,
        toggle,
        volume,
        setVolume,
        selectStation,
        favorites,
        toggleFavorite,
    } = useRadio();
    const [country, setCountry] = useState('الكل');
    const [query, setQuery] = useState('');
    const [favoritesOnly, setFavoritesOnly] = useState(false);
    const active = isRadioActive(status);
    const stations = radioStations.filter(
        (item) =>
            (country === 'الكل' || item.country === country) &&
            (!favoritesOnly || favorites.includes(item.id)) &&
            normalize(`${item.name} ${item.country} ${item.city}`).includes(
                normalize(query.trim()),
            ),
    );

    return (
        <>
            <PageTopbar title="إذاعات القرآن" />
            <div className="wn-content wn-radio-page">
                <header className="wn-radio-heading">
                    <div>
                        <span className="wn-radio-eyebrow">بث إذاعي مباشر</span>
                        <h1>إذاعات القرآن الكريم</h1>
                        <p className="wn-muted">
                            تلاوات وبرامج دينية وحفلات قرآنية وأمسيات دينية، بحسب
                            جدول كل إذاعة.
                        </p>
                    </div>
                    <span className="wn-radio-count">
                        <i className="bi bi-broadcast-pin" aria-hidden="true" />{' '}
                        {radioStations.length.toLocaleString('ar-EG')} إذاعات
                    </span>
                </header>

                <section
                    className={`wn-radio-stage ${status === 'playing' ? 'is-playing' : ''}`}
                    aria-label="المحطة المختارة"
                >
                    <div className="wn-radio-stage-art" aria-hidden="true">
                        <div className="wn-radio-orbit">
                            <i className="bi bi-broadcast-pin" />
                        </div>
                        <span>على أثير الإذاعة</span>
                    </div>
                    <div className="wn-radio-stage-info">
                        <span className="wn-radio-eyebrow">
                            {station.flag} {station.country} · {station.city}
                        </span>
                        <h2>{station.name}</h2>
                        <p>{station.description}</p>
                        <div className="wn-radio-state" role="status">
                            <span
                                className={
                                    status === 'playing' ? 'wn-live-dot' : ''
                                }
                            />
                            {radioStatusLabels[status]}
                        </div>
                        <div className="wn-radio-stage-controls">
                            <button
                                className="wn-radio-main-play"
                                type="button"
                                onClick={toggle}
                            >
                                <i
                                    aria-hidden="true"
                                    className={`bi ${active ? 'bi-stop-fill' : 'bi-play-fill'}`}
                                />
                                {active
                                    ? 'إيقاف البث'
                                    : status === 'error'
                                      ? 'إعادة المحاولة'
                                      : 'استمع الآن'}
                            </button>
                            <label className="wn-radio-volume">
                                <i
                                    aria-hidden="true"
                                    className={`bi ${volume === 0 ? 'bi-volume-mute' : 'bi-volume-up'}`}
                                />
                                <span className="visually-hidden">
                                    مستوى صوت الإذاعة
                                </span>
                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    value={Math.round(volume * 100)}
                                    onChange={(event) =>
                                        setVolume(
                                            Number(event.target.value) / 100,
                                        )
                                    }
                                />
                            </label>
                        </div>
                        <a
                            className="wn-radio-source"
                            href={station.website}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            موقع الإذاعة{' '}
                            <i
                                aria-hidden="true"
                                className="bi bi-arrow-up-left"
                            />
                        </a>
                    </div>
                </section>

                <section aria-labelledby="radio-explore-title">
                    <div className="wn-radio-toolbar">
                        <div>
                            <h2 id="radio-explore-title">اختر الإذاعة</h2>
                            <p className="wn-caption">
                                استمع إلى البث الحالي كما تقدّمه الإذاعة.
                            </p>
                        </div>
                        <label className="wn-radio-search">
                            <i aria-hidden="true" className="bi bi-search" />
                            <span className="visually-hidden">
                                ابحث عن إذاعة أو دولة
                            </span>
                            <input
                                type="search"
                                placeholder="ابحث عن إذاعة أو دولة…"
                                value={query}
                                onChange={(event) =>
                                    setQuery(event.target.value)
                                }
                            />
                        </label>
                    </div>
                    <div
                        className="wn-radio-filters"
                        aria-label="تصفية الإذاعات"
                    >
                        {countries.map((item) => (
                            <button
                                key={item}
                                className={`wn-filter ${country === item ? 'active' : ''}`}
                                type="button"
                                aria-pressed={country === item}
                                onClick={() => setCountry(item)}
                            >
                                {item}
                            </button>
                        ))}
                        <button
                            className={`wn-filter ${favoritesOnly ? 'active' : ''}`}
                            type="button"
                            aria-pressed={favoritesOnly}
                            onClick={() => setFavoritesOnly(!favoritesOnly)}
                        >
                            <i aria-hidden="true" className="bi bi-heart" />{' '}
                            المفضلة
                        </button>
                    </div>
                    <div className="wn-radio-cards">
                        {stations.map((item) => {
                            const selected = station.id === item.id;
                            const listening = selected && active;
                            const favorite = favorites.includes(item.id);
                            return (
                                <article
                                    key={item.id}
                                    className={`wn-radio-card ${selected ? 'is-selected' : ''}`}
                                >
                                    <div className="wn-radio-card-top">
                                        <span
                                            className="wn-radio-flag"
                                            aria-hidden="true"
                                        >
                                            {item.flag}
                                        </span>
                                        <button
                                            className="wn-icon-btn"
                                            type="button"
                                            aria-label={`${favorite ? 'إزالة' : 'إضافة'} ${item.name} ${favorite ? 'من' : 'إلى'} المفضلة`}
                                            aria-pressed={favorite}
                                            onClick={() =>
                                                toggleFavorite(item.id)
                                            }
                                        >
                                            <i
                                                aria-hidden="true"
                                                className={`bi ${favorite ? 'bi-heart-fill' : 'bi-heart'}`}
                                            />
                                        </button>
                                    </div>
                                    <span className="wn-caption">
                                        {item.country} · {item.city}
                                    </span>
                                    <h3>{item.name}</h3>
                                    <p className="wn-caption">
                                        {item.description}
                                    </p>
                                    <div className="wn-radio-card-bottom">
                                        <span className="wn-radio-card-status">
                                            {selected
                                                ? radioStatusLabels[status]
                                                : 'جاهزة للاستماع'}
                                        </span>
                                        <button
                                            className="wn-play"
                                            type="button"
                                            aria-label={`${listening ? 'إيقاف' : 'تشغيل'} ${item.name}`}
                                            onClick={() =>
                                                selected
                                                    ? toggle()
                                                    : selectStation(item.id)
                                            }
                                        >
                                            <i
                                                aria-hidden="true"
                                                className={`bi ${listening ? 'bi-stop-fill' : 'bi-play-fill'}`}
                                            />
                                        </button>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                    {stations.length === 0 && (
                        <div className="wn-radio-empty">
                            <i aria-hidden="true" className="bi bi-search" />
                            <h3>
                                {favoritesOnly
                                    ? 'لم نجد إذاعات في مفضلتك بهذه الخيارات'
                                    : 'لم نجد إذاعة بهذا الاسم'}
                            </h3>
                            <p>جرّب دولة أخرى أو غيّر كلمات البحث.</p>
                            <button
                                className="btn wn-btn-outline"
                                type="button"
                                onClick={() => {
                                    setQuery('');
                                    setCountry('الكل');
                                    setFavoritesOnly(false);
                                }}
                            >
                                عرض كل الإذاعات
                            </button>
                        </div>
                    )}
                </section>
                <RadioProgrammeGuide />
                <p className="wn-radio-note">
                    <i aria-hidden="true" className="bi bi-headphones" /> يستمر
                    الاستماع أثناء التنقل داخل وَنَس. يتطلب البث اتصالًا بالإنترنت.
                </p>
            </div>
        </>
    );
}
