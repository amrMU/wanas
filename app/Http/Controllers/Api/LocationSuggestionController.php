<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\LocationSearchRequest;
use App\PrayerTimes\GeoNamesLocationSearcher;
use Illuminate\Http\JsonResponse;

class LocationSuggestionController extends Controller
{
    public function __invoke(LocationSearchRequest $request, GeoNamesLocationSearcher $places): JsonResponse
    {
        return response()->json(['data' => $places->search($request->string('query')->squish()->toString())]);
    }
}
