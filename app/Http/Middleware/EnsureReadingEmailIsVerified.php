<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureReadingEmailIsVerified
{
    public function handle(Request $request, Closure $next): Response
    {
        abort_if(config('services.reading.verification_required') && ! $request->user()->hasVerifiedEmail(), 403, 'أكّد بريدك الإلكتروني أولًا لتفعيل حفظ القراءة والمزامنة.');

        return $next($request);
    }
}
