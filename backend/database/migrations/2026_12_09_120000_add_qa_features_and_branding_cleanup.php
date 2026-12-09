<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Saved Properties (Wishlist / Merkliste linked to user account)
        if (! Schema::hasTable('saved_properties')) {
            Schema::create('saved_properties', function (Blueprint $table) {
                $table->id();
                $table->foreignId('user_id')->constrained()->cascadeOnDelete();
                $table->foreignId('property_id')->constrained()->cascadeOnDelete();
                $table->timestamps();
                $table->unique(['user_id', 'property_id']);
            });
        }

        // 2. Direct CRM -> Client Messages (synced to Client Portal)
        if (! Schema::hasTable('client_messages')) {
            Schema::create('client_messages', function (Blueprint $table) {
                $table->id();
                $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
                $table->string('recipient_email')->index();
                $table->string('recipient_name')->nullable();
                $table->string('subject');
                $table->text('body');
                $table->string('related_type')->nullable()->index();
                $table->unsignedBigInteger('related_id')->nullable();
                $table->string('attachment_path')->nullable();
                $table->foreignId('sender_id')->nullable()->constrained('users')->nullOnDelete();
                $table->boolean('is_read')->default(false);
                $table->timestamp('sent_at')->nullable();
                $table->timestamps();
            });
        }

        // 3. PDF Documents Sent to Clients for Digital Signature & Return
        if (! Schema::hasTable('signature_documents')) {
            Schema::create('signature_documents', function (Blueprint $table) {
                $table->id();
                $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
                $table->string('recipient_email')->index();
                $table->string('recipient_name')->nullable();
                $table->string('title');
                $table->text('notes')->nullable();
                $table->string('original_pdf_path');
                $table->string('signed_pdf_path')->nullable();
                $table->string('signature_name')->nullable();
                $table->longText('signature_data')->nullable();
                $table->string('status')->default('pending_signature')->index();
                $table->foreignId('sent_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamp('sent_at')->nullable();
                $table->timestamp('signed_at')->nullable();
                $table->timestamps();
            });
        }

        // 4. Granular Admin Permissions on users
        if (! Schema::hasColumn('users', 'permissions')) {
            Schema::table('users', function (Blueprint $table) {
                $table->json('permissions')->nullable()->after('role');
            });
        }

        // 5. Custom Extra Fields on properties
        if (! Schema::hasColumn('properties', 'custom_fields')) {
            Schema::table('properties', function (Blueprint $table) {
                $table->json('custom_fields')->nullable()->after('description_ar');
            });
        }

        // 6. Multi-File Exposé & Digital Commission Signature Columns on property_exposes
        if (! Schema::hasColumn('property_exposes', 'files')) {
            Schema::table('property_exposes', function (Blueprint $table) {
                $table->json('files')->nullable()->after('document_path');
                $table->timestamp('terms_accepted_at')->nullable()->after('agreement_signed_at');
                $table->timestamp('commission_confirmed_at')->nullable()->after('terms_accepted_at');
                $table->string('signature_name')->nullable()->after('commission_confirmed_at');
                $table->longText('signature_data')->nullable()->after('signature_name');
            });
        }

        // 7. Calendar Category & Duration on appointments
        if (! Schema::hasColumn('appointments', 'category')) {
            Schema::table('appointments', function (Blueprint $table) {
                $table->string('category')->default('viewing')->after('appointment_type');
                $table->unsignedInteger('duration_minutes')->default(60)->after('preferred_time');
            });
        }

        // 8. Clean up legacy "Nashwan & Partner Immobilien" branding in existing DB rows
        $replacements = [
            'Nashwan & Partner Immobilien' => 'Nashwan Immobilien',
            'Nashwan & Partner' => 'Nashwan Immobilien',
            'نشوان وشركاه للعقارات' => 'نشوان للعقارات',
            'نشوان وشركاه' => 'نشوان للعقارات',
        ];

        $replaceText = function (?string $value) use ($replacements): ?string {
            if ($value === null || $value === '') {
                return $value;
            }
            return str_replace(array_keys($replacements), array_values($replacements), $value);
        };

        if (Schema::hasTable('pages')) {
            foreach (DB::table('pages')->get() as $row) {
                $updates = [];
                foreach (['title', 'title_de', 'title_ar', 'meta_title', 'meta_title_de', 'meta_title_ar', 'meta_description', 'meta_description_de', 'meta_description_ar'] as $col) {
                    if (property_exists($row, $col) && is_string($row->$col)) {
                        $newVal = $replaceText($row->$col);
                        if ($newVal !== $row->$col) {
                            $updates[$col] = $newVal;
                        }
                    }
                }
                if (! empty($updates)) {
                    DB::table('pages')->where('id', $row->id)->update($updates);
                }
            }
        }

        if (Schema::hasTable('page_sections')) {
            foreach (DB::table('page_sections')->get() as $row) {
                $updates = [];
                foreach (['title', 'title_de', 'title_ar', 'content', 'content_de', 'content_ar'] as $col) {
                    if (property_exists($row, $col) && is_string($row->$col)) {
                        $newVal = $replaceText($row->$col);
                        if ($newVal !== $row->$col) {
                            $updates[$col] = $newVal;
                        }
                    }
                }
                if (! empty($updates)) {
                    DB::table('page_sections')->where('id', $row->id)->update($updates);
                }
            }
        }

        if (Schema::hasTable('local_contacts')) {
            foreach (DB::table('local_contacts')->get() as $row) {
                $updates = [];
                foreach (['agent_role', 'agent_role_de', 'agent_role_ar', 'description', 'description_de', 'description_ar'] as $col) {
                    if (property_exists($row, $col) && is_string($row->$col)) {
                        $newVal = $replaceText($row->$col);
                        if ($newVal !== $row->$col) {
                            $updates[$col] = $newVal;
                        }
                    }
                }
                if (! empty($updates)) {
                    DB::table('local_contacts')->where('id', $row->id)->update($updates);
                }
            }
        }

        if (Schema::hasTable('site_settings')) {
            foreach (DB::table('site_settings')->get() as $row) {
                $updates = [];
                foreach (['value', 'value_de', 'value_ar'] as $col) {
                    if (property_exists($row, $col) && is_string($row->$col)) {
                        $newVal = $replaceText($row->$col);
                        if ($newVal !== $row->$col) {
                            $updates[$col] = $newVal;
                        }
                    }
                }
                if (! empty($updates)) {
                    DB::table('site_settings')->where('id', $row->id)->update($updates);
                }
            }

            // Ensure editable Opening Hours exist in site_settings
            $defaultHours = [
                [
                    'group' => 'opening_hours',
                    'key' => 'hours_weekdays',
                    'label' => 'Opening Hours (Mon–Fri)',
                    'type' => 'text',
                    'value' => 'Mon – Fri: 09:00 – 18:00',
                    'value_de' => 'Mo – Fr: 09:00 – 18:00 Uhr',
                    'value_ar' => 'الإثنين – الجمعة: 09:00 – 18:00',
                ],
                [
                    'group' => 'opening_hours',
                    'key' => 'hours_saturday',
                    'label' => 'Opening Hours (Saturday)',
                    'type' => 'text',
                    'value' => 'Saturday: 10:00 – 14:00 (by appointment)',
                    'value_de' => 'Samstag: 10:00 – 14:00 Uhr (nach Vereinbarung)',
                    'value_ar' => 'السبت: 10:00 – 14:00 (بموعد مسبق)',
                ],
                [
                    'group' => 'opening_hours',
                    'key' => 'hours_sunday',
                    'label' => 'Opening Hours (Sunday)',
                    'type' => 'text',
                    'value' => 'Sunday: Closed',
                    'value_de' => 'Sonntag: Geschlossen',
                    'value_ar' => 'الأحد: مغلق',
                ],
            ];

            foreach ($defaultHours as $item) {
                if (! DB::table('site_settings')->where('key', $item['key'])->exists()) {
                    DB::table('site_settings')->insert(array_merge($item, [
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]));
                }
            }
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('saved_properties');
        Schema::dropIfExists('client_messages');
        Schema::dropIfExists('signature_documents');
    }
};
