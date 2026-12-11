<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\PrayerCalendarRequest;
use App\PrayerTimes\PrayerDataProvider;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\JsonResponse;

class PrayerCalendarController extends Controller
{
    public function __invoke(PrayerCalendarRequest $request, PrayerDataProvider $provider): JsonResponse
    {
        $data = $request->validated();

        try {
            $days = $provider->calendar(
                (float) $data['latitude'],
                (float) $data['longitude'],
                (int) $data['year'],
                (int) $data['month'],
                (int) $data['method'],
            );
        } catch (ConnectionException|RequestException $exception) {
            report($exception);

            return response()->json(['message' => 'تعذر تحميل تقويم الصلاة الآن. حاول مرة أخرى.'], 503);
        }

        return response()->json(['data' => $days]);
    }
}
