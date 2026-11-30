<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        foreach (['valuation_requests', 'property_requests', 'search_requests'] as $tableName) {
            if (! Schema::hasColumn($tableName, 'custom_answers')) {
                Schema::table($tableName, function (Blueprint $table) {
                    $table->json('custom_answers')->nullable();
                });
            }
        }
    }

    public function down(): void
    {
        foreach (['valuation_requests', 'property_requests', 'search_requests'] as $tableName) {
            if (Schema::hasColumn($tableName, 'custom_answers')) {
                Schema::table($tableName, function (Blueprint $table) {
                    $table->dropColumn('custom_answers');
                });
            }
        }
    }
};
