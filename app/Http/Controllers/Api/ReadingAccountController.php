<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ReadingAccountRequest;
use App\Models\User;
use App\ReadingVerification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Laravel\Sanctum\PersonalAccessToken;

class ReadingAccountController extends Controller
{
    public function register(ReadingAccountRequest $request): JsonResponse
    {
        $user = DB::transaction(fn (): User => User::create($request->safe()->only(['name', 'email', 'phone', 'password'])));

        $message = null;
        if (config('services.reading.verification_required')) {
            $message = app(ReadingVerification::class)->send($user)['message'];
        }

        return $this->authenticated($request, $user, $message);
    }

    public function login(ReadingAccountRequest $request): JsonResponse
    {
        $credentials = $request->safe()->only(['email', 'password']);
        if (! Auth::guard('web')->validate($credentials)) {
            throw ValidationException::withMessages(['email' => 'البريد الإلكتروني أو كلمة المرور غير صحيحة.']);
        }
        $user = User::where('email', $credentials['email'])->firstOrFail();

        return $this->authenticated($request, $user);
    }

    public function logout(Request $request): JsonResponse
    {
        $token = $request->user()->currentAccessToken();
        if ($token instanceof PersonalAccessToken) {
            $token->delete();
        } else {
            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }

        return response()->json(['revoked' => true])->header('Cache-Control', 'no-store');
    }

    private function authenticated(ReadingAccountRequest $request, User $user, ?string $message = null): JsonResponse
    {
        if ($request->hasSession()) {
            Auth::guard('web')->login($user);
            $request->session()->regenerate();
            $token = null;
        } else {
            $token = $user->createToken($request->validated('device_name') ?? 'Wanas device', ['reading:sync'], now()->addDays(90))->plainTextToken;
        }

        return response()->json(['token' => $token, 'user' => $user->only(['id', 'name', 'email', 'phone', 'email_verified_at']), 'message' => $message])->header('Cache-Control', 'no-store');
    }
}
