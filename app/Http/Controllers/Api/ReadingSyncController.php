<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ReadingOperationRequest;
use App\ReadingSync;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReadingSyncController extends Controller
{
    public function show(Request $request, ReadingSync $sync): JsonResponse
    {
        if (config('services.reading.verification_required') && ! $request->user()->hasVerifiedEmail()) {
            return response()->json(['user' => $request->user()->only(['id', 'name', 'email', 'phone', 'email_verified_at']), 'requires_verification' => true, 'positions' => [], 'khatmas' => [], 'reminder' => null])->header('Cache-Control', 'no-store');
        }

        return response()->json($sync->snapshot($request->user()))->header('Cache-Control', 'no-store');
    }

    public function store(ReadingOperationRequest $request, ReadingSync $sync): JsonResponse
    {
        return response()->json($sync->apply($request->user(), $request->validated()))->header('Cache-Control', 'no-store');
    }
}
