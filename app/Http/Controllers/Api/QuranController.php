<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\QuranLibrary;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\JsonResponse;
use UnexpectedValueException;

class QuranController extends Controller
{
    public function __invoke(QuranLibrary $library): JsonResponse
    {
        try {
            return response()->json(['data' => $library->get()]);
        } catch (ConnectionException|RequestException|UnexpectedValueException $exception) {
            report($exception);

            return response()->json(['message' => 'تعذر تحميل المصحف الآن. تأكد من الاتصال وحاول مرة أخرى.'], 503);
        }
    }
}
