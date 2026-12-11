import {
    useEffect,
    useRef,
    useState,
    type FormEvent,
    type KeyboardEvent,
} from 'react';
import { searchLocations, suggestLocations } from '@/services/prayerApi';
import type { LocationSearchResult } from '@/types/prayer';

export default function LocationSearch({
    onChoose,
}: {
    onChoose: (result: LocationSearchResult) => void;
}) {
    const [query, setQuery] = useState('');
    const [selectedQuery, setSelectedQuery] = useState('');
    const [results, setResults] = useState<LocationSearchResult[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(-1);
    const controllerRef = useRef<AbortController | null>(null);
    const generation = useRef(0);

    useEffect(() => {
        const version = ++generation.current;
        controllerRef.current?.abort();
        const controller = new AbortController();
        controllerRef.current = controller;
        setResults([]);
        setActive(-1);
        setError(null);
        setLoading(false);
        if (query.trim().length < 3 || query === selectedQuery) return;
        const timer = window.setTimeout(() => {
            if (version !== generation.current || controller.signal.aborted)
                return;
            setLoading(true);
            void suggestLocations(query.trim(), controller.signal)
                .then((data) => {
                    if (
                        version === generation.current &&
                        !controller.signal.aborted
                    ) {
                        setResults(data);
                        setOpen(true);
                    }
                })
                .catch((failure: unknown) => {
                    if (!controller.signal.aborted)
                        setError(
                            failure instanceof Error
                                ? failure.message
                                : 'تعذر تحميل الاقتراحات.',
                        );
                })
                .finally(() => {
                    if (!controller.signal.aborted) setLoading(false);
                });
        }, 400);
        return () => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [query, selectedQuery]);

    function choose(result: LocationSearchResult) {
        const label = result.name ?? result.display_name ?? '';
        controllerRef.current?.abort();
        generation.current++;
        setQuery(label);
        setSelectedQuery(label);
        setResults([]);
        setOpen(false);
        setActive(-1);
        onChoose(result);
    }

    async function fullSearch(event: FormEvent) {
        event.preventDefault();
        if (query.trim().length < 3) {
            setError('اكتب ٣ أحرف على الأقل للبحث.');
            return;
        }
        const version = ++generation.current;
        controllerRef.current?.abort();
        const controller = new AbortController();
        controllerRef.current = controller;
        setLoading(true);
        setError(null);
        setActive(-1);
        try {
            const data = await searchLocations(query.trim(), controller.signal);
            if (version === generation.current) {
                setResults(data);
                setOpen(true);
                if (!data.length)
                    setError('لم نجد المكان. أضف اسم المركز أو المحافظة.');
            }
        } catch (failure) {
            if (!controller.signal.aborted)
                setError(
                    failure instanceof Error
                        ? failure.message
                        : 'تعذر البحث عن المكان.',
                );
        } finally {
            if (version === generation.current) setLoading(false);
        }
    }

    function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
        if (event.key === 'Escape') {
            setOpen(false);
            setActive(-1);
        } else if (event.key === 'ArrowDown' && results.length) {
            event.preventDefault();
            setOpen(true);
            setActive((value) => Math.min(value + 1, results.length - 1));
        } else if (event.key === 'ArrowUp' && results.length) {
            event.preventDefault();
            setActive((value) => Math.max(0, value - 1));
        } else if (
            event.key === 'Enter' &&
            open &&
            active >= 0 &&
            results[active]
        ) {
            event.preventDefault();
            choose(results[active]);
        }
    }

    return (
        <div className="wn-place-combobox">
            <form
                className="wn-location-search"
                onSubmit={(event) => void fullSearch(event)}
            >
                <div className="input-group">
                    <input
                        role="combobox"
                        aria-autocomplete="list"
                        aria-expanded={open && results.length > 0}
                        aria-controls="location-suggestions"
                        aria-activedescendant={
                            active >= 0
                                ? `location-option-${active}`
                                : undefined
                        }
                        aria-label="ابحث عن قرية أو حي أو شارع"
                        autoComplete="off"
                        className="form-control"
                        maxLength={160}
                        placeholder="اكتب اسم مدينة أو قرية…"
                        value={query}
                        onChange={(event) => {
                            setQuery(event.target.value);
                            setOpen(true);
                        }}
                        onKeyDown={onKeyDown}
                        onFocus={() => setOpen(true)}
                    />
                    <button
                        className="btn wn-btn"
                        disabled={loading}
                        type="submit"
                    >
                        {loading ? 'جارٍ البحث…' : 'بحث شامل'}
                    </button>
                </div>
            </form>
            {loading && (
                <p className="wn-caption mb-0" role="status">
                    جارٍ تحميل اقتراحات الأماكن…
                </p>
            )}
            {error && (
                <p className="text-warning mt-2" role="alert">
                    {error}
                </p>
            )}
            {open && results.length > 0 && (
                <div
                    id="location-suggestions"
                    role="listbox"
                    aria-label="اقتراحات الأماكن"
                    className="wn-location-results"
                >
                    {results.map((result, index) => (
                        <button
                            id={`location-option-${index}`}
                            role="option"
                            aria-selected={active === index}
                            tabIndex={-1}
                            className={`wn-location-result ${active === index ? 'is-active' : ''}`}
                            key={`${result.latitude}.${result.longitude}.${index}`}
                            type="button"
                            onMouseEnter={() => setActive(index)}
                            onClick={() => choose(result)}
                        >
                            <i className="bi bi-geo-alt" aria-hidden="true" />
                            <span>
                                <strong>
                                    {result.name ??
                                        result.district ??
                                        result.city ??
                                        'مكان مطابق'}
                                </strong>
                                <small>
                                    {result.display_name}
                                    {result.source === 'geonames'
                                        ? ' · GeoNames'
                                        : ''}
                                </small>
                            </span>
                        </button>
                    ))}
                </div>
            )}
            {!loading &&
                open &&
                !results.length &&
                query.trim().length >= 3 &&
                query !== selectedQuery &&
                !error && (
                    <p className="wn-caption mt-2" role="status">
                        لا توجد اقتراحات محلية. استخدم «بحث شامل» للبحث عن شارع
                        أو مكان خارج مصر.
                    </p>
                )}
            <p className="wn-caption mt-2">
                اقتراحات المدن والقرى المصرية أثناء الكتابة من GeoNames. البحث
                الشامل يشمل الأماكن والعناوين عالميًا عبر OpenStreetMap. اختر
                النتيجة ثم اعتمد الموقع.
            </p>
        </div>
    );
}
