<?php

use App\Http\Controllers\Api\ReadingAccountController;
use App\Http\Controllers\Api\ReadingSyncController;
use App\Http\Controllers\Api\ReadingVerificationController;
use App\Http\Middleware\EnsureReadingEmailIsVerified;
use Illuminate\Support\Facades\Route;

Route::prefix('v1/reading')->group(function (): void {
    Route::post('/register', [ReadingAccountController::class, 'register'])->middleware('throttle:5,1')->name('reading.register');
    Route::post('/login', [ReadingAccountController::class, 'login'])->middleware('throttle:10,1')->name('reading.login');
    Route::middleware(['auth:sanctum', 'abilities:reading:sync', 'throttle:120,1'])->group(function (): void {
        Route::get('/state', [ReadingSyncController::class, 'show'])->name('reading.state');
        Route::post('/operations', [ReadingSyncController::class, 'store'])->middleware(EnsureReadingEmailIsVerified::class)->name('reading.operations');
        Route::post('/verification-notification', [ReadingVerificationController::class, 'resend'])->middleware('throttle:3,1')->name('reading.verification.send');
        Route::post('/logout', [ReadingAccountController::class, 'logout'])->name('reading.logout');
    });
});
