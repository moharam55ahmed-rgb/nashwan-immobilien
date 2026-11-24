<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('properties', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('title');
            $table->string('type')->index(); // Buy, Rent
            $table->string('property_category')->default('House')->index(); // House, Apartment, Commercial, Land, Other
            $table->decimal('price', 12, 2);
            $table->string('formatted_price')->nullable();
            $table->string('address');
            $table->string('city')->index();
            $table->string('postal_code')->nullable();
            $table->string('region')->default('Rhein-Neckar-Kreis')->index();
            $table->decimal('living_area', 8, 2);
            $table->decimal('plot_area', 8, 2)->nullable();
            $table->decimal('rooms', 4, 1);
            $table->integer('bedrooms')->nullable();
            $table->integer('bathrooms')->nullable();
            $table->integer('floors')->nullable();
            $table->integer('year_built')->nullable();
            $table->string('condition')->nullable();
            $table->string('energy_certificate_type')->nullable();
            $table->string('energy_value')->nullable();
            $table->string('energy_class')->nullable();
            $table->string('heating_type')->nullable();
            $table->boolean('has_basement')->default(false);
            $table->boolean('has_garage')->default(false);
            $table->boolean('has_balcony')->default(false);
            $table->boolean('has_terrace')->default(false);
            $table->boolean('has_elevator')->default(false);
            $table->longText('description')->nullable();
            $table->string('status')->default('active')->index(); // active, reserved, sold, rented, draft
            $table->boolean('is_featured')->default(false)->index();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('properties');
    }
};
