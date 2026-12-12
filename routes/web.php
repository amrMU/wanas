<?php

use App\Http\Controllers\Api\DesktopNotificationController;
use App\Http\Controllers\Api\DesktopPrayerSettingsController;
use App\Http\Controllers\Api\LocationSearchController;
use App\Http\Controllers\Api\LocationSuggestionController;
use App\Http\Controllers\Api\PrayerCalendarController;
use App\Http\Controllers\Api\PrayerTimesController;
use App\Http\Controllers\Api\QuranController;
use App\Http\Controllers\Api\RadioReminderController;
use App\Http\Controllers\Api\RadioScheduleController;
use App\Http\Controllers\Api\ReadingVerificationController;
use App\Http\Controllers\Api\ReverseGeocodeController;
use Illuminate\Support\Facades\Route;

Route::prefix('api')->group(function (): void {
    Route::put('/desktop/prayer-settings', [DesktopPrayerSettingsController::class, 'update'])->middleware('throttle:120,1')->name('api.desktop.prayer-settings.update');
    Route::get('/locations/suggestions', LocationSuggestionController::class)->middleware('throttle:120,1')->name('api.locations.suggestions');
    Route::get('/desktop/radio-reminders', [RadioReminderController::class, 'index'])->name('api.desktop.radio-reminders.index');
    Route::put('/desktop/radio-reminders', [RadioReminderController::class, 'update'])->middleware('throttle:30,1')->name('api.desktop.radio-reminders.update');
    Route::get('/radio/schedule', RadioScheduleController::class)->middleware('throttle:30,1')->name('api.radio.schedule');
    Route::post('/desktop/notifications', [DesktopNotificationController::class, 'store'])->middleware('throttle:30,1')->name('api.desktop.notifications.store');
    Route::put('/desktop/notifications', [DesktopNotificationController::class, 'update'])->middleware('throttle:30,1')->name('api.desktop.notifications.update');
    Route::get('/quran', QuranController::class)->name('api.quran');
    Route::get('/prayer-times/daily', PrayerTimesController::class)->name('api.prayer-times.daily');
    Route::get('/prayer-times/calendar', PrayerCalendarController::class)->name('api.prayer-times.calendar');
    Route::get('/locations/reverse', ReverseGeocodeController::class)->name('api.locations.reverse');
    Route::get('/locations/search', LocationSearchController::class)
        ->middleware('throttle:6,1')
        ->name('api.locations.search');
});

Route::inertia('/', 'index')->name('home');
Route::inertia('/prayers', 'prayers')->name('prayers');
Route::inertia('/quran', 'quran')->name('quran');
Route::inertia('/radio', 'radio')->name('radio');
Route::inertia('/settings', 'settings')->name('settings');
Route::inertia('/wird', 'wird')->name('wird');

Route::get('/verify-email/{id}/{hash}', [ReadingVerificationController::class, 'verify'])
    ->middleware(['signed', 'throttle:10,1'])->name('verification.verify');
