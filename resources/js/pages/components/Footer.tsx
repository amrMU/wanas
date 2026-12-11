import { Link } from '@inertiajs/react';
import { useQuranPlayback } from '@/contexts/QuranContext';
import { quran as quranRoute } from '@/routes';
import { useRadio } from '@/contexts/RadioContext';
import { isRadioActive, radioStatusLabels } from '@/lib/radio';

export default function Footer() {
    const { station, status, volume, setVolume, toggle } = useRadio();
    const quran = useQuranPlayback();
    const reciting = ['playing', 'loading', 'interrupted'].includes(
        quran.status,
    );
    if (reciting) {
        const verse = quran.verses.find(
            (verse) => verse.id === quran.selectedId,
        );
        return (
            <footer aria-label="مشغل تلاوة القرآن" className="wn-player">
                <div className="wn-player-info">
                    <span className="wn-icon-tile">
                        <i aria-hidden="true" className="bi bi-book" />
                    </span>
                    <div className="text-truncate">
                        <div className="fw-bold text-truncate">
                            مشاري راشد العفاسي
                        </div>
                        <div className="wn-caption" role="status">
                            {verse?.surahName} · آية{' '}
                            {verse?.ayah.toLocaleString('ar-EG')} ·{' '}
                            {quran.status === 'interrupted'
                                ? 'متوقف مؤقتًا أثناء الأذان'
                                : quran.status === 'loading'
                                  ? 'جارٍ تحميل التلاوة…'
                                  : 'التلاوة مستمرة'}
                        </div>
                    </div>
                </div>
                <div className="wn-player-controls">
                    <button
                        className="wn-play"
                        aria-label="إيقاف التلاوة"
                        onClick={quran.toggle}
                        type="button"
                    >
                        <i aria-hidden="true" className="bi bi-stop-fill" />
                    </button>
                </div>
                <Link className="btn wn-btn-outline" href={quranRoute()}>
                    فتح المصحف
                </Link>
            </footer>
        );
    }
    const active = isRadioActive(status);
    const label = active ? 'إيقاف الإذاعة' : 'تشغيل الإذاعة';
    return (
        <footer aria-label="مشغل الإذاعة" className="wn-player">
            <div className="wn-player-info">
                <span className="wn-icon-tile">
                    <i aria-hidden="true" className="bi bi-broadcast" />
                </span>
                <div className="text-truncate">
                    <div className="fw-bold text-truncate">{station.name}</div>
                    <div className="wn-caption" role="status">
                        {status === 'playing' && (
                            <span className="wn-live-dot" />
                        )}
                        {radioStatusLabels[status]}
                    </div>
                </div>
            </div>
            <div className="wn-player-controls">
                <button
                    aria-label={label}
                    title={label}
                    className="wn-play"
                    onClick={toggle}
                    type="button"
                >
                    <i
                        aria-hidden="true"
                        className={`bi ${active ? 'bi-stop-fill' : 'bi-play-fill'}`}
                    />
                </button>
            </div>
            <div className="wn-player-volume">
                <i
                    aria-hidden="true"
                    className={`bi ${volume === 0 ? 'bi-volume-mute' : 'bi-volume-up'}`}
                />
                <input
                    aria-label="مستوى صوت الإذاعة"
                    max="100"
                    min="0"
                    type="range"
                    value={Math.round(volume * 100)}
                    onChange={(event) =>
                        setVolume(Number(event.target.value) / 100)
                    }
                />
            </div>
        </footer>
    );
}
