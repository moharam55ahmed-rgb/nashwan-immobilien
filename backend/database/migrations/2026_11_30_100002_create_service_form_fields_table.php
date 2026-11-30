<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('service_form_fields', function (Blueprint $table) {
            $table->id();
            $table->string('service_key')->index(); // valuation | sell_or_rent | search_request
            $table->integer('step_number')->default(2);
            $table->string('section_title')->nullable();
            $table->string('field_key');
            $table->string('label');
            $table->string('placeholder')->nullable();
            $table->string('helper_text')->nullable();
            $table->string('field_type')->default('text'); // text | number | textarea | select | yes_no | date
            $table->json('options')->nullable();
            $table->boolean('is_required')->default(false);
            $table->boolean('is_visible')->default(true);
            $table->boolean('is_custom')->default(true);
            $table->integer('sort_order')->default(100);
            $table->timestamps();

            $table->unique(['service_key', 'field_key']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('service_form_fields');
    }
};
