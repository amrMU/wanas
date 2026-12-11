import { savedQuranPosition } from './quran';

type QuranPosition = ReturnType<typeof savedQuranPosition>;
type PositionStorage = Pick<Storage, 'getItem' | 'setItem'>;
const POSITION_KEY = 'wanas.quran.position.v1';
const BOOKMARK_KEY = 'wanas.quran.bookmark.v1';

export function readQuranPosition(storage?: PositionStorage): QuranPosition {
    try {
        const source = storage ?? window.localStorage;
        return savedQuranPosition(
            source.getItem(POSITION_KEY) ?? source.getItem(BOOKMARK_KEY),
        );
    } catch {
        return { page: 1, verseId: null };
    }
}

export function writeQuranPosition(
    position: QuranPosition,
    storage?: PositionStorage,
): boolean {
    try {
        (storage ?? window.localStorage).setItem(
            POSITION_KEY,
            JSON.stringify(position),
        );
        return true;
    } catch {
        return false;
    }
}
