import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
    type ReactNode,
} from 'react';
import { useAdhan } from '@/contexts/AdhanContext';
import { RadioPlayer } from '@/lib/RadioPlayer';
import {
    radioStations,
    type RadioStation,
    type RadioStatus,
} from '@/lib/radio';

interface RadioContextValue {
    station: RadioStation;
    status: RadioStatus;
    volume: number;
    toggle: () => void;
    selectStation: (id: string) => void;
    favorites: string[];
    toggleFavorite: (id: string) => void;
    setVolume: (volume: number) => void;
    setRecitationActive: (active: boolean) => void;
}
const RadioContext = createContext<RadioContextValue | null>(null);

export function RadioProvider({ children }: { children: ReactNode }) {
    const { isPlaying: adhanPlaying } = useAdhan();
    const playerRef = useRef<RadioPlayer | null>(null);
    const [status, setStatus] = useState<RadioStatus>('stopped');
    const [preferences] = useState(loadPreferences);
    const [volume, updateVolume] = useState(preferences.volume);
    const [station, updateStation] = useState(
        () =>
            radioStations.find((item) => item.id === preferences.stationId) ??
            radioStations[0],
    );
    const [favorites, updateFavorites] = useState<string[]>(
        preferences.favorites,
    );
    const [recitationActive, setRecitationActive] = useState(false);

    useEffect(() => {
        const player = new RadioPlayer(
            (
                radioStations.find(
                    (item) => item.id === preferences.stationId,
                ) ?? radioStations[0]
            ).streamUrl,
            () => new Audio(),
            setStatus,
        );
        player.setVolume(preferences.volume);
        playerRef.current = player;
        const updateOnline = () => player.setOnline(navigator.onLine);
        updateOnline();
        window.addEventListener('online', updateOnline);
        window.addEventListener('offline', updateOnline);
        return () => {
            window.removeEventListener('online', updateOnline);
            window.removeEventListener('offline', updateOnline);
            player.dispose();
            playerRef.current = null;
        };
    }, [preferences]);

    useEffect(() => {
        playerRef.current?.setInterrupted(adhanPlaying || recitationActive);
    }, [adhanPlaying, recitationActive]);

    useEffect(() => {
        try {
            localStorage.setItem(
                'wanas.radio.v1',
                JSON.stringify({ stationId: station.id, volume, favorites }),
            );
        } catch {
            /* Playback remains available when storage is unavailable. */
        }
    }, [station.id, volume, favorites]);

    const selectStation = useCallback((id: string) => {
        const selected = radioStations.find((item) => item.id === id);
        if (!selected) return;
        updateStation(selected);
        playerRef.current?.selectStream(selected.streamUrl);
    }, []);

    const toggleFavorite = useCallback((id: string) => {
        if (!radioStations.some((item) => item.id === id)) return;
        updateFavorites((current) =>
            current.includes(id)
                ? current.filter((item) => item !== id)
                : [...current, id],
        );
    }, []);

    const setVolume = useCallback((value: number) => {
        if (!Number.isFinite(value)) return;
        const volume = Math.max(0, Math.min(1, value));
        updateVolume(volume);
        playerRef.current?.setVolume(volume);
    }, []);

    return (
        <RadioContext.Provider
            value={{
                station,
                selectStation,
                favorites,
                toggleFavorite,
                status,
                volume,
                setVolume,
                setRecitationActive,
                toggle: () => playerRef.current?.toggle(),
            }}
        >
            {children}
        </RadioContext.Provider>
    );
}

export function useRadio(): RadioContextValue {
    const context = useContext(RadioContext);
    if (!context) throw new Error('useRadio must be used inside RadioProvider');
    return context;
}

function loadPreferences(): {
    stationId: string;
    volume: number;
    favorites: string[];
} {
    const defaults = {
        stationId: 'cairo',
        volume: 0.65,
        favorites: [] as string[],
    };
    try {
        const saved = JSON.parse(
            localStorage.getItem('wanas.radio.v1') ?? 'null',
        );
        if (!saved || typeof saved !== 'object') return defaults;
        return {
            stationId:
                typeof saved.stationId === 'string'
                    ? saved.stationId
                    : defaults.stationId,
            volume:
                typeof saved.volume === 'number' &&
                Number.isFinite(saved.volume)
                    ? Math.max(0, Math.min(1, saved.volume))
                    : defaults.volume,
            favorites: Array.isArray(saved.favorites)
                ? saved.favorites.filter(
                      (id: unknown) =>
                          typeof id === 'string' &&
                          radioStations.some((item) => item.id === id),
                  )
                : [],
        };
    } catch {
        return defaults;
    }
}
