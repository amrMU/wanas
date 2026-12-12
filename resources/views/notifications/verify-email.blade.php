<x-mail::layout>
<x-slot:header>
<x-mail::header :url="config('app.url')">وَنَس | سكينة يومك</x-mail::header>
</x-slot:header>

<div dir="rtl" lang="ar" style="text-align: right;">

# {{ $greeting }}

@foreach ($introLines as $line)
{{ $line }}
@endforeach

<x-mail::button :url="$actionUrl">
{{ $actionText }}
</x-mail::button>

@foreach ($outroLines as $line)
{{ $line }}
@endforeach

إذا تعذر الضغط على الزر، انسخ الرابط التالي وافتحه في متصفحك:

<div dir="ltr" style="word-break: break-all;">[{{ $actionUrl }}]({{ $actionUrl }})</div>

مع تحيات فريق وَنَس

</div>

<x-slot:footer>
<x-mail::footer>© {{ date('Y') }} وَنَس — سكينة يومك. جميع الحقوق محفوظة.</x-mail::footer>
</x-slot:footer>
</x-mail::layout>
