import { usePrayerSettings } from '@/contexts/PrayerSettingsContext';
import {
    adjustedPrayerTime,
    aladhanDateToIso,
    formatPrayerTime,
    toIsoDate,
} from '@/lib/prayers';
import type { PrayerDay } from '@/types/prayer';

interface Props {
    days: PrayerDay[];
    month: Date;
    selectedDate: string;
    loading: boolean;
    onChangeMonth: (offset: number) => void;
    onSelectDate: (date: string) => void;
}

const weekDays = [
    'السبت',
    'الأحد',
    'الاثنين',
    'الثلاثاء',
    'الأربعاء',
    'الخميس',
    'الجمعة',
];

export default function PrayerCalendar({
    days,
    month,
    selectedDate,
    loading,
    onChangeMonth,
    onSelectDate,
}: Props) {
    const { settings } = usePrayerSettings();
    const firstDayOffset = days.length
        ? (new Date(aladhanDateToIso(days[0].date.gregorian.date)).getDay() +
              1) %
          7
        : 0;

    return (
        <section className="wn-card wn-calendar-card">
            <header className="wn-calendar-header">
                <button
                    aria-label="الشهر السابق"
                    className="wn-icon-btn"
                    onClick={() => onChangeMonth(-1)}
                    type="button"
                >
                    <i aria-hidden="true" className="bi bi-chevron-right"></i>
                </button>
                <div>
                    <strong>
                        {month.toLocaleDateString('ar-EG', {
                            month: 'long',
                            year: 'numeric',
                        })}
                    </strong>
                    <span>ميلادي وهجري</span>
                </div>
                <button
                    aria-label="الشهر التالي"
                    className="wn-icon-btn"
                    onClick={() => onChangeMonth(1)}
                    type="button"
                >
                    <i aria-hidden="true" className="bi bi-chevron-left"></i>
                </button>
            </header>
            <div className="wn-calendar-weekdays">
                {weekDays.map((day) => (
                    <span key={day}>{day}</span>
                ))}
            </div>
            {loading ? (
                <div className="wn-calendar-loading">
                    <span className="spinner-border spinner-border-sm"></span>
                    جارٍ تحميل أيام الشهر…
                </div>
            ) : (
                <div className="wn-calendar-grid">
                    {Array.from({ length: firstDayOffset }).map((_, index) => (
                        <span aria-hidden="true" key={`empty-${index}`}></span>
                    ))}
                    {days.map((day) => {
                        const date = aladhanDateToIso(day.date.gregorian.date);
                        const isToday = date === toIsoDate(new Date());
                        const isSelected = date === selectedDate;

                        return (
                            <button
                                className={`${isSelected ? 'selected ' : ''}${isToday ? 'today' : ''}`}
                                key={date}
                                onClick={() => onSelectDate(date)}
                                type="button"
                            >
                                <span className="wn-calendar-gregorian">
                                    {day.date.gregorian.day}
                                </span>
                                <span className="wn-calendar-hijri">
                                    {day.date.hijri.day}{' '}
                                    {day.date.hijri.month.ar}
                                </span>
                                <small>
                                    الفجر{' '}
                                    {formatPrayerTime(
                                        adjustedPrayerTime(
                                            day.timings.Fajr,
                                            'Fajr',
                                            settings.prayerAdjustments,
                                        ),
                                    )}
                                </small>
                                {day.date.hijri.holidays.length > 0 && (
                                    <i
                                        aria-label="مناسبة هجرية"
                                        className="bi bi-star-fill"
                                    ></i>
                                )}
                            </button>
                        );
                    })}
                </div>
            )}
        </section>
    );
}
