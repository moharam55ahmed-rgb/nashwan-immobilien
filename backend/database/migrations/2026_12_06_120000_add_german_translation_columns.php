<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Properties
        if (! Schema::hasColumn('properties', 'title_de')) {
            Schema::table('properties', function (Blueprint $table) {
                $table->string('title_de')->nullable()->after('title');
                $table->string('property_category_de')->nullable()->after('property_category');
                $table->string('formatted_price_de')->nullable()->after('formatted_price');
                $table->string('address_de')->nullable()->after('address');
                $table->string('city_de')->nullable()->after('city');
                $table->string('region_de')->nullable()->after('region');
                $table->string('condition_de')->nullable()->after('condition');
                $table->string('heating_type_de')->nullable()->after('heating_type');
                $table->text('description_de')->nullable()->after('description');
            });
        }

        // 2. Pages
        if (! Schema::hasColumn('pages', 'title_de')) {
            Schema::table('pages', function (Blueprint $table) {
                $table->string('title_de')->nullable()->after('title');
                $table->string('meta_title_de')->nullable()->after('meta_title');
                $table->text('meta_description_de')->nullable()->after('meta_description');
            });
        }

        // 3. Page Sections
        if (! Schema::hasColumn('page_sections', 'title_de')) {
            Schema::table('page_sections', function (Blueprint $table) {
                $table->string('title_de')->nullable()->after('title');
                $table->json('content_de')->nullable()->after('content');
            });
        }

        // 4. Local Contacts
        if (! Schema::hasColumn('local_contacts', 'area_name_de')) {
            Schema::table('local_contacts', function (Blueprint $table) {
                $table->string('area_name_de')->nullable()->after('area_name');
                $table->string('agent_name_de')->nullable()->after('agent_name');
                $table->string('agent_role_de')->nullable()->after('agent_role');
                $table->string('address_de')->nullable()->after('address');
                $table->string('description_de')->nullable()->after('description');
            });
        }

        // 5. Service Form Fields
        if (! Schema::hasColumn('service_form_fields', 'label_de')) {
            Schema::table('service_form_fields', function (Blueprint $table) {
                $table->string('section_title_de')->nullable()->after('section_title');
                $table->string('label_de')->nullable()->after('label');
                $table->string('placeholder_de')->nullable()->after('placeholder');
                $table->string('helper_text_de')->nullable()->after('helper_text');
                $table->json('options_de')->nullable()->after('options');
            });
        }

        // 6. Site Settings
        if (! Schema::hasColumn('site_settings', 'value_de')) {
            Schema::table('site_settings', function (Blueprint $table) {
                $table->text('value_de')->nullable()->after('value');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('properties', 'title_de')) {
            Schema::table('properties', function (Blueprint $table) {
                $table->dropColumn([
                    'title_de', 'property_category_de', 'formatted_price_de',
                    'address_de', 'city_de', 'region_de', 'condition_de',
                    'heating_type_de', 'description_de',
                ]);
            });
        }

        if (Schema::hasColumn('pages', 'title_de')) {
            Schema::table('pages', function (Blueprint $table) {
                $table->dropColumn(['title_de', 'meta_title_de', 'meta_description_de']);
            });
        }

        if (Schema::hasColumn('page_sections', 'title_de')) {
            Schema::table('page_sections', function (Blueprint $table) {
                $table->dropColumn(['title_de', 'content_de']);
            });
        }

        if (Schema::hasColumn('local_contacts', 'area_name_de')) {
            Schema::table('local_contacts', function (Blueprint $table) {
                $table->dropColumn(['area_name_de', 'agent_name_de', 'agent_role_de', 'address_de', 'description_de']);
            });
        }

        if (Schema::hasColumn('service_form_fields', 'label_de')) {
            Schema::table('service_form_fields', function (Blueprint $table) {
                $table->dropColumn(['section_title_de', 'label_de', 'placeholder_de', 'helper_text_de', 'options_de']);
            });
        }

        if (Schema::hasColumn('site_settings', 'value_de')) {
            Schema::table('site_settings', function (Blueprint $table) {
                $table->dropColumn(['value_de']);
            });
        }
    }
};
