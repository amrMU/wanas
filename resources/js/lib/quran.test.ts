import { expect, it } from 'vitest';
import {
    createQuranSearch,
    quranVersePresentation,
    normalizeQuranSearch,
    savedQuranPosition,
} from './quran';
import type { QuranVerse } from '@/types/quran';

function verse(overrides: Partial<QuranVerse> = {}): QuranVerse {
    return {
        id: 2,
        juz: 1,
        hizbQuarter: 1,
        sajda: false,
        startsJuz: false,
        startsHizbQuarter: false,
        surah: 1,
        surahName: 'الفاتحة',
        ayah: 2,
        page: 1,
        text: 'ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ',
        searchText: 'الحمد لله رب العالمين',
        audio: 'https://audio.example/2.mp3',
        ...overrides,
    };
}

it('finds the unvowelled spelling of words whose Uthmani spelling omits the written alif', () => {
    const original = verse();
    const search = createQuranSearch([original]);

    expect(search('العالمين')).toEqual([original]);
    expect(search('الْحَمْدُ لِلَّهِ')).toEqual([original]);
    expect(original.text).toBe('ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ');
});

it('ignores alif variants, tatweel and excess spaces in search', () => {
    expect(normalizeQuranSearch('  إِيَّاكَ   نَعْبُـدُ  ')).toBe('اياك نعبد');
});

it('bounds suggestions and does not search for empty or single-letter input', () => {
    const search = createQuranSearch(
        Array.from({ length: 20 }, (_, i) => verse({ id: i + 1 })),
    );

    expect(search('الحمد')).toHaveLength(8);
    expect(search('ح')).toEqual([]);
    expect(search('َ ُ')).toEqual([]);
    expect(search('كلمات غير موجودة')).toEqual([]);
});

it('restores valid bookmarks and rejects corrupt and out-of-range positions', () => {
    expect(savedQuranPosition('{"page":604,"verseId":6236}')).toEqual({
        page: 604,
        verseId: 6236,
    });
    expect(savedQuranPosition('{broken')).toEqual({ page: 1, verseId: null });
    expect(savedQuranPosition('{"page":605}')).toEqual({
        page: 1,
        verseId: null,
    });
    expect(savedQuranPosition('{"page":2,"verseId":-1}')).toEqual({
        page: 2,
        verseId: null,
    });
});

it('displays the Baqarah basmala separately and keeps Alif Lam Meem as verse one', () => {
    const original = verse({
        id: 8,
        surah: 2,
        ayah: 1,
        text: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ الٓمٓ',
    });

    expect(quranVersePresentation(original)).toEqual({
        basmala: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
        text: 'الٓمٓ',
    });
    expect(original.ayah).toBe(1);
    expect(original.text).toBe('بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ الٓمٓ');
});

it('keeps the numbered Fatihah basmala and the basmala inside Naml verse thirty intact', () => {
    const fatihah = verse({
        juz: 1,
        hizbQuarter: 1,
        sajda: false,
        startsJuz: false,
        startsHizbQuarter: false,
        surah: 1,
        ayah: 1,
        text: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
    });
    const naml = verse({
        surah: 27,
        ayah: 30,
        text: 'إِنَّهُۥ مِن سُلَيْمَٰنَ وَإِنَّهُۥ بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
    });

    expect(quranVersePresentation(fatihah)).toEqual({
        basmala: null,
        text: fatihah.text,
    });
    expect(quranVersePresentation(naml)).toEqual({
        basmala: null,
        text: naml.text,
    });
});

it('does not invent a basmala for Tawbah or strip an opening that is not present', () => {
    const tawbah = verse({ surah: 9, ayah: 1, text: 'بَرَآءَةٌۭ مِّنَ ٱللَّهِ' });
    const withoutOpening = verse({ surah: 2, ayah: 1, text: 'الٓمٓ' });

    expect(quranVersePresentation(tawbah)).toEqual({
        basmala: null,
        text: tawbah.text,
    });
    expect(quranVersePresentation(withoutOpening)).toEqual({
        basmala: null,
        text: 'الٓمٓ',
    });
});
