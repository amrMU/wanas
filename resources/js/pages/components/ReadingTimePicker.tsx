export function formatReadingTime(value: string): string {
    const [hour, minute] = value.split(':').map(Number);
    return `${(hour % 12 || 12).toLocaleString('ar-EG')}:${minute.toLocaleString('ar-EG', { minimumIntegerDigits: 2 })} ${hour < 12 ? 'صباحًا' : 'مساءً'}`;
}

export default function ReadingTimePicker({
    value,
    onChange,
    disabled = false,
}: {
    value: string;
    onChange: (time: string) => void;
    disabled?: boolean;
}) {
    const [hour, minute] = value.split(':').map(Number);
    function update(nextHour: number, nextMinute: number) {
        onChange(
            `${String(nextHour).padStart(2, '0')}:${String(nextMinute).padStart(2, '0')}`,
        );
    }
    return (
        <fieldset className="wn-time-picker" disabled={disabled}>
            <legend>اختر الوقت الأنسب ليومك</legend>
            <div className="wn-time-presets">
                {[
                    { time: '07:00', icon: 'bi-sunrise', label: 'بداية اليوم' },
                    { time: '16:00', icon: 'bi-sun', label: 'بعد الظهر' },
                    { time: '20:00', icon: 'bi-moon-stars', label: 'وقت هادئ' },
                ].map((preset) => (
                    <button
                        type="button"
                        key={preset.time}
                        aria-pressed={value === preset.time}
                        onClick={() => onChange(preset.time)}
                    >
                        <i className={`bi ${preset.icon}`} aria-hidden="true" />
                        <span>{preset.label}</span>
                        <strong>{formatReadingTime(preset.time)}</strong>
                    </button>
                ))}
            </div>
            <div className="wn-time-custom">
                <span>أو وقت تختاره</span>
                <div className="wn-time-digits" dir="ltr">
                    <label>
                        <span className="visually-hidden">الساعة</span>
                        <select
                            aria-label="الساعة"
                            value={hour % 12 || 12}
                            onChange={(event) =>
                                update(
                                    (Number(event.target.value) % 12) +
                                        (hour >= 12 ? 12 : 0),
                                    minute,
                                )
                            }
                        >
                            {Array.from(
                                { length: 12 },
                                (_, index) => index + 1,
                            ).map((item) => (
                                <option key={item} value={item}>
                                    {item.toLocaleString('ar-EG', {
                                        minimumIntegerDigits: 2,
                                    })}
                                </option>
                            ))}
                        </select>
                    </label>
                    <span aria-hidden="true">:</span>
                    <label>
                        <span className="visually-hidden">الدقيقة</span>
                        <select
                            aria-label="الدقيقة"
                            value={minute}
                            onChange={(event) =>
                                update(hour, Number(event.target.value))
                            }
                        >
                            {Array.from(
                                { length: 60 },
                                (_, index) => index,
                            ).map((item) => (
                                <option key={item} value={item}>
                                    {item.toLocaleString('ar-EG', {
                                        minimumIntegerDigits: 2,
                                    })}
                                </option>
                            ))}
                        </select>
                    </label>
                </div>
                <div
                    className="wn-time-period"
                    role="group"
                    aria-label="الفترة"
                >
                    {[false, true].map((pm) => (
                        <button
                            key={String(pm)}
                            type="button"
                            aria-pressed={hour >= 12 === pm}
                            onClick={() =>
                                update((hour % 12) + (pm ? 12 : 0), minute)
                            }
                        >
                            {pm ? 'مساءً' : 'صباحًا'}
                        </button>
                    ))}
                </div>
            </div>
        </fieldset>
    );
}
