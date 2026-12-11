import { expect, it, vi } from 'vitest';
import { readQuranPosition, writeQuranPosition } from './quranPosition';

function memoryStorage(initial: Record<string, string> = {}) {
    const values = new Map(Object.entries(initial));
    return {
        getItem: (key: string) => values.get(key) ?? null,
        setItem: (key: string, value: string) => {
            values.set(key, value);
        },
    };
}

it('restores the last visited page and verse on a new app session without a manual bookmark', () => {
    const storage = memoryStorage();

    writeQuranPosition({ page: 209, verseId: 1374 }, storage);

    expect(readQuranPosition(storage)).toEqual({ page: 209, verseId: 1374 });
});

it('updates the automatic position as recitation advances and preserves the pinned bookmark', () => {
    const storage = memoryStorage({
        'wanas.quran.bookmark.v1': '{"page":2,"verseId":8}',
    });

    writeQuranPosition({ page: 208, verseId: 1373 }, storage);
    writeQuranPosition({ page: 209, verseId: 1374 }, storage);

    expect(readQuranPosition(storage)).toEqual({ page: 209, verseId: 1374 });
    expect(storage.getItem('wanas.quran.bookmark.v1')).toBe(
        '{"page":2,"verseId":8}',
    );
});

it('migrates the existing manual bookmark when no automatic position exists', () => {
    const storage = memoryStorage({
        'wanas.quran.bookmark.v1': '{"page":452,"verseId":3970}',
    });

    expect(readQuranPosition(storage)).toEqual({ page: 452, verseId: 3970 });
});

it('allows page-only positions and rejects corrupt persisted data', () => {
    const storage = memoryStorage();
    writeQuranPosition({ page: 604, verseId: null }, storage);
    expect(readQuranPosition(storage)).toEqual({ page: 604, verseId: null });
    storage.setItem('wanas.quran.position.v1', '{broken');
    expect(readQuranPosition(storage)).toEqual({ page: 1, verseId: null });
});

it('keeps reading available when local storage is denied or full', () => {
    const storage = {
        getItem: vi.fn(() => {
            throw new Error('Denied');
        }),
        setItem: vi.fn(() => {
            throw new Error('Quota');
        }),
    };

    expect(readQuranPosition(storage)).toEqual({ page: 1, verseId: null });
    expect(writeQuranPosition({ page: 2, verseId: 8 }, storage)).toBe(false);
});
