<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('property_exposes', function (Blueprint $table) {
            $table->id();
            $table->string('reference_no')->index(); // e.g. REF-0102
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('property_id')->constrained('properties')->cascadeOnDelete();
            $table->string('status')->default('locked')->index(); // locked, signature_pending, available
            $table->timestamp('requested_at')->useCurrent();
            $table->timestamp('agreement_signed_at')->nullable();
            $table->timestamp('unlocked_at')->nullable();
            $table->string('document_path')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('property_exposes');
    }
};
