<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('local_contacts', function (Blueprint $table) {
            $table->id();
            $table->string('area_name');
            $table->string('agent_name');
            $table->string('agent_role')->default('Real Estate Advisor, Nashwan & Partner Immobilien');
            $table->string('agent_photo')->nullable();
            $table->string('phone');
            $table->string('email');
            $table->string('address')->nullable();
            $table->string('description')->nullable();
            $table->integer('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('local_contacts');
    }
};
