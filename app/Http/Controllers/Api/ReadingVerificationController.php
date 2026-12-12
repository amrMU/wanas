<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\ReadingVerification;
use Illuminate\Auth\Events\Verified;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class ReadingVerificationController extends Controller
{
    public function resend(Request $request, ReadingVerification $verification): JsonResponse
    {
        $result = $verification->send($request->user());
        $failed = config('services.reading.verification_required') && ! $request->user()->hasVerifiedEmail() && ! $result['sent'];

        return response()->json($result, $failed ? 503 : 200);
    }

    public function verify(Request $request, string $id, string $hash): RedirectResponse
    {
        $user = User::findOrFail($id);
        abort_unless(hash_equals(sha1($user->getEmailForVerification()), $hash), 403);
        if (! $user->hasVerifiedEmail() && $user->markEmailAsVerified()) {
            event(new Verified($user));
        }

        return redirect()->route('wird', ['email_verified' => 1]);
    }
}
