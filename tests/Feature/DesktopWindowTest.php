<?php

use App\Providers\AppServiceProvider;
use App\Providers\NativeAppServiceProvider;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;

it('opens a usable centred window that fits the active screen', function (array $workArea, array $expected) {
    config(['nativephp-internal.api_url' => 'http://127.0.0.1:4999/api/']);
    Http::preventStrayRequests();
    Http::fake([
        '127.0.0.1:4999/api/screen/active' => Http::response(['workArea' => $workArea]),
        '127.0.0.1:4999/api/window/open' => Http::response([], 200),
    ]);

    (new NativeAppServiceProvider)->boot();

    Http::assertSent(function (Request $request) use ($expected): bool {
        if (! str_ends_with($request->url(), '/window/open')) {
            return false;
        }
        foreach ($expected as $key => $value) {
            if ($request[$key] !== $value) {
                return false;
            }
        }

        return $request['resizable'] === true && $request['rememberState'] === false;
    });
})->with([
    'large desktop' => [['x' => 0, 'y' => 24, 'width' => 1920, 'height' => 1080], ['width' => 1280, 'height' => 820, 'minWidth' => 1060, 'minHeight' => 700, 'x' => 320, 'y' => 154]],
    'short laptop screen' => [['x' => 0, 'y' => 24, 'width' => 1366, 'height' => 728], ['width' => 1280, 'height' => 696, 'minWidth' => 1060, 'minHeight' => 696, 'x' => 43, 'y' => 40]],
    'small external screen' => [['x' => -980, 'y' => 0, 'width' => 980, 'height' => 640], ['width' => 948, 'height' => 608, 'minWidth' => 948, 'minHeight' => 608, 'x' => -964, 'y' => 16]],
]);

it('uses local file cache for the desktop without changing website cache settings', function (bool $native, string $expected) {
    config(['nativephp-internal.running' => $native, 'cache.default' => 'array', 'cache.limiter' => 'array']);

    (new AppServiceProvider($this->app))->boot();

    expect(config('cache.default'))->toBe($expected)
        ->and(config('cache.limiter'))->toBe($expected);
})->with([[true, 'file'], [false, 'array']]);
