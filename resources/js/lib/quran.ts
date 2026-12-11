import type { QuranVerse } from '@/types/quran';

/** Normalize the search index only; never modify the displayed Quran text. */
export function normalizeQuranSearch(value: string): string {
    return value
        .normalize('NFKD')
        .replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g, '')
        .replace(/[ٱأإآ]/g, 'ا')
        .replace(/ى/g, 'ي')
        .replace(/[^\u0621-\u064a\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

export function createQuranSearch(verses: QuranVerse[]) {
    const index = verses.map((verse) => ({
        verse,
        normalized: normalizeQuranSearch(verse.searchText),
    }));
    return (query: string): QuranVerse[] => {
        const normalized = normalizeQuranSearch(query);
        if (normalized.length < 2) return [];
        return index
            .filter((item) => item.normalized.includes(normalized))
            .slice(0, 8)
            .map((item) => item.verse);
    };
}

export function savedQuranPosition(value: string | null): {
    page: number;
    verseId: number | null;
} {
    try {
        const parsed = JSON.parse(value ?? 'null');
        if (
            Number.isInteger(parsed?.page) &&
            parsed.page >= 1 &&
            parsed.page <= 604
        ) {
            return {
                page: parsed.page,
                verseId:
                    Number.isInteger(parsed.verseId) &&
                    parsed.verseId >= 1 &&
                    parsed.verseId <= 6236
                        ? parsed.verseId
                        : null,
            };
        }
    } catch {
        /* A corrupt bookmark must not prevent opening the Mushaf. */
    }
    return { page: 1, verseId: null };
}

/** Separate the unnumbered opening without changing source verse IDs or text. */
export function quranVersePresentation(verse: QuranVerse): {
    basmala: string | null;
    text: string;
} {
    if (verse.ayah === 1 && verse.surah !== 1 && verse.surah !== 9) {
        const opening = verse.text.match(
            /^([\s\uFEFF]*\S+\s+\S+\s+\S+\s+\S+)\s+([\s\S]+)$/u,
        );
        if (
            opening &&
            normalizeQuranSearch(opening[1]) === 'بسم الله الرحمن الرحيم'
        ) {
            return { basmala: opening[1].trim(), text: opening[2] };
        }
    }
    return { basmala: null, text: verse.text };
}
