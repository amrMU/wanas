import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from 'react';
import { useReading } from '@/contexts/ReadingContext';
import { useAdhan } from '@/contexts/AdhanContext';
import { useRadio } from '@/contexts/RadioContext';
import { QuranPlayer, type QuranPlaybackStatus } from '@/lib/QuranPlayer';
import { createQuranSearch } from '@/lib/quran';
import { readQuranPosition, writeQuranPosition } from '@/lib/quranPosition';
import { getQuran } from '@/services/quranApi';
import type { QuranLibrary, QuranVerse } from '@/types/quran';

function useQuranState(enabled: boolean) {
    const reading = useReading();
    const readingRef = useRef(reading);
    readingRef.current = reading;
    const browse = reading.snapshot?.positions.find(
        (item) => item.stream === 'browse',
    );
    const userId = reading.snapshot?.user.id;
    const [library, setLibrary] = useState<QuranLibrary | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [attempt, setAttempt] = useState(0);
    const [page, setPage] = useState(1);
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [status, setStatus] = useState<QuranPlaybackStatus>('stopped');
    const [turn, setTurn] = useState(0);
    const [notice, setNotice] = useState('');
    const [query, setQuery] = useState('');
    const player = useRef<QuranPlayer | null>(null);
    const turnAudio = useRef<HTMLAudioElement | null>(null);
    const { isPlaying: adhanPlaying } = useAdhan();
    const { setRecitationActive } = useRadio();

    useEffect(() => {
        if (userId) {
            setPage(browse?.page ?? 1);
            setSelectedId(browse?.verse_id ?? null);
        } else {
            const saved = readQuranPosition();
            setPage(saved.page);
            setSelectedId(saved.verseId);
        }
    }, [userId, browse?.revision, browse?.page, browse?.verse_id]);

    useEffect(() => {
        if (!enabled) return;
        const controller = new AbortController();
        setError(null);
        void getQuran(controller.signal)
            .then(setLibrary)
            .catch((error: unknown) => {
                if (!controller.signal.aborted)
                    setError(
                        error instanceof Error
                            ? error.message
                            : 'تعذر تحميل المصحف.',
                    );
            });
        return () => controller.abort();
    }, [attempt, enabled]);

    useEffect(() => {
        if (!library) return;
        const instance = new QuranPlayer(
            library.verses,
            () => new Audio(),
            (verse, turned) => {
                setPage(verse.page);
                setSelectedId(verse.id);
                readingRef.current.position('listen', verse.page, verse.id);
                if (!readingRef.current.snapshot)
                    writeQuranPosition({ page: verse.page, verseId: verse.id });
                if (turned) setTurn((value) => value + 1);
            },
            setStatus,
        );
        player.current = instance;
        return () => {
            instance.dispose();
            player.current = null;
            turnAudio.current?.pause();
        };
    }, [library]);

    useEffect(() => {
        player.current?.setInterrupted(adhanPlaying);
    }, [adhanPlaying, library]);
    useEffect(() => {
        setRecitationActive(
            status === 'loading' ||
                status === 'playing' ||
                status === 'interrupted',
        );
    }, [status, setRecitationActive]);
    useEffect(() => () => setRecitationActive(false), [setRecitationActive]);

    const verses = useMemo(
        () => library?.verses.filter((verse) => verse.page === page) ?? [],
        [library, page],
    );
    const search = useMemo(
        () => createQuranSearch(library?.verses ?? []),
        [library],
    );
    const surahs = useMemo(
        () => library?.verses.filter((verse) => verse.ayah === 1) ?? [],
        [library],
    );

    function goToPage(next: number, verseId: number | null = null) {
        if (next < 1 || next > 604) return;
        player.current?.stop();
        setSelectedId(verseId);
        setNotice('');
        if (next !== page) {
            turnAudio.current?.pause();
            if (!adhanPlaying) {
                const audio = new Audio('/audio/page-turn.wav');
                audio.volume = 0.3;
                turnAudio.current = audio;
                void audio.play().catch(() => {});
            }
            setTurn((value) => value + 1);
        }
        setPage(next);
        readingRef.current.position('browse', next, verseId);
        if (!readingRef.current.snapshot)
            writeQuranPosition({ page: next, verseId });
    }

    function select(verse: QuranVerse) {
        goToPage(verse.page, verse.id);
    }
    function toggle() {
        turnAudio.current?.pause();
        if (
            status === 'playing' ||
            status === 'loading' ||
            status === 'interrupted'
        ) {
            player.current?.stop();
        } else {
            const verse =
                verses.find((verse) => verse.id === selectedId) ?? verses[0];
            if (verse) player.current?.play(verse.id);
        }
    }
    function bookmark() {
        if (reading.snapshot) {
            reading.position('browse', page, selectedId);
            setNotice(
                'طلب حفظ الموضع مسجّل؛ تابع حالة المزامنة في الورد اليومي.',
            );
            return;
        }
        try {
            localStorage.setItem(
                'wanas.quran.bookmark.v1',
                JSON.stringify({ page, verseId: selectedId }),
            );
            setNotice('تم حفظ موضعك على هذا الجهاز.');
        } catch {
            setNotice('تعذر حفظ الموضع على هذا الجهاز.');
        }
    }
    return {
        library,
        query,
        setQuery,
        error,
        retry: () => setAttempt((value) => value + 1),
        page,
        verses,
        surahs,
        selectedId,
        status,
        turn,
        notice,
        search,
        select,
        goToPage,
        toggle,
        bookmark,
        resumeListening: () => {
            const position = reading.snapshot?.positions.find(
                (item) => item.stream === 'listen',
            );
            const verse = library?.verses.find(
                (item) => item.id === position?.verse_id,
            );
            if (verse) player.current?.play(verse.id);
        },
    };
}

type QuranContextValue = ReturnType<typeof useQuranState> & {
    ensureLoaded: () => void;
};
const QuranContext = createContext<QuranContextValue | null>(null);

export function QuranProvider({ children }: { children: ReactNode }) {
    const [enabled, setEnabled] = useState(false);
    const state = useQuranState(enabled);
    const ensureLoaded = useCallback(() => setEnabled(true), []);
    return (
        <QuranContext.Provider value={{ ...state, ensureLoaded }}>
            {children}
        </QuranContext.Provider>
    );
}

export function useQuranPlayback() {
    const state = useContext(QuranContext);
    if (!state)
        throw new Error('Quran hooks must be used inside QuranProvider');
    return state;
}

export function useQuran() {
    const state = useQuranPlayback();
    useEffect(() => state.ensureLoaded(), [state.ensureLoaded]);
    return state;
}
