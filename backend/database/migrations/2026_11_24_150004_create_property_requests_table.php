<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('property_requests', function (Blueprint $table) {
            $table->id();
            $table->string('reference_no')->unique()->index(); // e.g. PR-0001
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('request_type')->index(); // Sell, Rent Out
            $table->string('property_type');
            $table->string('address');
            $table->decimal('living_area', 8, 2)->nullable();
            $table->decimal('plot_area', 8, 2)->nullable();
            $table->decimal('rooms', 4, 1)->nullable();
            $table->integer('year_built')->nullable();
            $table->string('condition')->nullable();
            $table->text('additional_info')->nullable();
            $table->string('full_name');
            $table->string('email');
            $table->string('phone');
            $table->string('preferred_contact_method')->default('Email'); // Phone, WhatsApp, Email
            $table->string('status')->default('received')->index(); // received, visit_arranged, document_shared, in_progress, completed, cancelled
            $table->string('latest_update_text')->default('Request received');
            $table->boolean('is_new')->default(true);
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('property_requests');
    }
};
