<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reading_positions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('stream', 12);
            $table->unsignedSmallInteger('page');
            $table->unsignedSmallInteger('verse_id')->nullable();
            $table->unsignedInteger('revision')->default(1);
            $table->timestamps();
            $table->unique(['user_id', 'stream']);
        });
        Schema::create('reading_khatmas', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('title', 120);
            $table->unsignedSmallInteger('start_page');
            $table->unsignedSmallInteger('end_page');
            $table->unsignedSmallInteger('daily_goal');
            $table->string('timezone', 64);
            $table->timestamps();
        });
        Schema::create('reading_completions', function (Blueprint $table): void {
            $table->id();
            $table->foreignUuid('khatma_id')->constrained('reading_khatmas')->cascadeOnDelete();
            $table->unsignedSmallInteger('page');
            $table->date('completed_on');
            $table->timestamps();
            $table->unique(['khatma_id', 'page']);
        });
        Schema::create('reading_reminders', function (Blueprint $table): void {
            $table->foreignId('user_id')->primary()->constrained()->cascadeOnDelete();
            $table->boolean('enabled');
            $table->string('time', 5);
            $table->string('timezone', 64);
            $table->unsignedInteger('revision')->default(1);
            $table->timestamps();
        });
        Schema::create('reading_operations', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->uuid('operation_id');
            $table->string('payload_hash', 64);
            $table->timestamp('created_at');
            $table->unique(['user_id', 'operation_id']);
        });
    }

    public function down(): void
    {
        foreach (['reading_operations', 'reading_reminders', 'reading_completions', 'reading_khatmas', 'reading_positions'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
