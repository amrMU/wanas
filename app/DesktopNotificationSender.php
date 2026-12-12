<?php

declare(strict_types=1);

namespace App;

use Illuminate\Support\Facades\Http;

class DesktopNotificationSender
{
    /** @param array{id: string, kind: string, prayer?: string} $event */
    public function send(array $event): void
    {
        $names = ['Fajr' => 'الفجر', 'Dhuhr' => 'الظهر', 'Asr' => 'العصر', 'Maghrib' => 'المغرب', 'Isha' => 'العشاء'];
        $prayer = $names[$event['prayer'] ?? ''] ?? '';
        $title = match ($event['kind']) {
            'wird' => 'موعد وردك اليومي',
            'adhan' => "حان الآن موعد صلاة {$prayer}",
            'iqama' => "حان موعد إقامة صلاة {$prayer}",
            default => 'إشعار تجريبي من وَنَس',
        };

        $this->sendMessage($event['id'], $title, $event['kind'] === 'wird' ? 'عندك ورد لم يكتمل اليوم. افتح وَنَس وتابع ختمتك.' : ($event['kind'] === 'test' ? 'إذا ظهر هذا التنبيه، فقد استقبل النظام طلب الإشعار.' : 'حي على الصلاة · وَنَس'));
    }

    public function sendRadio(string $id, string $title, string $body): void
    {
        $this->sendMessage($id, $title, $body);
    }

    private function sendMessage(string $id, string $title, string $body): void
    {
        Http::baseUrl((string) config('nativephp-internal.api_url'))
            ->withHeaders(['X-NativePHP-Secret' => (string) config('nativephp-internal.secret')])
            ->asJson()->connectTimeout(2)->timeout(5)
            ->post('notification', [
                'reference' => $id, 'title' => $title, 'body' => $body, 'silent' => true,
            ])->throw();
    }
}
