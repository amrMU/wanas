<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\RadioScheduleRequest;
use App\RadioSchedule;
use Illuminate\Http\JsonResponse;

class RadioScheduleController extends Controller
{
    public function __invoke(RadioScheduleRequest $request, RadioSchedule $schedule): JsonResponse
    {
        return response()->json(['data' => $schedule->day($request->validated('station'), $request->validated('date'))]);
    }
}
