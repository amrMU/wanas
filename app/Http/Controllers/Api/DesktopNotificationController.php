<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\DesktopNotificationSender;
use App\Http\Controllers\Controller;
use App\Http\Requests\DesktopNotificationRequest;
use App\PrayerEventStore;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\JsonResponse;

class DesktopNotificationController extends Controller
{
    public function store(DesktopNotificationRequest $request, PrayerEventStore $events, DesktopNotificationSender $sender): JsonResponse
    {
        try {
            $events->deliver($request->event(), $sender);
        } catch (RequestException $exception) {
            return response()->json(['message' => $exception->response->json('message') ?? 'تعذر عرض إشعار النظام. راجع إعدادات الإشعارات.'], 503);
        }

        return response()->json(['accepted' => true]);
    }

    public function update(DesktopNotificationRequest $request, PrayerEventStore $events): JsonResponse
    {
        $events->replace($request->validated('events'), (int) $request->validated('revision'));

        return response()->json(['accepted' => true]);
    }
}
