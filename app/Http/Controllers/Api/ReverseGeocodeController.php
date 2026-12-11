<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ReverseGeocodeRequest;
use App\PrayerTimes\ReverseGeocoder;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\JsonResponse;

class ReverseGeocodeController extends Controller
{
    public function __invoke(ReverseGeocodeRequest $request, ReverseGeocoder $geocoder): JsonResponse
    {
        $data = $request->validated();

        try {
            $location = $geocoder->reverse(
                (float) $data['latitude'],
                (float) $data['longitude'],
            );
        } catch (ConnectionException|RequestException $exception) {
            report($exception);

            return response()->json(['message' => 'تم تحديد الإحداثيات، لكن تعذر قراءة اسم المكان.'], 503);
        }

        return response()->json(['data' => $location]);
    }
}
