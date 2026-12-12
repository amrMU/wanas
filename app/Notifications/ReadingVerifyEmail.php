<?php

declare(strict_types=1);

namespace App\Notifications;

use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Notifications\Messages\MailMessage;

class ReadingVerifyEmail extends VerifyEmail
{
    protected function buildMailMessage($url): MailMessage
    {
        return (new MailMessage)
            ->subject('تأكيد بريدك الإلكتروني في وَنَس')
            ->markdown('notifications.verify-email')
            ->greeting('أهلًا بك في وَنَس')
            ->line('أكّد بريدك الإلكتروني لحفظ وردك وختماتك ومزامنتها بين أجهزتك.')
            ->action('تأكيد البريد الإلكتروني', $url)
            ->line('الرابط صالح لمدة ساعة. إذا لم تنشئ هذا الحساب، تجاهل هذه الرسالة.');
    }
}
