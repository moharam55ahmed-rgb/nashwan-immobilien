<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('valuation_requests', function (Blueprint $table) {
            $table->id();
            $table->string('reference_no')->unique()->index(); // e.g. REF-0003
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('property_type');
            $table->string('address');
            $table->string('postal_code')->nullable();
            $table->string('city')->nullable();
            $table->integer('year_built');
            $table->decimal('living_area', 8, 2);
            $table->decimal('plot_area', 8, 2)->nullable();
            $table->decimal('rooms', 4, 1);
            $table->integer('bathrooms');
            $table->integer('floors');
            $table->boolean('has_basement')->default(false);
            $table->boolean('has_garage')->default(false);
            $table->boolean('has_balcony')->default(false);
            $table->string('condition');
            $table->string('roof_status')->nullable();
            $table->string('windows_status')->nullable();
            $table->string('heating_status')->nullable();
            $table->string('energy_certificate_info')->nullable();
            $table->string('usage'); // Owner-occupied (Eigennutzung), Rented (Vermietung)
            $table->string('rental_income')->nullable();
            $table->string('vacancy')->nullable();
            $table->string('rental_contracts')->nullable();
            $table->boolean('considering_selling')->default(true);
            $table->string('selling_timeframe')->nullable(); // In 6 months, etc.
            $table->decimal('monthly_hausgeld', 10, 2)->nullable();
            $table->decimal('maintenance_reserve', 10, 2)->nullable();
            $table->integer('building_units')->nullable();
            $table->string('valuation_reason'); // Market value inquiry (Marktwert), etc.
            $table->string('full_name');
            $table->string('email');
            $table->string('phone')->nullable();
            $table->string('preferred_contact_method')->default('Email'); // Phone, WhatsApp, Email
            $table->string('status')->default('received')->index(); // received, in_review, result_available, closed
            $table->decimal('estimated_min_value', 12, 2)->nullable();
            $table->decimal('estimated_max_value', 12, 2)->nullable();
            $table->date('valuation_date')->nullable();
            $table->text('summary_notes')->nullable();
            $table->text('admin_notes')->nullable();
            $table->string('pdf_report_path')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('valuation_requests');
    }
};
