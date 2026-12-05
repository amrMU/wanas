export default function Footer() {
    return (
        <footer aria-label="معاينة مشغل الصوت" className="wn-player">
            <div className="wn-player-info">
                <span className="wn-icon-tile">
                    <i aria-hidden="true" className="bi bi-broadcast"></i>
                </span>
                <div className="text-truncate">
                    <div
                        className="fw-bold text-truncate"
                        data-bind="player-title"
                    >
                        إذاعة القرآن الكريم من القاهرة
                    </div>
                    <div className="wn-caption">
                        <span className="wn-live-dot"></span>
                        معاينة المشغل · غير متصل
                    </div>
                </div>
            </div>
            <div className="wn-player-controls">
                <button
                    aria-label="المحطة السابقة"
                    className="wn-icon-btn"
                    data-action="previous-station"
                    title="المحطة السابقة"
                    type="button"
                >
                    <i aria-hidden="true" className="bi bi-skip-end-fill"></i>
                </button>
                <button
                    aria-label="تشغيل"
                    className="wn-play"
                    data-action="play-radio"
                    type="button"
                >
                    <i aria-hidden="true" className="bi bi-play-fill"></i>
                </button>
                <button
                    aria-label="المحطة التالية"
                    className="wn-icon-btn"
                    data-action="next-station"
                    title="المحطة التالية"
                    type="button"
                >
                    <i aria-hidden="true" className="bi bi-skip-start-fill"></i>
                </button>
            </div>
            <div className="wn-player-volume">
                <i aria-hidden="true" className="bi bi-volume-up"></i>
                <input
                    aria-label="مستوى الصوت"
                    data-bind="volume"
                    max="100"
                    min="0"
                    type="range"
                    defaultValue="65"
                />
            </div>
        </footer>
    );
}
