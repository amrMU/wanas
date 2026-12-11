<?php

use App\DesktopNotificationSender;
use App\PrayerEventStore;
use Carbon\CarbonImmutable;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    Storage::fake('local');
    Http::preventStrayRequests();
    config(['nativephp-internal.api_url' => 'http://127.0.0.1:4999/api/', 'nativephp-internal.secret' => 'test-only-secret']);
});

it('rejects native notification writes from the website', function () {
    config(['nativephp-internal.running' => false]);
    $this->postJson(route('api.desktop.notifications.store'), ['kind' => 'test', 'id' => 'test.1'])->assertForbidden();
    $this->putJson(route('api.desktop.notifications.update'), ['revision' => 1, 'events' => []])->assertForbidden();
    Http::assertNothingSent();
});

it('sends a real native bridge request once for the same event reference', function () {
    config(['nativephp-internal.running' => true]);
    Http::fake(['127.0.0.1:4999/api/notification' => Http::response(['reference' => 'adhan.2026-12-11.Fajr'])]);
    $event = ['kind' => 'adhan', 'prayer' => 'Fajr', 'id' => 'adhan.2026-12-11.Fajr'];
    $this->postJson(route('api.desktop.notifications.store'), $event)->assertOk()->assertJsonPath('accepted', true);
    $this->postJson(route('api.desktop.notifications.store'), $event)->assertOk();
    Http::assertSentCount(1);
    Http::assertSent(fn ($request): bool => $request['title'] === 'حان الآن موعد صلاة الفجر' && $request->hasHeader('X-NativePHP-Secret', 'test-only-secret'));
});

it('does not record a failed native delivery as successful', function () {
    $sender = app(DesktopNotificationSender::class);
    $store = app(PrayerEventStore::class);
    $event = ['kind' => 'adhan', 'prayer' => 'Fajr', 'id' => 'adhan.2026-12-11.Fajr'];
    Http::fakeSequence()->push([], 503)->push([], 200);
    expect(fn () => $store->deliver($event, $sender))->toThrow(RequestException::class);
    $store->deliver($event, $sender);
    Http::assertSentCount(2);
});

it('delivers a saved due reminder without an open page and skips expired or future reminders', function () {
    $this->travelTo(CarbonImmutable::parse('2026-12-11T03:00:30Z'));
    $store = app(PrayerEventStore::class);
    $store->replace([
        ['kind' => 'adhan', 'prayer' => 'Fajr', 'id' => 'due', 'at' => '2026-12-11T03:00:00.000Z'],
        ['kind' => 'adhan', 'prayer' => 'Dhuhr', 'id' => 'future', 'at' => '2026-12-11T10:00:00.000Z'],
        ['kind' => 'adhan', 'prayer' => 'Isha', 'id' => 'expired', 'at' => '2026-12-10T18:00:00.000Z'],
    ], 1);
    Http::fake(['*' => Http::response([], 200)]);
    $store->deliverDue(app(DesktopNotificationSender::class));
    $store->deliverDue(app(DesktopNotificationSender::class));
    Http::assertSentCount(1);
    Http::assertSent(fn ($request): bool => $request['reference'] === 'due');
});

it('cancels reminders and ignores an older replacement arriving late', function () {
    config(['nativephp-internal.running' => true]);
    $this->travelTo(CarbonImmutable::parse('2026-12-11T03:00:30Z'));
    $event = ['kind' => 'adhan', 'prayer' => 'Fajr', 'id' => 'due', 'at' => '2026-12-11T03:00:00.000Z'];
    $this->putJson(route('api.desktop.notifications.update'), ['events' => [$event], 'revision' => 10])->assertOk();
    $this->putJson(route('api.desktop.notifications.update'), ['events' => [], 'revision' => 12])->assertOk();
    $this->putJson(route('api.desktop.notifications.update'), ['events' => [$event], 'revision' => 11])->assertOk();
    app(PrayerEventStore::class)->deliverDue(app(DesktopNotificationSender::class));
    Http::assertNothingSent();
});

it('rejects arbitrary notification types and invalid schedule dates', function () {
    config(['nativephp-internal.running' => true]);
    $this->postJson(route('api.desktop.notifications.store'), ['kind' => 'arbitrary', 'id' => 'test.1'])->assertUnprocessable();
    $this->putJson(route('api.desktop.notifications.update'), ['revision' => 1, 'events' => [['kind' => 'adhan', 'prayer' => 'Fajr', 'id' => 'due', 'at' => 'not-a-date']]])->assertUnprocessable();
    Http::assertNothingSent();
});

it('surfaces an OS rejection instead of reporting notification success', function () {
    config(['nativephp-internal.running' => true]);
    Http::fake(['*' => Http::response(['message' => 'macOS signature required'], 503)]);
    $this->postJson(route('api.desktop.notifications.store'), ['kind' => 'test', 'id' => 'test.rejected'])
        ->assertServiceUnavailable()->assertJsonPath('message', 'macOS signature required');
});
