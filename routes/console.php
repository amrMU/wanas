<?php

use App\DesktopNotificationSender;
use App\PrayerEventStore;
use App\RadioReminders;
use App\RadioSchedule;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

if (config('nativephp-internal.running')) {
    Schedule::useCache('file');

    Schedule::call(fn () => app(PrayerEventStore::class)->deliverDue(app(DesktopNotificationSender::class)))
        ->name('desktop-prayer-notifications')->everyThirtySeconds()->withoutOverlapping(2);

    Schedule::call(fn () => app(RadioReminders::class)->deliverDue(app(RadioSchedule::class), app(DesktopNotificationSender::class)))
        ->name('desktop-radio-reminders')->everyMinute()->withoutOverlapping(5);
}
