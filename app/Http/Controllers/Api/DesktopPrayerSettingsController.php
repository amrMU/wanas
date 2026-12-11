<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\DesktopPrayerSettings;
use App\Http\Controllers\Controller;
use App\Http\Requests\DesktopPrayerSettingsRequest;
use Illuminate\Http\JsonResponse;

class DesktopPrayerSettingsController extends Controller
{
    public function update(DesktopPrayerSettingsRequest $request, DesktopPrayerSettings $store): JsonResponse
    {
        $store->save($request->validated('settings'), (int) $request->validated('revision'));

        return response()->json(['accepted' => true]);
    }
}
