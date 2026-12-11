import { useMemo, useState } from 'react';
import type { KeyboardEvent } from 'react';
import type { QuranVerse } from '@/types/quran';

export default function QuranSearch({
    search,
    onSelect,
    query,
    setQuery,
}: {
    query: string;
    setQuery: (value: string) => void;
    search: (query: string) => QuranVerse[];
    onSelect: (verse: QuranVerse) => void;
}) {
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(0);
    const results = useMemo(() => search(query), [search, query]);
    const expanded = open && query.trim().length >= 2;
    function choose(verse: QuranVerse) {
        onSelect(verse);
        setOpen(false);
    }
    function keyDown(event: KeyboardEvent<HTMLInputElement>) {
        if (event.key === 'Escape') {
            setOpen(false);
            return;
        }
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            setOpen(true);
            setActive((value) =>
                Math.max(
                    0,
                    Math.min(
                        results.length - 1,
                        value + (event.key === 'ArrowDown' ? 1 : -1),
                    ),
                ),
            );
        }
        if (event.key === 'Enter' && expanded && results[active]) {
            event.preventDefault();
            choose(results[active]);
        }
    }
    return (
        <div className="wn-quran-search">
            <label className="form-label" htmlFor="quran-search">
                ابحث بكلمات من القرآن
            </label>
            <input
                id="quran-search"
                className="form-control"
                role="combobox"
                aria-autocomplete="list"
                aria-expanded={expanded}
                aria-controls="quran-suggestions"
                aria-activedescendant={
                    expanded && results[active]
                        ? `quran-result-${results[active].id}`
                        : undefined
                }
                value={query}
                autoComplete="off"
                placeholder="مثال: الحمد لله"
                maxLength={120}
                onFocus={() => setOpen(true)}
                onBlur={() => setOpen(false)}
                onChange={(event) => {
                    setQuery(event.target.value);
                    setActive(0);
                    setOpen(true);
                }}
                onKeyDown={keyDown}
            />
            <div className="wn-caption mt-2">
                اكتب كلمة أو جزءًا من آية، بالتشكيل أو بدونه.
            </div>
            {expanded && (
                <div
                    id="quran-suggestions"
                    role="listbox"
                    aria-label="آيات مطابقة"
                    className="wn-quran-suggestions"
                >
                    {results.map((verse, index) => (
                        <button
                            id={`quran-result-${verse.id}`}
                            key={verse.id}
                            role="option"
                            aria-selected={index === active}
                            tabIndex={-1}
                            type="button"
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => choose(verse)}
                        >
                            <span>{verse.text}</span>
                            <small>
                                {verse.surahName} · آية{' '}
                                {verse.ayah.toLocaleString('ar-EG')} · صفحة{' '}
                                {verse.page.toLocaleString('ar-EG')}
                            </small>
                        </button>
                    ))}
                    {results.length === 0 && (
                        <div role="status" className="p-2 wn-caption">
                            لا توجد آيات مطابقة. جرّب كلمات أخرى.
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
