<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\DailyPrayerTimesRequest;
use App\PrayerTimes\PrayerDataProvider;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\JsonResponse;
use Throwable;

class PrayerTimesController extends Controller
{
    public function __invoke(DailyPrayerTimesRequest $request, PrayerDataProvider $provider): JsonResponse
    {
        $data = $request->validated();

        try {
            $day = $provider->daily(
                (float) $data['latitude'],
                (float) $data['longitude'],
                $data['date'],
                (int) $data['method'],
            );
        } catch (ConnectionException|RequestException $exception) {
            $this->reportProviderFailure($exception);

            return response()->json(['message' => 'تعذر تحميل مواقيت الصلاة الآن. حاول مرة أخرى.'], 503);
        }

        return response()->json(['data' => $day]);
    }

    private function reportProviderFailure(Throwable $exception): void
    {
        report($exception);
    }
}
