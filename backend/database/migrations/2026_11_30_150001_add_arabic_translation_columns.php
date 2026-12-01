<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('properties', function (Blueprint $table) {
            if (! Schema::hasColumn('properties', 'title_ar')) {
                $table->string('title_ar')->nullable()->after('title');
                $table->string('property_category_ar')->nullable()->after('property_category');
                $table->string('formatted_price_ar')->nullable()->after('formatted_price');
                $table->string('address_ar')->nullable()->after('address');
                $table->string('city_ar')->nullable()->after('city');
                $table->string('region_ar')->nullable()->after('region');
                $table->string('condition_ar')->nullable()->after('condition');
                $table->string('heating_type_ar')->nullable()->after('heating_type');
                $table->text('description_ar')->nullable()->after('description');
            }
        });

        Schema::table('pages', function (Blueprint $table) {
            if (! Schema::hasColumn('pages', 'title_ar')) {
                $table->string('title_ar')->nullable()->after('title');
                $table->string('meta_title_ar')->nullable()->after('meta_title');
                $table->text('meta_description_ar')->nullable()->after('meta_description');
            }
        });

        Schema::table('page_sections', function (Blueprint $table) {
            if (! Schema::hasColumn('page_sections', 'title_ar')) {
                $table->string('title_ar')->nullable()->after('title');
                $table->json('content_ar')->nullable()->after('content');
            }
        });

        Schema::table('local_contacts', function (Blueprint $table) {
            if (! Schema::hasColumn('local_contacts', 'area_name_ar')) {
                $table->string('area_name_ar')->nullable()->after('area_name');
                $table->string('agent_name_ar')->nullable()->after('agent_name');
                $table->string('agent_role_ar')->nullable()->after('agent_role');
                $table->string('address_ar')->nullable()->after('address');
                $table->string('description_ar')->nullable()->after('description');
            }
        });

        Schema::table('service_form_fields', function (Blueprint $table) {
            if (! Schema::hasColumn('service_form_fields', 'label_ar')) {
                $table->string('section_title_ar')->nullable()->after('section_title');
                $table->string('label_ar')->nullable()->after('label');
                $table->string('placeholder_ar')->nullable()->after('placeholder');
                $table->string('helper_text_ar')->nullable()->after('helper_text');
                $table->json('options_ar')->nullable()->after('options');
            }
        });

        Schema::table('site_settings', function (Blueprint $table) {
            if (! Schema::hasColumn('site_settings', 'value_ar')) {
                $table->text('value_ar')->nullable()->after('value');
            }
        });
    }

    public function down(): void
    {
        Schema::table('properties', function (Blueprint $table) {
            $table->dropColumn([
                'title_ar', 'property_category_ar', 'formatted_price_ar',
                'address_ar', 'city_ar', 'region_ar', 'condition_ar',
                'heating_type_ar', 'description_ar',
            ]);
        });
        Schema::table('pages', function (Blueprint $table) {
            $table->dropColumn(['title_ar', 'meta_title_ar', 'meta_description_ar']);
        });
        Schema::table('page_sections', function (Blueprint $table) {
            $table->dropColumn(['title_ar', 'content_ar']);
        });
        Schema::table('local_contacts', function (Blueprint $table) {
            $table->dropColumn(['area_name_ar', 'agent_name_ar', 'agent_role_ar', 'address_ar', 'description_ar']);
        });
        Schema::table('service_form_fields', function (Blueprint $table) {
            $table->dropColumn(['section_title_ar', 'label_ar', 'placeholder_ar', 'helper_text_ar', 'options_ar']);
        });
        Schema::table('site_settings', function (Blueprint $table) {
            $table->dropColumn(['value_ar']);
        });
    }
};
