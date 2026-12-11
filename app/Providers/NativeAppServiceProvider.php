<?php

namespace App\Providers;

use Native\Desktop\Contracts\ProvidesPhpIni;
use Native\Desktop\Facades\Screen;
use Native\Desktop\Facades\Window;

class NativeAppServiceProvider implements ProvidesPhpIni
{
    /**
     * Executed once the native application has been booted.
     * Use this method to open windows, register global shortcuts, etc.
     */
    public function boot(): void
    {
        $workArea = Screen::active()['workArea'] ?? [];
        $availableWidth = max(1, (int) ($workArea['width'] ?? 1440));
        $availableHeight = max(1, (int) ($workArea['height'] ?? 900));
        $width = min(1280, max(1, $availableWidth - 32));
        $height = min(820, max(1, $availableHeight - 32));

        Window::open()
            ->title('وَنَس')
            ->width($width)
            ->height($height)
            ->minWidth(min(1060, $width))
            ->minHeight(min(700, $height))
            ->position(
                (int) ($workArea['x'] ?? 0) + intdiv($availableWidth - $width, 2),
                (int) ($workArea['y'] ?? 0) + intdiv($availableHeight - $height, 2),
            )
            ->resizable()
            ->webPreferences(['backgroundThrottling' => false, 'autoplayPolicy' => 'no-user-gesture-required']);
    }

    /**
     * Return an array of php.ini directives to be set.
     *
     * @return array<string, bool|float|int|string|null>
     */
    public function phpIni(): array
    {
        return [
        ];
    }
}
