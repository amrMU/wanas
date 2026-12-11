<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\LocationSearchRequest;
use App\PrayerTimes\LocationSearcher;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\JsonResponse;

class LocationSearchController extends Controller
{
    public function __invoke(LocationSearchRequest $request, LocationSearcher $searcher): JsonResponse
    {
        try {
            $results = $searcher->search($request->string('query')->squish()->toString());
        } catch (ConnectionException|RequestException $exception) {
            report($exception);

            return response()->json(['message' => 'تعذر البحث عن المكان الآن. حاول مرة أخرى.'], 503);
        }

        return response()->json(['data' => $results]);
    }
}
