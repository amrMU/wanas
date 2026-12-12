<?php

declare(strict_types=1);

namespace App;

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ReadingSync
{
    /** @return array<string, mixed> */
    public function snapshot(User $user): array
    {
        $khatmas = DB::table('reading_khatmas')->where('user_id', $user->id)->orderByDesc('created_at')->orderBy('id')->get()->map(function ($khatma): array {
            $pages = DB::table('reading_completions')->where('khatma_id', $khatma->id)->orderBy('page')->get(['page', 'completed_on'])->map(fn ($page): array => ['page' => (int) $page->page, 'completed_on' => $page->completed_on])->all();

            return [...(array) $khatma, 'pages' => $pages];
        })->all();

        return ['requires_verification' => config('services.reading.verification_required') && ! $user->hasVerifiedEmail(), 'user' => $user->only(['id', 'name', 'email', 'phone', 'email_verified_at']), 'positions' => DB::table('reading_positions')->where('user_id', $user->id)->get(['stream', 'page', 'verse_id', 'revision'])->all(), 'khatmas' => $khatmas, 'reminder' => DB::table('reading_reminders')->where('user_id', $user->id)->first(['enabled', 'time', 'timezone', 'revision'])];
    }

    /** @param array<string, mixed> $operation
     * @return array<string, mixed>
     */
    public function apply(User $user, array $operation): array
    {
        return DB::transaction(function () use ($user, $operation): array {
            User::whereKey($user->id)->lockForUpdate()->firstOrFail();
            $hash = hash('sha256', json_encode([$operation['type'], $operation['data']], JSON_THROW_ON_ERROR));
            $previous = DB::table('reading_operations')->where('user_id', $user->id)->where('operation_id', $operation['operation_id'])->first();
            if ($previous) {
                abort_unless(hash_equals($previous->payload_hash, $hash), 409, 'معرّف العملية مستخدم لبيانات مختلفة.');

                return $this->snapshot($user);
            }
            $data = $operation['data'];
            $now = now();
            switch ($operation['type']) {
                case 'position':
                    $query = DB::table('reading_positions')->where('user_id', $user->id)->where('stream', $data['stream']);
                    $current = $query->first();
                    $this->checkRevision((int) ($current->revision ?? 0), $data['expected_revision']);
                    $values = ['page' => $data['page'], 'verse_id' => $data['verse_id'], 'revision' => (int) ($current->revision ?? 0) + 1, 'updated_at' => $now];
                    if ($current) {
                        $query->update($values);
                    } else {
                        DB::table('reading_positions')->insert([...$values, 'user_id' => $user->id, 'stream' => $data['stream'], 'created_at' => $now]);
                    }
                    break;
                case 'khatma':
                    abort_if(DB::table('reading_khatmas')->where('id', $data['id'])->exists(), 409, 'معرّف الختمة مستخدم بالفعل.');
                    DB::table('reading_khatmas')->insert([...$data, 'user_id' => $user->id, 'created_at' => $now, 'updated_at' => $now]);
                    break;
                case 'complete':
                    $khatma = DB::table('reading_khatmas')->where('id', $data['khatma_id'])->where('user_id', $user->id)->first();
                    abort_unless($khatma !== null, 404, 'الختمة غير موجودة في هذا الحساب.');
                    if ($data['page'] < $khatma->start_page || $data['page'] > $khatma->end_page) {
                        throw ValidationException::withMessages(['data.page' => 'الصفحة خارج نطاق الختمة.']);
                    }
                    DB::table('reading_completions')->insertOrIgnore([...$data, 'created_at' => $now, 'updated_at' => $now]);
                    break;
                case 'reminder':
                    $query = DB::table('reading_reminders')->where('user_id', $user->id);
                    $current = $query->first();
                    $this->checkRevision((int) ($current->revision ?? 0), $data['expected_revision']);
                    unset($data['expected_revision']);
                    $values = [...$data, 'revision' => (int) ($current->revision ?? 0) + 1, 'updated_at' => $now];
                    if ($current) {
                        $query->update($values);
                    } else {
                        DB::table('reading_reminders')->insert([...$values, 'user_id' => $user->id, 'created_at' => $now]);
                    }
                    break;
            }
            DB::table('reading_operations')->insert(['user_id' => $user->id, 'operation_id' => $operation['operation_id'], 'payload_hash' => $hash, 'created_at' => $now]);

            return $this->snapshot($user);
        }, 3);
    }

    private function checkRevision(int $actual, int $expected): void
    {
        abort_unless($actual === $expected, 409, 'تغيّر هذا الموضع أو الإعداد من جهاز آخر. اختر النسخة التي تريد الاحتفاظ بها.');
    }
}
