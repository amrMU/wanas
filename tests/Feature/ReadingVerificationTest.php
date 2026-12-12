<?php

use App\Models\User;
use App\Notifications\ReadingVerifyEmail;
use App\ReadingVerification;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;

it('requires an international phone and sends a signed verification link on registration', function () {
    Notification::fake();
    config(['services.reading.verification_required' => true]);
    $data = ['name' => 'Reader', 'email' => 'new@example.test', 'password' => 'Reading12345', 'password_confirmation' => 'Reading12345'];
    $this->postJson('/api/v1/reading/register', $data)->assertUnprocessable()->assertJsonValidationErrors('phone');
    $response = $this->postJson('/api/v1/reading/register', [...$data, 'phone' => '+1 (202) 555-0123'])->assertOk();
    $user = User::where('email', $data['email'])->firstOrFail();
    expect($user->phone)->toBe('+12025550123');
    Notification::assertSentTo($user, ReadingVerifyEmail::class);
    $this->withToken($response->json('token'))->getJson('/api/v1/reading/state')->assertJsonPath('requires_verification', true)->assertJsonCount(0, 'khatmas');
    $this->postJson('/api/v1/reading/operations', ['owner_id' => $user->id, 'operation_id' => (string) Str::uuid(), 'type' => 'position', 'data' => ['stream' => 'browse', 'page' => 10, 'verse_id' => null, 'expected_revision' => 0]])->assertForbidden();
});

it('verifies an email using a valid expiring signed link without requiring a second device login', function () {
    $user = User::factory()->unverified()->create();
    $url = URL::temporarySignedRoute('verification.verify', now()->addHour(), ['id' => $user->id, 'hash' => sha1($user->email)]);
    $this->get($url)->assertRedirect(route('wird', ['email_verified' => 1]));
    expect($user->fresh()->hasVerifiedEmail())->toBeTrue();
    $this->get($url)->assertRedirect();
});

it('rejects expired links and signed links for the wrong email hash', function () {
    $user = User::factory()->unverified()->create();
    $this->get(URL::temporarySignedRoute('verification.verify', now()->subMinute(), ['id' => $user->id, 'hash' => sha1($user->email)]))->assertForbidden();
    $this->get(URL::temporarySignedRoute('verification.verify', now()->addHour(), ['id' => $user->id, 'hash' => sha1('wrong@example.test')]))->assertForbidden();
    expect($user->fresh()->hasVerifiedEmail())->toBeFalse();
});

it('can disable verification without marking the email falsely verified or sending messages', function () {
    Notification::fake();
    config(['services.reading.verification_required' => false]);
    $user = User::factory()->unverified()->create();
    Sanctum::actingAs($user, ['reading:sync']);
    $this->getJson('/api/v1/reading/state')->assertJsonPath('requires_verification', false);
    $this->postJson('/api/v1/reading/operations', ['owner_id' => $user->id, 'operation_id' => (string) Str::uuid(), 'type' => 'position', 'data' => ['stream' => 'browse', 'page' => 10, 'verse_id' => null, 'expected_revision' => 0]])->assertOk();
    app(ReadingVerification::class)->send($user);
    Notification::assertNothingSent();
    expect($user->fresh()->hasVerifiedEmail())->toBeFalse();
});

it('reports mail transport failures without deleting the account', function () {
    config(['services.reading.verification_required' => true]);
    $user = User::factory()->unverified()->create();
    Sanctum::actingAs($user, ['reading:sync']);
    Notification::shouldReceive('send')->once()->andThrow(new RuntimeException('transport unavailable'));
    $this->postJson('/api/v1/reading/verification-notification')->assertServiceUnavailable()->assertJsonPath('sent', false);
    $this->assertDatabaseHas('users', ['id' => $user->id]);
});

it('delivers a Wanas verification notification through the default Laravel mailer', function () {
    config([
        'mail.default' => 'array',
        'mail.from.address' => 'wanas@example.test',
        'mail.from.name' => 'Wanas',
    ]);
    $user = User::factory()->unverified()->create();

    $user->sendEmailVerificationNotification();

    $messages = app('mailer')->getSymfonyTransport()->messages();
    expect($messages)->toHaveCount(1);
    $email = $messages->first()->getOriginalMessage();
    expect($email->getFrom()[0]->getAddress())->toBe('wanas@example.test');
    expect($email->getTo()[0]->getAddress())->toBe($user->email);
    expect($email->getSubject())->toBe('تأكيد بريدك الإلكتروني في وَنَس');
    expect($email->getHtmlBody())->toContain('وَنَس', 'سكينة يومك', 'dir="rtl"', '/verify-email/'.$user->id.'/')->not->toContain('Laravel Logo');
    expect($email->getTextBody())->toContain('وَنَس', '/verify-email/'.$user->id.'/');
});

it('keeps email and phone mandatory when verification is disabled', function () {
    Notification::fake();
    config(['services.reading.verification_required' => false]);
    $data = ['name' => 'Reader', 'password' => 'Read1234', 'password_confirmation' => 'Read1234'];

    $this->postJson('/api/v1/reading/register', $data)
        ->assertUnprocessable()->assertJsonValidationErrors(['email', 'phone']);
    $response = $this->postJson('/api/v1/reading/register', [
        ...$data, 'email' => 'new@example.test', 'phone' => '+201012345678',
    ])->assertOk();

    $user = User::where('email', 'new@example.test')->firstOrFail();
    expect($user->phone)->toBe('+201012345678');
    expect($user->hasVerifiedEmail())->toBeFalse();
    $this->withToken($response->json('token'))->getJson('/api/v1/reading/state')
        ->assertOk()->assertJsonPath('requires_verification', false);
    Notification::assertNothingSent();
});
