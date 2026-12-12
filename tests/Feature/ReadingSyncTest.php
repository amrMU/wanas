<?php

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;

function readingOperation(User $user, string $type, array $data, ?string $id = null): array
{
    return ['owner_id' => $user->id, 'operation_id' => $id ?? (string) Str::uuid(), 'type' => $type, 'data' => $data];
}

it('issues hashed Sanctum tokens to native clients and revokes only the current token', function () {
    $user = User::factory()->create(['password' => 'Reading12345']);
    $first = $this->postJson('/api/v1/reading/login', ['email' => $user->email, 'password' => 'Reading12345', 'device_name' => 'desktop'])->assertOk()->json('token');
    $second = $user->createToken('mobile', ['reading:sync'])->plainTextToken;
    expect($first)->toContain('|');
    expect(DB::table('personal_access_tokens')->first()->token)->not->toBe($first);
    $this->withToken($first)->getJson('/api/v1/reading/state')->assertOk();
    $this->withToken($first)->postJson('/api/v1/reading/logout')->assertOk();
    app('auth')->forgetGuards();
    $this->withToken($first)->getJson('/api/v1/reading/state')->assertUnauthorized();
    app('auth')->forgetGuards();
    $this->withToken($second)->getJson('/api/v1/reading/state')->assertOk();
});

it('uses session cookies for first party browser sign in without issuing an API token', function () {
    config(['sanctum.stateful' => ['localhost']]);
    $user = User::factory()->create(['password' => 'Reading12345']);
    $this->withHeader('Origin', 'http://localhost')->postJson('/api/v1/reading/login', ['email' => $user->email, 'password' => 'Reading12345', 'name' => '', 'password_confirmation' => ''])
        ->assertOk()->assertJsonPath('token', null);
    $this->assertAuthenticatedAs($user, 'web');
    $this->assertDatabaseCount('personal_access_tokens', 0);
});

it('requires authentication and reading token abilities', function () {
    $this->getJson('/api/v1/reading/state')->assertUnauthorized();
    $token = User::factory()->create()->createToken('wrong', ['other'])->plainTextToken;
    $this->withToken($token)->getJson('/api/v1/reading/state')->assertForbidden();
});

it('keeps browsing and listening separate without inventing completed pages', function () {
    $user = User::factory()->create();
    Sanctum::actingAs($user, ['reading:sync']);
    foreach (['browse' => 20, 'listen' => 40] as $stream => $page) {
        $this->postJson('/api/v1/reading/operations', readingOperation($user, 'position', ['stream' => $stream, 'page' => $page, 'verse_id' => null, 'expected_revision' => 0]))->assertOk();
    }
    $this->getJson('/api/v1/reading/state')->assertJsonCount(2, 'positions')->assertJsonCount(0, 'khatmas');
    $this->assertDatabaseCount('reading_completions', 0);
});

it('records explicit page completion once and rejects changes to another users khatma', function () {
    $user = User::factory()->create();
    Sanctum::actingAs($user, ['reading:sync']);
    $id = (string) Str::uuid();
    $this->postJson('/api/v1/reading/operations', readingOperation($user, 'khatma', ['id' => $id, 'title' => 'Test', 'start_page' => 1, 'end_page' => 10, 'daily_goal' => 4, 'timezone' => 'Africa/Cairo']))->assertOk();
    $complete = readingOperation($user, 'complete', ['khatma_id' => $id, 'page' => 3, 'completed_on' => '2026-12-10']);
    $this->postJson('/api/v1/reading/operations', $complete)->assertOk();
    $this->postJson('/api/v1/reading/operations', $complete)->assertOk();
    $this->postJson('/api/v1/reading/operations', readingOperation($user, 'complete', $complete['data']))->assertOk();
    $this->assertDatabaseCount('reading_completions', 1);
    $this->postJson('/api/v1/reading/operations', readingOperation($user, 'complete', [...$complete['data'], 'page' => 11]))->assertUnprocessable();
    $other = User::factory()->create();
    Sanctum::actingAs($other, ['reading:sync']);
    $this->postJson('/api/v1/reading/operations', readingOperation($other, 'complete', $complete['data']))->assertNotFound();
    $this->getJson('/api/v1/reading/state')->assertJsonCount(0, 'khatmas');
});

it('rejects stale position writes and mismatched account outboxes', function () {
    $user = User::factory()->create();
    Sanctum::actingAs($user, ['reading:sync']);
    $data = ['stream' => 'browse', 'page' => 10, 'verse_id' => null, 'expected_revision' => 0];
    $first = readingOperation($user, 'position', $data);
    $this->postJson('/api/v1/reading/operations', $first)->assertOk();
    $this->postJson('/api/v1/reading/operations', $first)->assertOk();
    $this->postJson('/api/v1/reading/operations', readingOperation($user, 'position', [...$data, 'page' => 20]))->assertStatus(409);
    $this->postJson('/api/v1/reading/operations', [...$first, 'data' => [...$data, 'page' => 30]])->assertStatus(409);
    $this->postJson('/api/v1/reading/operations', [...$first, 'owner_id' => User::factory()->create()->id])->assertForbidden();
    $this->assertDatabaseHas('reading_positions', ['user_id' => $user->id, 'page' => 10, 'revision' => 1]);
});

it('registers accounts through Sanctum and rejects invalid credentials', function () {
    Notification::fake();
    $response = $this->postJson('/api/v1/reading/register', ['name' => 'Reader', 'phone' => '+12025550123', 'email' => 'Reader@Example.test', 'password' => 'Reading12345', 'password_confirmation' => 'Reading12345'])->assertOk();
    expect($response->json('token'))->toContain('|');
    $this->assertDatabaseHas('users', ['email' => 'reader@example.test']);
    $this->assertDatabaseCount('personal_access_tokens', 1);
    $this->postJson('/api/v1/reading/login', ['email' => 'reader@example.test', 'password' => 'incorrect'])->assertUnprocessable();
});

it('keeps reminder preferences separate and rejects stale reminder writes', function () {
    $user = User::factory()->create();
    Sanctum::actingAs($user, ['reading:sync']);
    $data = ['enabled' => true, 'time' => '20:00', 'timezone' => 'Africa/Cairo', 'expected_revision' => 0];
    $this->postJson('/api/v1/reading/operations', readingOperation($user, 'reminder', $data))->assertOk()->assertJsonPath('reminder.time', '20:00');
    $this->postJson('/api/v1/reading/operations', readingOperation($user, 'reminder', [...$data, 'time' => '22:00']))->assertStatus(409);
    $this->assertDatabaseCount('reading_completions', 0);
});

it('rejects expired Sanctum tokens and logs out browser sessions', function () {
    $user = User::factory()->create();
    $token = $user->createToken('expired', ['reading:sync'], now()->subMinute())->plainTextToken;
    $this->withToken($token)->getJson('/api/v1/reading/state')->assertUnauthorized();
    $this->flushHeaders();
    config(['sanctum.stateful' => ['localhost']]);
    $this->actingAs($user, 'web')->withHeader('Origin', 'http://localhost')->postJson('/api/v1/reading/logout')->assertOk();
    $this->assertGuest('web');
});

it('requires an explicit central origin for native clients instead of silently creating local accounts', function () {
    Storage::fake('local');
    config(['nativephp-internal.running' => true, 'services.reading.url' => '']);
    $this->get('/wird')->assertInertia(fn ($page) => $page->where('readingApiOrigin', null));
    config(['services.reading.url' => 'https://wanas.example.test']);
    $this->get('/wird')->assertInertia(fn ($page) => $page->where('readingApiOrigin', 'https://wanas.example.test'));
});
