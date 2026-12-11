import { usePrayerSettings } from '@/contexts/PrayerSettingsContext';
import {
    addMinutes,
    adjustedPrayerTime,
    formatPrayerTime,
    mainPrayers,
    prayerIcons,
    prayerNames,
} from '@/lib/prayers';
import type { PrayerDay, PrayerName, TimingName } from '@/types/prayer';

const additionalTimings: Array<{
    name: TimingName;
    label: string;
    icon: string;
}> = [
    { name: 'Imsak', label: 'الإمساك', icon: 'bi-moon' },
    { name: 'Sunrise', label: 'الشروق', icon: 'bi-sunrise' },
    { name: 'Sunset', label: 'الغروب', icon: 'bi-sunset' },
    { name: 'Midnight', label: 'منتصف الليل', icon: 'bi-moon-stars' },
    { name: 'Firstthird', label: 'الثلث الأول', icon: 'bi-1-circle' },
    { name: 'Lastthird', label: 'الثلث الأخير', icon: 'bi-3-circle' },
];

interface Props {
    day: PrayerDay;
    activePrayer?: PrayerName;
    compact?: boolean;
}

export default function PrayerTable({
    day,
    activePrayer,
    compact = false,
}: Props) {
    const { settings } = usePrayerSettings();

    if (compact) {
        return (
            <div className="wn-prayer-grid">
                {mainPrayers.map((name) => (
                    <article
                        className={`wn-card wn-prayer-card${activePrayer === name ? ' active' : ''}`}
                        key={name}
                    >
                        <i
                            aria-hidden="true"
                            className={`bi ${prayerIcons[name]}`}
                        ></i>
                        <div className="wn-prayer-name">
                            {prayerNames[name]}
                        </div>
                        <div className="wn-prayer-time">
                            {formatPrayerTime(
                                adjustedPrayerTime(
                                    day.timings[name],
                                    name,
                                    settings.prayerAdjustments,
                                ),
                            )}
                        </div>
                        <div className="wn-caption">
                            الإقامة{' '}
                            <span>
                                {addMinutes(
                                    adjustedPrayerTime(
                                        day.timings[name],
                                        name,
                                        settings.prayerAdjustments,
                                    ),
                                    settings.iqamaDelays[name],
                                )}
                            </span>
                        </div>
                    </article>
                ))}
            </div>
        );
    }

    return (
        <>
            <section className="wn-card">
                <div className="table-responsive">
                    <table className="wn-table table align-middle">
                        <thead>
                            <tr>
                                <th>الصلاة</th>
                                <th>الأذان</th>
                                <th>الإقامة</th>
                                <th>بعد الأذان</th>
                            </tr>
                        </thead>
                        <tbody>
                            {mainPrayers.map((name) => (
                                <tr
                                    className={
                                        activePrayer === name
                                            ? 'wn-highlight'
                                            : ''
                                    }
                                    key={name}
                                >
                                    <td>
                                        <i
                                            aria-hidden="true"
                                            className={`bi ${prayerIcons[name]}`}
                                        ></i>{' '}
                                        <strong>{prayerNames[name]}</strong>
                                    </td>
                                    <td>
                                        {formatPrayerTime(
                                            adjustedPrayerTime(
                                                day.timings[name],
                                                name,
                                                settings.prayerAdjustments,
                                            ),
                                        )}
                                    </td>
                                    <td>
                                        {addMinutes(
                                            adjustedPrayerTime(
                                                day.timings[name],
                                                name,
                                                settings.prayerAdjustments,
                                            ),
                                            settings.iqamaDelays[name],
                                        )}
                                    </td>
                                    <td>{settings.iqamaDelays[name]} دقيقة</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
            <div className="wn-section-heading mt-4">
                <h2 className="wn-title">علامات اليوم والليل</h2>
                <span className="wn-caption">بحسب الإحداثيات نفسها</span>
            </div>
            <section className="wn-solar-grid">
                {additionalTimings.map((timing) => (
                    <article
                        className="wn-card wn-solar-card"
                        key={timing.name}
                    >
                        <i
                            aria-hidden="true"
                            className={`bi ${timing.icon}`}
                        ></i>
                        <span>{timing.label}</span>
                        <strong>
                            {formatPrayerTime(day.timings[timing.name])}
                        </strong>
                    </article>
                ))}
            </section>
        </>
    );
}
