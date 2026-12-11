<?php

namespace App\Providers;

use App\PrayerTimes\AladhanPrayerDataProvider;
use App\PrayerTimes\CompositeLocationSearcher;
use App\PrayerTimes\LocationSearcher;
use App\PrayerTimes\NominatimReverseGeocoder;
use App\PrayerTimes\PrayerDataProvider;
use App\PrayerTimes\ReverseGeocoder;
use Carbon\CarbonImmutable;
use Illuminate\Console\Events\CommandStarting;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\File;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;
use RuntimeException;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->bind(PrayerDataProvider::class, AladhanPrayerDataProvider::class);
        $this->app->bind(ReverseGeocoder::class, NominatimReverseGeocoder::class);
        $this->app->bind(LocationSearcher::class, CompositeLocationSearcher::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();

        if (config('nativephp-internal.running')) {
            config(['cache.default' => 'file', 'cache.limiter' => 'file']);
        }

        Event::listen(CommandStarting::class, function (CommandStarting $event): void {
            if ($event->command === 'native:run' && File::exists('/.dockerenv')) {
                throw new RuntimeException(
                    'Run NativePHP on your desktop host, not inside Docker/Sail. Exit the container, open the project in your Mac terminal, run npm --prefix nativephp/electron install, then php artisan native:run --no-dependencies. Keep Sail for the web app and database.',
                );
            }
        });
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }
}
