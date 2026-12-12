import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import QuranAyah from '@/pages/components/QuranAyah';
import {
    QuranDivisionMarker,
    QuranMarkersGuide,
} from '@/pages/components/QuranMarkers';
import type { QuranVerse } from '@/types/quran';

const verse: QuranVerse = {
    id: 1,
    surah: 1,
    surahName: 'اختبار',
    ayah: 1,
    page: 1,
    text: 'نص اختبار',
    searchText: 'نص اختبار',
    audio: 'https://audio.example/1.mp3',
    juz: 1,
    hizbQuarter: 1,
    startsJuz: false,
    startsHizbQuarter: false,
    sajda: false,
};

it('does not mark a page or surah boundary as a new Quran division', () => {
    expect(
        renderToStaticMarkup(createElement(QuranDivisionMarker, { verse })),
    ).toBe('');
});

it.each([
    [1, 'بداية الحزب ١'],
    [2, 'ربع الحزب ١'],
    [3, 'نصف الحزب ١'],
    [4, 'ثلاثة أرباع الحزب ١'],
    [5, 'بداية الحزب ٢'],
])('labels global quarter %i within its own hizb', (hizbQuarter, label) => {
    const html = renderToStaticMarkup(
        createElement(QuranDivisionMarker, {
            verse: { ...verse, hizbQuarter, startsHizbQuarter: true },
        }),
    );

    expect(html).toContain(label);
    expect(html).not.toContain('بداية الجزء');
});

it('marks the beginning of a juz alongside its hizb', () => {
    const html = renderToStaticMarkup(
        createElement(QuranDivisionMarker, {
            verse: {
                ...verse,
                juz: 2,
                hizbQuarter: 9,
                startsJuz: true,
                startsHizbQuarter: true,
            },
        }),
    );

    expect(html).toContain('بداية الجزء ٢');
    expect(html).toContain('بداية الحزب ٣');
});

it('shows sourced sajda instructions only after a marked verse without changing the text', () => {
    const render = (sajda: boolean) =>
        renderToStaticMarkup(
            createElement(QuranAyah, {
                verse: { ...verse, sajda },
                selected: false,
                onSelect: () => {},
            }),
        );

    expect(render(false)).not.toContain('سجدة تلاوة');
    const html = render(true);
    for (const text of [
        'نص ',
        'اختبار',
        'سجدة تلاوة',
        'dar-alifta.org',
        'سجدة واحدة',
    ]) {
        expect(html).toContain(text);
    }
    expect(html).toMatch(/<\/span>\s*<details/);
});

it('offers an expandable guide to the reading and stopping signs', () => {
    const html = renderToStaticMarkup(createElement(QuranMarkersGuide));

    for (const text of [
        '<details',
        '<summary',
        'دليل علامات المصحف',
        'الوصل أولى',
        'الوقف أولى',
        'تعانق الوقف',
    ]) {
        expect(html).toContain(text);
    }
});
