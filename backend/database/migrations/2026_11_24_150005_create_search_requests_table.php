<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('search_requests', function (Blueprint $table) {
            $table->id();
            $table->string('reference_no')->unique()->index(); // e.g. SR-0042
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('request_type')->index(); // Rent, Buy
            $table->json('property_types'); // ["Apartments", "Houses"]
            $table->json('preferred_cities'); // ["Hockenheim", "Schwetzingen"]
            $table->integer('search_radius_km')->default(25);
            $table->decimal('max_budget', 12, 2);
            $table->decimal('min_rooms', 4, 1);
            $table->decimal('min_living_area', 8, 2);
            $table->integer('adults_count')->default(1);
            $table->integer('children_count')->default(0);
            $table->string('desired_move_in_date')->nullable();
            $table->boolean('has_pets')->default(false);
            $table->boolean('has_parking')->default(false);
            $table->boolean('has_balcony')->default(false);
            $table->boolean('has_terrace')->default(false);
            $table->boolean('has_elevator')->default(false);
            $table->decimal('household_net_income', 12, 2)->nullable();
            $table->decimal('equity_capital', 12, 2)->nullable();
            $table->string('status')->default('active')->index(); // active, paused, matched, closed
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('search_requests');
    }
};
