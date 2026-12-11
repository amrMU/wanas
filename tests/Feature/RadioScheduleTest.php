<?php

use App\DesktopNotificationSender;
use App\RadioReminders;
use App\RadioSchedule;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    Http::preventStrayRequests();
    Storage::fake('local');
    config(['services.radio_schedule.cache_store' => 'array']);
    Cache::store('array')->flush();
    $this->travelTo(CarbonImmutable::parse('2026-12-11T10:55:00Z'));
});

it('reports unavailable schedules without inventing programme names', function () {
    config(['services.radio_schedule.stations.saudi.feed_url' => null]);
    $this->getJson(route('api.radio.schedule', ['station' => 'saudi', 'date' => '2026-12-11']))
        ->assertOk()->assertJsonPath('data.status', 'unavailable')->assertJsonPath('data.programs', [])
        ->assertJsonPath('data.sourceUrl', 'https://radioplus.sba.sa/program-grid/4');
    Http::assertNothingSent();
});

it('returns dated source programmes with explicit offsets normalized to UTC', function () {
    config(['services.radio_schedule.stations.saudi.feed_url' => 'https://schedule.example.test/feed']);
    Http::fake(['schedule.example.test/*' => Http::response(radioGuideFixture())]);
    $this->getJson(route('api.radio.schedule', ['station' => 'saudi', 'date' => '2026-12-11']))
        ->assertOk()->assertJsonPath('data.status', 'available')->assertJsonPath('data.basis', 'published_schedule')
        ->assertJsonPath('data.programs.0.startsAt', '2026-12-11T11:00:00+00:00')
        ->assertJsonPath('data.programs.0.programId', 'test-program');
});

it('rejects unknown stations and dates outside the supported window', function () {
    $this->getJson(route('api.radio.schedule', ['station' => 'unknown', 'date' => '2026-12-11']))->assertUnprocessable();
    $this->getJson(route('api.radio.schedule', ['station' => 'saudi', 'date' => '2028-01-01']))->assertUnprocessable();
    Http::assertNothingSent();
});

it('does not accept undated or timezone-free programme data', function (string $field, mixed $value) {
    config(['services.radio_schedule.stations.saudi.feed_url' => 'https://schedule.example.test/feed']);
    $data = radioGuideFixture();
    data_set($data, $field, $value);
    Http::fake(['schedule.example.test/*' => Http::response($data)]);
    $this->getJson(route('api.radio.schedule', ['station' => 'saudi', 'date' => '2026-12-11']))->assertOk()->assertJsonPath('data.status', 'unavailable')->assertJsonPath('data.programs', []);
})->with([
    'wrong source date' => ['date', '2026-12-10'],
    'missing offset' => ['programs.0.startsAt', '2026-12-11T14:00:00'],
    'negative duration' => ['programs.0.endsAt', '2026-12-11T10:00:00Z'],
]);

it('labels the last known schedule stale after a provider failure', function () {
    config(['services.radio_schedule.stations.saudi.feed_url' => 'https://schedule.example.test/feed']);
    Http::fakeSequence()->push(radioGuideFixture())->push([], 503)->push([], 503);
    $schedule = app(RadioSchedule::class);
    expect($schedule->day('saudi', '2026-12-11')['status'])->toBe('available');
    $this->travel(6)->minutes();
    expect($schedule->day('saudi', '2026-12-11')['status'])->toBe('stale');
});

it('persists desktop programme follows and rejects website access', function () {
    config(['nativephp-internal.running' => false]);
    $this->getJson(route('api.desktop.radio-reminders.index'))->assertForbidden();
    $this->putJson(route('api.desktop.radio-reminders.update'), ['revision' => 1, 'follows' => []])->assertForbidden();
    config(['nativephp-internal.running' => true]);
    $follows = [['stationId' => 'saudi', 'programId' => 'test-program', 'leadMinutes' => 5]];
    $this->putJson(route('api.desktop.radio-reminders.update'), ['revision' => 1, 'follows' => $follows])->assertOk();
    $this->getJson(route('api.desktop.radio-reminders.index'))->assertOk()->assertJsonPath('data', $follows);
});

it('delivers programme reminders once and announces source rescheduling and cancellation', function () {
    config(['services.radio_schedule.stations.saudi.feed_url' => 'https://schedule.example.test/feed']);
    $fixture = radioGuideFixture();
    Http::fake(function ($request) use (&$fixture) {
        if (str_starts_with($request->url(), 'https://schedule.example.test/feed')) {
            return Http::response($request['date'] === '2026-12-11' ? $fixture : ['date' => $request['date'], 'updatedAt' => now()->toIso8601String(), 'programs' => []]);
        }
        throw new RuntimeException('Unexpected network request.');
    });
    $sender = Mockery::mock(DesktopNotificationSender::class);
    $sender->shouldReceive('sendRadio')->once()->withArgs(fn (string $id, string $title, string $body): bool => str_contains($id, '.reminder.') && $title === 'تذكير برنامج · وَنَس');
    $sender->shouldReceive('sendRadio')->once()->withArgs(fn (string $id, string $title, string $body): bool => str_contains($id, '.change.') && $title === 'تغيّر موعد البرنامج');
    $sender->shouldReceive('sendRadio')->once()->withArgs(fn (string $id, string $title, string $body): bool => str_contains($id, '.change.') && $title === 'أُلغي موعد البرنامج');
    $reminders = app(RadioReminders::class);
    $reminders->replace([['stationId' => 'saudi', 'programId' => 'test-program', 'leadMinutes' => 5]], 1);
    $reminders->deliverDue(app(RadioSchedule::class), $sender);
    $reminders->deliverDue(app(RadioSchedule::class), $sender);
    $this->travel(6)->minutes();
    $fixture['programs'][0]['startsAt'] = '2026-12-11T14:10:00+03:00';
    $reminders->deliverDue(app(RadioSchedule::class), $sender);
    $this->travel(6)->minutes();
    $fixture['programs'][0]['cancelled'] = true;
    $reminders->deliverDue(app(RadioSchedule::class), $sender);
});

/** @return array<string, mixed> */
function radioGuideFixture(): array
{
    return ['date' => '2026-12-11', 'updatedAt' => '2026-12-11T10:50:00Z', 'programs' => [
        ['id' => 'airing-1', 'programId' => 'test-program', 'title' => 'برنامج للاختبار فقط', 'startsAt' => '2026-12-11T14:00:00+03:00', 'endsAt' => '2026-12-11T14:30:00+03:00', 'cancelled' => false],
    ]];
}
