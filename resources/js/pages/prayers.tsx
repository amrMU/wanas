import { Head, Link } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { usePrayerSettings } from '@/contexts/PrayerSettingsContext';
import {
    useNextPrayer,
    usePrayerCalendar,
    useTodayPrayerTimes,
} from '@/hooks/usePrayerData';
import { aladhanDateToIso, toIsoDate } from '@/lib/prayers';
import { settings as settingsRoute } from '@/routes';
import PageTopbar from './components/PageTopbar';
import PrayerCalendar from './components/PrayerCalendar';
import PrayerHero from './components/PrayerHero';
import PrayerTable from './components/PrayerTable';

export default function Prayers() {
    const { settings } = usePrayerSettings();
    const [visibleMonth, setVisibleMonth] = useState(
        () => new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    );
    const [selectedDate, setSelectedDate] = useState(() =>
        toIsoDate(new Date()),
    );
    const todaySchedule = useTodayPrayerTimes();
    const nextPrayer = useNextPrayer(
        todaySchedule.data.today,
        todaySchedule.data.tomorrow,
    );
    const calendar = usePrayerCalendar(
        visibleMonth.getFullYear(),
        visibleMonth.getMonth() + 1,
    );
    const selectedDay = useMemo(
        () =>
            calendar.data.find(
                (day) =>
                    aladhanDateToIso(day.date.gregorian.date) === selectedDate,
            ) ?? null,
        [calendar.data, selectedDate],
    );

    function changeMonth(offset: number) {
        const nextMonth = new Date(
            visibleMonth.getFullYear(),
            visibleMonth.getMonth() + offset,
            1,
        );
        setVisibleMonth(nextMonth);
        setSelectedDate(toIsoDate(nextMonth));
    }

    return (
        <>
            <Head title="مواقيت الصلاة" />
            <PageTopbar title="مواقيت الصلاة" />
            <div className="wn-content">
                <header className="wn-page-heading">
                    <div>
                        <h1>مواقيت الصلاة</h1>
                        <div className="wn-muted">
                            مواقيت دقيقة بالإحداثيات وتقويم ميلادي وهجري.
                        </div>
                    </div>
                    <Link
                        className="btn wn-btn-outline"
                        href={settingsRoute.url()}
                    >
                        <i aria-hidden="true" className="bi bi-geo-alt"></i>
                        إعدادات الموقع
                    </Link>
                </header>

                <PrayerHero
                    error={todaySchedule.error}
                    loading={todaySchedule.loading}
                    nextPrayer={nextPrayer}
                />

                {settings.location && (
                    <>
                        <div className="wn-section-heading">
                            <div>
                                <h2 className="wn-title">تقويم المواقيت</h2>
                                <span className="wn-caption">
                                    اختر أي يوم سابق أو قادم لعرض مواقيته
                                    ومناسباته.
                                </span>
                            </div>
                        </div>
                        {calendar.error && (
                            <div className="alert alert-danger" role="alert">
                                {calendar.error}
                            </div>
                        )}
                        <PrayerCalendar
                            days={calendar.data}
                            loading={calendar.loading}
                            month={visibleMonth}
                            onChangeMonth={changeMonth}
                            onSelectDate={setSelectedDate}
                            selectedDate={selectedDate}
                        />

                        {selectedDay && (
                            <section className="wn-selected-day">
                                <div className="wn-section-heading">
                                    <div>
                                        <h2 className="wn-title">
                                            {selectedDay.date.hijri.weekday.ar}،{' '}
                                            {selectedDay.date.hijri.day}{' '}
                                            {selectedDay.date.hijri.month.ar}{' '}
                                            {selectedDay.date.hijri.year} هـ
                                        </h2>
                                        <span className="wn-caption">
                                            {selectedDay.date.gregorian.date} ·{' '}
                                            {selectedDay.meta.timezone}
                                        </span>
                                    </div>
                                    {selectedDay.date.hijri.holidays.length >
                                        0 && (
                                        <span className="wn-chip">
                                            <i
                                                aria-hidden="true"
                                                className="bi bi-star-fill"
                                            ></i>{' '}
                                            {selectedDay.date.hijri.holidays.join(
                                                '، ',
                                            )}
                                        </span>
                                    )}
                                </div>
                                <PrayerTable
                                    activePrayer={
                                        selectedDate ===
                                            toIsoDate(new Date()) &&
                                        !nextPrayer?.isTomorrow
                                            ? nextPrayer?.name
                                            : undefined
                                    }
                                    day={selectedDay}
                                />
                            </section>
                        )}
                    </>
                )}
            </div>
        </>
    );
}
