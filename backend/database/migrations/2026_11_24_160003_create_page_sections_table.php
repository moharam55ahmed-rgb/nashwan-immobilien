<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('page_sections', function (Blueprint $table) {
            $table->id();
            $table->foreignId('page_id')->constrained('pages')->cascadeOnDelete();
            $table->string('section_type', 50)->index(); // hero, featured_properties, property_types, about_us, services, how_it_works, why_choose_us, consultation_cta, contact_location, text_image, faq_accordion, gallery
            $table->string('title')->nullable();
            $table->json('content')->nullable(); // structured fields per section
            $table->json('settings')->nullable(); // style, container width, theme
            $table->integer('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('page_sections');
    }
};
