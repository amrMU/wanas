<?php

declare(strict_types=1);

namespace App;

use App\Models\User;
use Illuminate\Support\Facades\Log;
use Throwable;

class ReadingVerification
{
    /** @return array{sent: bool, message: string} */
    public function send(User $user): array
    {
        if (! config('services.reading.verification_required') || $user->hasVerifiedEmail()) {
            return ['sent' => false, 'message' => 'الحساب لا يحتاج إلى تأكيد البريد الآن.'];
        }
        try {
            $user->sendEmailVerificationNotification();

            return ['sent' => true, 'message' => 'تم إرسال رابط التأكيد. راجع بريدك ومجلد الرسائل غير المرغوب فيها.'];
        } catch (Throwable) {
            Log::warning('Reading verification delivery failed.', ['user_id' => $user->id]);

            return ['sent' => false, 'message' => 'تعذر إرسال رسالة التأكيد. إعداد إرسال البريد يحتاج إلى مراجعة؛ حسابك محفوظ ويمكنك إعادة المحاولة.'];
        }
    }
}
