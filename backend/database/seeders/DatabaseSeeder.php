<?php

namespace Database\Seeders;

use App\Models\Appointment;
use App\Models\ContactInquiry;
use App\Models\Document;
use App\Models\Page;
use App\Models\PageSection;
use App\Models\Property;
use App\Models\PropertyExpose;
use App\Models\PropertyImage;
use App\Models\PropertyRequest;
use App\Models\SearchRequest;
use App\Models\SiteSetting;
use App\Models\User;
use App\Models\ValuationRequest;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Admin User
        $admin = User::updateOrCreate(
            ['email' => 'admin@nashwan-immobilien.de'],
            [
                'name' => 'Admin Staff',
                'password' => Hash::make('password123'),
                'role' => 'admin',
                'phone' => '+49 176 63262176',
                'avatar_initials' => 'AS',
                'email_verified_at' => now(),
            ]
        );

        // 2. Client User — Marwa Elsodany (Client Portal Demo User)
        $client = User::updateOrCreate(
            ['email' => 'name@example.com'],
            [
                'name' => 'Marwa Elsodany',
                'password' => Hash::make('password123'),
                'role' => 'client',
                'phone' => '+49 176 63262176',
                'avatar_initials' => 'ME',
                'email_verified_at' => now(),
                'notification_preferences' => [
                    'email_updates' => true,
                    'sms_updates' => false,
                    'new_matches' => true,
                ],
            ]
        );

        // 3. Properties from src/data/properties.ts and Portal Screens
        $propertiesData = [
            [
                'slug' => 'detached-house-sample',
                'title' => 'Detached House (Sample)',
                'type' => 'Buy',
                'property_category' => 'House',
                'price' => 890000,
                'formatted_price' => '€ 890,000',
                'address' => 'Sample Street 1',
                'city' => 'Hockenheim',
                'postal_code' => '68766',
                'region' => 'Rhein-Neckar-Kreis',
                'living_area' => 240,
                'plot_area' => 650,
                'rooms' => 5,
                'bedrooms' => 4,
                'bathrooms' => 2,
                'floors' => 2,
                'year_built' => 2018,
                'condition' => 'Like new (Sehr gepflegt)',
                'energy_certificate_type' => 'Bedarfsausweis',
                'energy_value' => '68 kWh/(m²*a)',
                'energy_class' => 'B',
                'heating_type' => 'Heat pump',
                'has_basement' => true,
                'has_garage' => true,
                'has_balcony' => true,
                'has_terrace' => true,
                'status' => 'active',
                'is_featured' => true,
                'image_url' => '/images/hero-main.png',
            ],
            [
                'slug' => 'city-apartment-sample',
                'title' => 'City Apartment (Sample)',
                'type' => 'Buy',
                'property_category' => 'Apartment',
                'price' => 445000,
                'formatted_price' => '€ 445,000',
                'address' => 'Center Street 10',
                'city' => 'Schwetzingen',
                'postal_code' => '68723',
                'region' => 'Rhein-Neckar-Kreis',
                'living_area' => 115,
                'rooms' => 3,
                'bedrooms' => 2,
                'bathrooms' => 1,
                'year_built' => 2021,
                'condition' => 'New (Neuwertig)',
                'has_balcony' => true,
                'has_elevator' => true,
                'status' => 'active',
                'is_featured' => true,
                'image_url' => '/images/hero-main.png',
            ],
            [
                'slug' => 'townhouse-sample',
                'title' => 'Townhouse (Sample)',
                'type' => 'Buy',
                'property_category' => 'House',
                'price' => 680000,
                'formatted_price' => '€ 680,000',
                'address' => 'Parkweg 4',
                'city' => 'Walldorf',
                'postal_code' => '69190',
                'region' => 'Rhein-Neckar-Kreis',
                'living_area' => 180,
                'plot_area' => 320,
                'rooms' => 4,
                'bedrooms' => 3,
                'bathrooms' => 2,
                'year_built' => 2016,
                'condition' => 'Well maintained (Gepflegt)',
                'has_garage' => true,
                'has_terrace' => true,
                'status' => 'active',
                'is_featured' => true,
                'image_url' => '/images/hero-main.png',
            ],
            [
                'slug' => 'modern-villa-sample',
                'title' => 'Modern Villa (Sample)',
                'type' => 'Buy',
                'property_category' => 'House',
                'price' => 1250000,
                'formatted_price' => '€ 1,250,000',
                'address' => 'Sonnenhang 12',
                'city' => 'Heidelberg',
                'postal_code' => '69117',
                'region' => 'Rhein-Neckar-Kreis',
                'living_area' => 310,
                'plot_area' => 850,
                'rooms' => 6,
                'bedrooms' => 5,
                'bathrooms' => 3,
                'year_built' => 2022,
                'condition' => 'First occupancy (Erstbezug)',
                'has_basement' => true,
                'has_garage' => true,
                'has_balcony' => true,
                'has_terrace' => true,
                'status' => 'active',
                'is_featured' => true,
                'image_url' => '/images/hero-main.png',
            ],
            [
                'slug' => 'penthouse-suite-sample',
                'title' => 'Penthouse Suite (Sample)',
                'type' => 'Buy',
                'property_category' => 'Apartment',
                'price' => 920000,
                'formatted_price' => '€ 920,000',
                'address' => 'Wasserturm 5',
                'city' => 'Mannheim',
                'postal_code' => '68161',
                'region' => 'Rhein-Neckar-Kreis',
                'living_area' => 165,
                'rooms' => 4,
                'bedrooms' => 3,
                'bathrooms' => 2,
                'year_built' => 2023,
                'condition' => 'New (Neuwertig)',
                'has_terrace' => true,
                'has_elevator' => true,
                'status' => 'active',
                'is_featured' => true,
                'image_url' => '/images/hero-main.png',
            ],
            [
                'slug' => 'family-home-sample',
                'title' => 'Family Home (Sample)',
                'type' => 'Buy',
                'property_category' => 'House',
                'price' => 595000,
                'formatted_price' => '€ 595,000',
                'address' => 'Gartenstraße 14',
                'city' => 'Hockenheim',
                'postal_code' => '68766',
                'region' => 'Rhein-Neckar-Kreis',
                'living_area' => 150,
                'plot_area' => 400,
                'rooms' => 4.5,
                'bedrooms' => 3,
                'bathrooms' => 2,
                'year_built' => 2012,
                'condition' => 'Well maintained (Gepflegt)',
                'has_basement' => true,
                'has_garage' => true,
                'has_terrace' => true,
                'status' => 'active',
                'is_featured' => true,
                'image_url' => '/images/hero-main.png',
            ],
            // Exposé Specific Properties (Titles A through F from Client Portal)
            [
                'slug' => 'property-title-a',
                'title' => 'Property Title A',
                'type' => 'Buy',
                'property_category' => 'House',
                'price' => 750000,
                'formatted_price' => '€ 750,000',
                'address' => 'Location placeholder',
                'city' => 'Hockenheim',
                'postal_code' => '68766',
                'region' => 'Rhein-Neckar-Kreis',
                'living_area' => 160,
                'rooms' => 5,
                'status' => 'active',
                'is_featured' => false,
                'image_url' => '/images/hero-main.png',
            ],
            [
                'slug' => 'property-title-b',
                'title' => 'Property Title B',
                'type' => 'Buy',
                'property_category' => 'Apartment',
                'price' => 380000,
                'formatted_price' => '€ 380,000',
                'address' => 'Location placeholder',
                'city' => 'Schwetzingen',
                'postal_code' => '68723',
                'region' => 'Rhein-Neckar-Kreis',
                'living_area' => 95,
                'rooms' => 3,
                'status' => 'active',
                'is_featured' => false,
                'image_url' => '/images/hero-main.png',
            ],
            [
                'slug' => 'property-title-c',
                'title' => 'Property Title C',
                'type' => 'Buy',
                'property_category' => 'Apartment',
                'price' => 420000,
                'formatted_price' => '€ 420,000',
                'address' => 'Location placeholder',
                'city' => 'Walldorf',
                'postal_code' => '69190',
                'region' => 'Rhein-Neckar-Kreis',
                'living_area' => 105,
                'rooms' => 3.5,
                'status' => 'active',
                'is_featured' => false,
                'image_url' => '/images/hero-main.png',
            ],
            [
                'slug' => 'property-title-d',
                'title' => 'Property Title D',
                'type' => 'Buy',
                'property_category' => 'Apartment',
                'price' => 310000,
                'formatted_price' => '€ 310,000',
                'address' => 'Location placeholder',
                'city' => 'Heidelberg',
                'postal_code' => '69115',
                'region' => 'Rhein-Neckar-Kreis',
                'living_area' => 78,
                'rooms' => 2,
                'status' => 'active',
                'is_featured' => false,
                'image_url' => '/images/hero-main.png',
            ],
            [
                'slug' => 'property-title-e',
                'title' => 'Property Title E',
                'type' => 'Buy',
                'property_category' => 'House',
                'price' => 820000,
                'formatted_price' => '€ 820,000',
                'address' => 'Location placeholder',
                'city' => 'Hockenheim',
                'postal_code' => '68766',
                'region' => 'Rhein-Neckar-Kreis',
                'living_area' => 210,
                'rooms' => 6,
                'status' => 'active',
                'is_featured' => false,
                'image_url' => '/images/hero-main.png',
            ],
            [
                'slug' => 'property-title-f',
                'title' => 'Property Title F',
                'type' => 'Buy',
                'property_category' => 'House',
                'price' => 690000,
                'formatted_price' => '€ 690,000',
                'address' => 'Location placeholder',
                'city' => 'Schwetzingen',
                'postal_code' => '68723',
                'region' => 'Rhein-Neckar-Kreis',
                'living_area' => 175,
                'rooms' => 4,
                'status' => 'active',
                'is_featured' => false,
                'image_url' => '/images/hero-main.png',
            ],
        ];

        $createdProperties = [];
        foreach ($propertiesData as $pData) {
            $imgUrl = $pData['image_url'];
            unset($pData['image_url']);
            $prop = Property::updateOrCreate(['slug' => $pData['slug']], $pData);
            PropertyImage::updateOrCreate(
                ['property_id' => $prop->id, 'is_primary' => true],
                ['url' => $imgUrl, 'title' => $prop->title, 'sort_order' => 1]
            );
            $createdProperties[$prop->slug] = $prop;
        }

        // 4. Valuation Request (REF-0003 from Figma Images 2 & 4)
        ValuationRequest::updateOrCreate(
            ['reference_no' => 'REF-0003'],
            [
                'user_id' => $client->id,
                'property_type' => 'Single-family house (Einfamilienhaus)',
                'address' => 'Lindenstraße 8, 68766 Hockenheim',
                'city' => 'Hockenheim',
                'postal_code' => '68766',
                'year_built' => 1998,
                'living_area' => 145,
                'plot_area' => 480,
                'rooms' => 5,
                'bathrooms' => 2,
                'floors' => 2,
                'has_basement' => true,
                'has_garage' => true,
                'has_balcony' => false,
                'condition' => 'Well maintained',
                'usage' => 'Rented (Vermietung)',
                'rental_income' => '€ 1,450 / month',
                'vacancy' => 'None',
                'rental_contracts' => 'Standard indefinite contract',
                'considering_selling' => true,
                'selling_timeframe' => 'In 6 months',
                'valuation_reason' => 'Market value inquiry (Marktwert)',
                'full_name' => 'Marwa Elsodany',
                'email' => 'name@example.com',
                'phone' => '+49 176 63262176',
                'preferred_contact_method' => 'Email',
                'status' => 'result_available',
                'estimated_min_value' => 520000,
                'estimated_max_value' => 560000,
                'valuation_date' => '2026-10-28',
                'summary_notes' => 'Based on the location, size and condition of your property and recent comparable sales in Hockenheim, we estimate its market value within the range shown above.',
                'admin_notes' => 'The renovated kitchen and bathroom have a positive effect on the value. We would be happy to discuss the result with you in person.',
            ]
        );

        // 5. Property Requests (Sell or Rent Out) from Client Portal
        PropertyRequest::updateOrCreate(
            ['reference_no' => 'PR-0001'],
            [
                'user_id' => $client->id,
                'request_type' => 'Sell',
                'property_type' => 'Land / plot',
                'address' => 'Wiesenweg 12, 68799 Reilingen',
                'full_name' => 'Marwa Elsodany',
                'email' => 'name@example.com',
                'phone' => '+49 176 63262176',
                'preferred_contact_method' => 'Email',
                'status' => 'received',
                'latest_update_text' => 'Request received',
                'is_new' => false,
            ]
        );

        PropertyRequest::updateOrCreate(
            ['reference_no' => 'PR-0002'],
            [
                'user_id' => $client->id,
                'request_type' => 'Sell',
                'property_type' => 'Single-family house',
                'address' => 'Lindenstraße 8, 68766 Hockenheim',
                'living_area' => 145,
                'plot_area' => 480,
                'rooms' => 5,
                'year_built' => 1998,
                'condition' => 'Well maintained',
                'full_name' => 'Marwa Elsodany',
                'email' => 'name@example.com',
                'phone' => '+49 176 63262176',
                'preferred_contact_method' => 'Phone',
                'status' => 'visit_arranged',
                'latest_update_text' => 'Property visit arranged',
                'is_new' => true,
            ]
        );

        PropertyRequest::updateOrCreate(
            ['reference_no' => 'PR-0003'],
            [
                'user_id' => $client->id,
                'request_type' => 'Rent Out',
                'property_type' => 'Condominium',
                'address' => 'Karlsruher Straße 21, 68766 Hockenheim',
                'living_area' => 85,
                'rooms' => 3,
                'full_name' => 'Marwa Elsodany',
                'email' => 'name@example.com',
                'phone' => '+49 176 63262176',
                'preferred_contact_method' => 'Email',
                'status' => 'document_shared',
                'latest_update_text' => 'Document shared',
                'is_new' => false,
            ]
        );

        // 6. Search Request (SR-0042 from Client Portal)
        SearchRequest::updateOrCreate(
            ['reference_no' => 'SR-0042'],
            [
                'user_id' => $client->id,
                'request_type' => 'Buy',
                'property_types' => ['Houses', 'Apartments'],
                'preferred_cities' => ['Hockenheim', 'Schwetzingen'],
                'search_radius_km' => 25,
                'max_budget' => 850000,
                'min_rooms' => 4,
                'min_living_area' => 140,
                'adults_count' => 2,
                'children_count' => 1,
                'desired_move_in_date' => '01.02.2027',
                'has_pets' => false,
                'has_parking' => true,
                'has_balcony' => true,
                'has_terrace' => true,
                'status' => 'active',
            ]
        );

        // 7. Property Exposés (The 6 items from Client Portal)
        $exposeRefs = [
            ['ref' => 'REF-0101', 'slug' => 'property-title-a', 'status' => 'locked'],
            ['ref' => 'REF-0102', 'slug' => 'property-title-b', 'status' => 'available'],
            ['ref' => 'REF-0103', 'slug' => 'property-title-c', 'status' => 'signature_pending'],
            ['ref' => 'REF-0104', 'slug' => 'property-title-d', 'status' => 'locked'],
            ['ref' => 'REF-0105', 'slug' => 'property-title-e', 'status' => 'signature_pending'],
            ['ref' => 'REF-0106', 'slug' => 'property-title-f', 'status' => 'available'],
        ];

        foreach ($exposeRefs as $exp) {
            $prop = $createdProperties[$exp['slug']] ?? null;
            if ($prop) {
                PropertyExpose::updateOrCreate(
                    ['reference_no' => $exp['ref']],
                    [
                        'user_id' => $client->id,
                        'property_id' => $prop->id,
                        'status' => $exp['status'],
                        'requested_at' => now()->subDays(5),
                        'unlocked_at' => $exp['status'] === 'available' ? now()->subDay() : null,
                    ]
                );
            }
        }

        // 8. Appointments (5 viewings from Client Portal)
        $appointmentItems = [
            ['ref' => 'BK-0001', 'status' => 'upcoming', 'date' => now()->addDays(3)->format('Y-m-d'), 'time' => '14:30', 'slug' => 'detached-house-sample'],
            ['ref' => 'BK-0002', 'status' => 'pending_confirmation', 'date' => now()->addDays(5)->format('Y-m-d'), 'time' => '11:00', 'slug' => 'city-apartment-sample'],
            ['ref' => 'BK-0003', 'status' => 'completed', 'date' => now()->subDays(10)->format('Y-m-d'), 'time' => '16:00', 'slug' => 'townhouse-sample'],
            ['ref' => 'BK-0004', 'status' => 'completed', 'date' => now()->subDays(18)->format('Y-m-d'), 'time' => '10:30', 'slug' => 'modern-villa-sample'],
            ['ref' => 'BK-0005', 'status' => 'cancelled', 'date' => now()->subDays(25)->format('Y-m-d'), 'time' => '15:00', 'slug' => 'penthouse-suite-sample'],
        ];

        foreach ($appointmentItems as $app) {
            $prop = $createdProperties[$app['slug']] ?? null;
            Appointment::updateOrCreate(
                ['booking_reference' => $app['ref']],
                [
                    'user_id' => $client->id,
                    'property_id' => $prop ? $prop->id : null,
                    'appointment_type' => 'Property Viewing',
                    'appointment_date' => $app['date'],
                    'appointment_time' => $app['time'],
                    'location' => $prop ? ($prop->address . ', ' . $prop->city) : 'Location placeholder, Rhein-Neckar-Kreis',
                    'status' => $app['status'],
                    'notes' => 'Viewing scheduled with Nashwan & Partner broker.',
                ]
            );
        }

        // 9. Documents
        Document::updateOrCreate(
            ['title' => 'valuation-report-REF-0003.pdf'],
            [
                'user_id' => $client->id,
                'related_type' => 'valuation_request',
                'related_id' => 1,
                'original_filename' => 'valuation-report-REF-0003.pdf',
                'file_path' => 'documents/valuation-report-REF-0003.pdf',
                'file_size_bytes' => 1258291, // 1.2 MB
                'file_type' => 'application/pdf',
                'category' => 'valuation_report',
                'is_public' => false,
            ]
        );

        // 10. Contact Inquiries
        ContactInquiry::updateOrCreate(
            ['email' => 'client.sample@domain.de'],
            [
                'name' => 'Max Mustermann',
                'phone' => '+49 170 1234567',
                'subject' => 'Consultation Request',
                'message' => 'I would like to discuss selling my residential property in Hockenheim.',
                'type' => 'consultation',
                'status' => 'new',
            ]
        );

        // 11. Additional RBAC Users (Super Admin, Editor, Agent)
        User::updateOrCreate(
            ['email' => 'superadmin@nashwan-immobilien.de'],
            [
                'name' => 'Super Administrator',
                'password' => Hash::make('password123'),
                'role' => 'super_admin',
                'phone' => '+49 176 63262176',
                'avatar_initials' => 'SA',
                'email_verified_at' => now(),
                'is_active' => true,
            ]
        );

        User::updateOrCreate(
            ['email' => 'editor@nashwan-immobilien.de'],
            [
                'name' => 'Content Editor',
                'password' => Hash::make('password123'),
                'role' => 'editor',
                'phone' => '+49 176 63262176',
                'avatar_initials' => 'CE',
                'email_verified_at' => now(),
                'is_active' => true,
            ]
        );

        User::updateOrCreate(
            ['email' => 'agent@nashwan-immobilien.de'],
            [
                'name' => 'Senior Property Broker',
                'password' => Hash::make('password123'),
                'role' => 'agent',
                'phone' => '+49 176 63262176',
                'avatar_initials' => 'AG',
                'email_verified_at' => now(),
                'is_active' => true,
            ]
        );

        // 12. Global Site Settings
        $settings = [
            ['group' => 'general', 'key' => 'site_title', 'label' => 'Website Title', 'type' => 'text', 'value' => 'Nashwan & Partner Immobilien'],
            ['group' => 'general', 'key' => 'site_tagline', 'label' => 'Tagline', 'type' => 'text', 'value' => 'Exceptional Properties in Rhein-Neckar-Kreis'],
            ['group' => 'header', 'key' => 'header_logo', 'label' => 'Main Navbar Logo', 'type' => 'image', 'value' => '/images/logo-light.svg'],
            ['group' => 'header', 'key' => 'header_cta_text', 'label' => 'Header CTA Button Text', 'type' => 'text', 'value' => 'Book a Consultation'],
            ['group' => 'header', 'key' => 'header_cta_url', 'label' => 'Header CTA Link', 'type' => 'text', 'value' => '/#consultation'],
            ['group' => 'footer', 'key' => 'footer_wordmark', 'label' => 'Large Footer Headline', 'type' => 'text', 'value' => 'Nashwan Immobilien'],
            ['group' => 'footer', 'key' => 'footer_description', 'label' => 'Footer Description', 'type' => 'textarea', 'value' => 'Real estate brokerage for properties to buy and rent across the Rhein-Neckar-Kreis region.'],
            ['group' => 'footer', 'key' => 'footer_copyright', 'label' => 'Copyright Notice', 'type' => 'text', 'value' => '© 2026 Nashwan Immobilien'],
            ['group' => 'footer', 'key' => 'footer_designer_credit', 'label' => 'Designer / Agency Credit', 'type' => 'text', 'value' => 'Designed by Qeema Tech 2026'],
            ['group' => 'footer', 'key' => 'footer_designer_url', 'label' => 'Designer Website Link', 'type' => 'text', 'value' => 'https://qeematech.net'],
            ['group' => 'contact', 'key' => 'office_address', 'label' => 'Office Address', 'type' => 'text', 'value' => 'Hinter Den Bergen 14A, 68766 Hockenheim'],
            ['group' => 'contact', 'key' => 'office_phone', 'label' => 'Telephone', 'type' => 'text', 'value' => '+49 176 63262176'],
            ['group' => 'contact', 'key' => 'office_email', 'label' => 'Inquiry Email', 'type' => 'text', 'value' => 'info@nashwan-immobilien.de'],
            ['group' => 'contact', 'key' => 'business_hours', 'label' => 'Business Hours', 'type' => 'text', 'value' => 'Mon – Fri: 09:00 – 18:00'],
            ['group' => 'social', 'key' => 'whatsapp_url', 'label' => 'WhatsApp Direct Link', 'type' => 'text', 'value' => 'https://wa.me/4917663262176'],
            ['group' => 'social', 'key' => 'instagram_url', 'label' => 'Instagram Profile', 'type' => 'text', 'value' => 'https://instagram.com/nashwan.immobilien'],
            ['group' => 'social', 'key' => 'facebook_url', 'label' => 'Facebook Page', 'type' => 'text', 'value' => 'https://facebook.com/nashwan.immobilien'],
            ['group' => 'social', 'key' => 'tiktok_url', 'label' => 'TikTok Account', 'type' => 'text', 'value' => 'https://tiktok.com/@nashwan.immobilien'],
            ['group' => 'social', 'key' => 'x_url', 'label' => 'X / Twitter Profile', 'type' => 'text', 'value' => 'https://x.com/nashwan_immo'],
        ];

        foreach ($settings as $s) {
            SiteSetting::updateOrCreate(
                ['key' => $s['key']],
                $s
            );
        }

        // 13. CMS Pages and Dynamic Modular Sections
        $homePage = Page::updateOrCreate(
            ['slug' => 'home'],
            [
                'title' => 'Home — Nashwan & Partner Immobilien',
                'template' => 'homepage',
                'status' => 'published',
                'published_at' => now(),
                'sort_order' => 1,
                'meta_title' => 'Nashwan & Partner Immobilien | Exceptional Properties in Rhein-Neckar-Kreis',
                'meta_description' => 'Discover exceptional properties for sale and rent across the Rhein-Neckar-Kreis region. Personal brokerage with clear digital processes.',
                'canonical_url' => 'https://nashwan-immobilien.de',
            ]
        );

        // Seed 9 Modular Homepage Sections
        $homeSections = [
            [
                'section_type' => 'hero',
                'title' => 'Hero Banner with Search Box',
                'sort_order' => 1,
                'is_active' => true,
                'content' => [
                    'headline' => 'Find a Place That Feels Like Home.',
                    'subheadline' => 'Discover exceptional properties for sale and rent across the Rhein-Neckar-Kreis region.',
                    'background_image' => '/images/hero-main.png',
                    'primary_cta_text' => 'Explore Properties',
                    'primary_cta_link' => '/properties',
                    'secondary_cta_text' => 'Book a Consultation',
                    'secondary_cta_link' => '#consultation',
                    'show_search_box' => true,
                ],
            ],
            [
                'section_type' => 'featured_properties',
                'title' => 'Featured Properties Carousel',
                'sort_order' => 2,
                'is_active' => true,
                'content' => [
                    'badge' => 'Selected Portfolio',
                    'headline' => 'Featured Properties',
                    'description' => 'A curated selection of prime residential and investment properties across Hockenheim and surrounding communities.',
                ],
            ],
            [
                'section_type' => 'property_types',
                'title' => 'Explore by Property Type',
                'sort_order' => 3,
                'is_active' => true,
                'content' => [
                    'badge' => 'Explore Categories',
                    'headline' => 'Find Exactly What Fits Your Life',
                ],
            ],
            [
                'section_type' => 'about_us',
                'title' => 'About Nashwan & Partner',
                'sort_order' => 4,
                'is_active' => true,
                'content' => [
                    'badge' => 'About Nashwan & Partner',
                    'headline' => 'Personal Brokerage with Clear Processes',
                    'body' => 'We combine regional market expertise in the Rhein-Neckar-Kreis with modern, transparent real estate processes. Whether you are selling your long-time family home or seeking your next residence, our dedicated team is at your side.',
                ],
            ],
            [
                'section_type' => 'services',
                'title' => 'Our Core Services',
                'sort_order' => 5,
                'is_active' => true,
                'content' => [
                    'badge' => 'Services',
                    'headline' => 'Tailored Real Estate Solutions',
                ],
            ],
            [
                'section_type' => 'how_it_works',
                'title' => 'Our 4-Step Process',
                'sort_order' => 6,
                'is_active' => true,
                'content' => [
                    'badge' => 'Process',
                    'headline' => 'How We Work Together',
                ],
            ],
            [
                'section_type' => 'why_choose_us',
                'title' => 'Why Choose Us (Dark Section)',
                'sort_order' => 7,
                'is_active' => true,
                'content' => [
                    'headline' => 'Why Discerning Clients Choose Nashwan & Partner',
                ],
            ],
            [
                'section_type' => 'consultation_cta',
                'title' => 'Consultation Booking Banner',
                'sort_order' => 8,
                'is_active' => true,
                'content' => [
                    'headline' => 'Ready to Discuss Your Property?',
                    'subheadline' => 'Schedule a non-binding personal consultation with our certified real estate experts.',
                    'cta_text' => 'Book a Consultation',
                ],
            ],
            [
                'section_type' => 'contact_location',
                'title' => 'Visit Us in Hockenheim',
                'sort_order' => 9,
                'is_active' => true,
                'content' => [
                    'headline' => 'Visit Us in Hockenheim',
                    'address' => 'Hinter Den Bergen 14A, 68766 Hockenheim',
                    'phone' => '+49 176 63262176',
                    'email' => 'info@nashwan-immobilien.de',
                ],
            ],
        ];

        foreach ($homeSections as $sec) {
            PageSection::updateOrCreate(
                ['page_id' => $homePage->id, 'section_type' => $sec['section_type']],
                $sec
            );
        }

        // Additional Content Pages
        Page::updateOrCreate(
            ['slug' => 'about'],
            [
                'title' => 'About Us — Nashwan & Partner Immobilien',
                'template' => 'default',
                'status' => 'published',
                'published_at' => now(),
                'sort_order' => 2,
                'meta_title' => 'About Us | Nashwan & Partner Immobilien',
                'meta_description' => 'Learn more about our team, our mission, and our personal brokerage approach in Hockenheim.',
            ]
        );

        Page::updateOrCreate(
            ['slug' => 'contact'],
            [
                'title' => 'Contact Us — Nashwan & Partner Immobilien',
                'template' => 'contact',
                'status' => 'published',
                'published_at' => now(),
                'sort_order' => 3,
                'meta_title' => 'Contact Us | Nashwan & Partner Immobilien',
                'meta_description' => 'Get in touch with our brokerage team in Hockenheim for free consultation and viewing inquiries.',
            ]
        );

        Page::updateOrCreate(
            ['slug' => 'imprint'],
            [
                'title' => 'Impressum — Legal Disclosure',
                'template' => 'legal',
                'status' => 'published',
                'published_at' => now(),
                'sort_order' => 10,
                'meta_title' => 'Impressum | Nashwan & Partner Immobilien',
                'meta_description' => 'Legal disclosure according to § 5 TMG for Nashwan & Partner Immobilien.',
                'no_index' => true,
            ]
        );

        Page::updateOrCreate(
            ['slug' => 'privacy'],
            [
                'title' => 'Datenschutz — Privacy Policy',
                'template' => 'legal',
                'status' => 'published',
                'published_at' => now(),
                'sort_order' => 11,
                'meta_title' => 'Datenschutzerklärung | Nashwan & Partner Immobilien',
                'meta_description' => 'Data privacy policy and GDPR compliance statement for Nashwan & Partner Immobilien.',
                'no_index' => true,
            ]
        );

        // 6. Media Library Assets, CMS Sections, Local Contacts, Service Fields & Arabic Content
        $this->call([
            MediaItemSeeder::class,
            CmsSectionsSeeder::class,
            LocalContactSeeder::class,
            ServiceFormFieldSeeder::class,
            ArabicContentSeeder::class,
            ArabicCmsSectionsSeeder::class,
        ]);
    }
}
