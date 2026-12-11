<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\RadioReminderRequest;
use App\RadioReminders;
use Illuminate\Http\JsonResponse;

class RadioReminderController extends Controller
{
    public function index(RadioReminders $reminders): JsonResponse
    {
        abort_unless(config('nativephp-internal.running'), 403);

        return response()->json(['data' => $reminders->follows()]);
    }

    public function update(RadioReminderRequest $request, RadioReminders $reminders): JsonResponse
    {
        $reminders->replace($request->validated('follows'), (int) $request->validated('revision'));

        return response()->json(['accepted' => true]);
    }
}
