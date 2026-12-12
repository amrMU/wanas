import type { QuranVerse } from '@/types/quran';
import { quranVersePresentation } from '@/lib/quran';
import { QuranSajdaMarker } from './QuranMarkers';

export default function QuranAyah({
    verse,
    selected,
    onSelect,
}: {
    verse: QuranVerse;
    selected: boolean;
    onSelect: (verse: QuranVerse) => void;
}) {
    const { basmala, text } = quranVersePresentation(verse);
    const ending = text.match(/^(.*\s)?(\S+)\s*$/su);
    const prefix = ending?.[1] ?? '';
    const lastWord = ending?.[2] ?? text;
    return (
        <>
            {basmala && <div className="wn-quran-basmala">{basmala}</div>}
            <span
                role="button"
                tabIndex={0}
                id={`ayah-${verse.id}`}
                className={`wn-ayah wn-ayah-select ${selected ? 'is-current' : ''}`}
                aria-label={`${verse.surahName} آية ${verse.ayah}`}
                aria-pressed={selected}
                onClick={() => onSelect(verse)}
                onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        onSelect(verse);
                    }
                }}
            >
                {prefix}
                <span className="wn-ayah-ending">
                    {lastWord}
                    {'\u00a0'}
                    <span className="wn-ayah-number">
                        ﴿{verse.ayah.toLocaleString('ar-EG')}﴾
                    </span>
                </span>
            </span>{' '}
            {verse.sajda && <QuranSajdaMarker />}
        </>
    );
}
