<?php

namespace Database\Seeders;

use App\Models\LocalContact;
use App\Models\ServiceFormField;
use Illuminate\Database\Seeder;

class DynamicSiteSeeder extends Seeder
{
    public function run(): void
    {
        $contacts = [
            [
                'area_name' => 'Hockenheim',
                'agent_name' => 'Nashwan Darman',
                'agent_role' => 'Owner, Nashwan & Partner Immobilien',
                'phone' => '+49 176 63262176',
                'email' => 'info@nashwan-immobilien.de',
                'address' => 'Hinter Den Bergen 14A, 68766 Hockenheim',
                'description' => 'Headquarters & Primary Brokerage',
                'sort_order' => 1,
                'is_active' => true,
            ],
            [
                'area_name' => 'Schwetzingen',
                'agent_name' => 'Nashwan Darman',
                'agent_role' => 'Owner, Nashwan & Partner Immobilien',
                'phone' => '+49 176 63262176',
                'email' => 'info@nashwan-immobilien.de',
                'address' => 'Schwetzingen & Umgebung',
                'description' => 'Residential & Historic Properties',
                'sort_order' => 2,
                'is_active' => true,
            ],
            [
                'area_name' => 'Walldorf / Wiesloch',
                'agent_name' => 'Nashwan Darman',
                'agent_role' => 'Owner, Nashwan & Partner Immobilien',
                'phone' => '+49 176 63262176',
                'email' => 'info@nashwan-immobilien.de',
                'address' => 'Walldorf & Wiesloch',
                'description' => 'Commercial & Family Homes',
                'sort_order' => 3,
                'is_active' => true,
            ],
            [
                'area_name' => 'Ketsch',
                'agent_name' => 'Nashwan Darman',
                'agent_role' => 'Owner, Nashwan & Partner Immobilien',
                'phone' => '+49 176 63262176',
                'email' => 'info@nashwan-immobilien.de',
                'address' => 'Ketsch, Rhein-Neckar-Kreis',
                'description' => 'Plots & Single-Family Homes',
                'sort_order' => 4,
                'is_active' => true,
            ],
            [
                'area_name' => 'Mannheim & Heidelberg',
                'agent_name' => 'Nashwan Darman',
                'agent_role' => 'Owner, Nashwan & Partner Immobilien',
                'phone' => '+49 176 63262176',
                'email' => 'info@nashwan-immobilien.de',
                'address' => 'Greater Metropolitan Region',
                'description' => 'Apartments & Urban Investments',
                'sort_order' => 5,
                'is_active' => true,
            ],
            [
                'area_name' => 'Other location',
                'agent_name' => 'Nashwan Darman',
                'agent_role' => 'Owner, Nashwan & Partner Immobilien',
                'phone' => '+49 176 63262176',
                'email' => 'info@nashwan-immobilien.de',
                'address' => 'Rhein-Neckar-Kreis & Surrounding',
                'description' => 'General Office Team Coverage',
                'sort_order' => 99,
                'is_active' => true,
            ],
        ];

        foreach ($contacts as $contact) {
            LocalContact::firstOrCreate(
                ['area_name' => $contact['area_name']],
                $contact
            );
        }

        // Core editable fields for all 3 services (using firstOrCreate so Admin edits are preserved)
        $coreFields = [
            // === 1. VALUATION ===
            ['valuation', 2, 'Location & basic information', 'address', 'Property address (Adresse)', 'Street, house number, postcode, city', null, 'text', null, true, 10],
            ['valuation', 2, 'Location & basic information', 'year_built', 'Year built (Baujahr)', 'e.g. 1995', null, 'text', null, true, 20],
            ['valuation', 2, 'Location & basic information', 'living_area', 'Living area (Wohnfläche)', 'Area in m²', null, 'text', null, true, 30],
            ['valuation', 2, 'Location & basic information', 'plot_area', 'Plot area (Grundstücksfläche)', 'Area in m²', null, 'text', null, false, 40],

            ['valuation', 2, 'Rooms & building features', 'rooms', 'Rooms (Zimmer)', 'e.g. 5', null, 'text', null, true, 50],
            ['valuation', 2, 'Rooms & building features', 'bathrooms', 'Bathrooms (Bäder)', 'e.g. 2', null, 'text', null, true, 60],
            ['valuation', 2, 'Rooms & building features', 'floors', 'Floors (Etagen)', 'e.g. 2', null, 'text', null, true, 70],
            ['valuation', 2, 'Rooms & building features', 'has_basement', 'Basement (Keller)', null, null, 'yes_no', null, false, 80],
            ['valuation', 2, 'Rooms & building features', 'has_garage', 'Garage', null, null, 'yes_no', null, false, 90],
            ['valuation', 2, 'Rooms & building features', 'has_balcony', 'Balcony (Balkon)', null, null, 'yes_no', null, false, 100],

            ['valuation', 2, 'Condition & renovations', 'condition', 'Overall condition (Zustand)', 'Select condition', null, 'select', [
                'First occupancy (Erstbezug)',
                'New (Neuwertig)',
                'Like new (Sehr gepflegt)',
                'Well maintained (Gepflegt)',
                'Partially renovated (Teilrenoviert)',
                'Needs renovation (Renovierungsbedürftig)',
            ], true, 110],
            ['valuation', 2, 'Condition & renovations', 'roof_status', 'Roof (Dach)', 'Last renovation / status', null, 'text', null, false, 120],
            ['valuation', 2, 'Condition & renovations', 'windows_status', 'Windows (Fenster)', 'Last renovation / status', null, 'text', null, false, 130],
            ['valuation', 2, 'Condition & renovations', 'heating_status', 'Heating (Heizung)', 'Last renovation / status', null, 'text', null, false, 140],
            ['valuation', 2, 'Condition & renovations', 'energy_certificate_info', 'Energy certificate information (Energieausweis)', 'e.g. certificate type and energy class', 'You can upload the certificate itself in step 4.', 'text', null, false, 150],

            ['valuation', 3, 'Current usage', 'usage', 'Current usage', null, null, 'yes_no', null, true, 160],
            ['valuation', 3, 'Selling plans', 'considering_selling', 'Are you considering selling the property?', null, null, 'yes_no', null, true, 170],
            ['valuation', 4, 'Contact details', 'full_name', 'Full name', 'Enter your full name', null, 'text', null, true, 180],
            ['valuation', 4, 'Contact details', 'email', 'Email address', 'name@example.com', null, 'text', null, false, 190],
            ['valuation', 4, 'Contact details', 'phone', 'Phone number', '+49 ...', null, 'text', null, false, 200],

            // === 2. SELL OR RENT ===
            ['sell_or_rent', 2, 'Property details', 'property_type', 'Property Type', 'Select property type', null, 'select', [
                'Single-family house',
                'Two-family house',
                'Multi-family building',
                'Condominium',
                'Terraced house',
                'Semi-detached house',
                'Bungalow',
                'Commercial property',
                'Land / plot',
                'Other',
            ], true, 10],
            ['sell_or_rent', 2, 'Property details', 'address', 'Property Address', 'Street, house number, postcode, city', null, 'text', null, true, 20],
            ['sell_or_rent', 2, 'Property details', 'living_area', 'Living Area', 'Area in m²', null, 'text', null, true, 30],
            ['sell_or_rent', 2, 'Property details', 'plot_area', 'Plot Area (optional)', 'Area in m²', null, 'text', null, false, 40],
            ['sell_or_rent', 2, 'Property details', 'rooms', 'Number of Rooms', 'e.g. 5', null, 'text', null, true, 50],
            ['sell_or_rent', 2, 'Property details', 'year_built', 'Year Built', 'e.g. 1998', null, 'text', null, true, 60],
            ['sell_or_rent', 2, 'Property details', 'condition', 'Property Condition', 'Select condition', null, 'select', [
                'First occupancy (Erstbezug)',
                'New (Neuwertig)',
                'Like new (Sehr gepflegt)',
                'Well maintained (Gepflegt)',
                'Partially renovated (Teilrenoviert)',
                'Needs renovation (Renovierungsbedürftig)',
            ], true, 70],
            ['sell_or_rent', 2, 'Property details', 'additional_info', 'Additional Information', 'Special features, renovations, garden, etc.', null, 'textarea', null, false, 80],
            ['sell_or_rent', 3, 'Contact details', 'full_name', 'Full Name', 'Enter your full name', null, 'text', null, true, 90],
            ['sell_or_rent', 3, 'Contact details', 'email', 'Email Address', 'name@example.com', null, 'text', null, false, 100],
            ['sell_or_rent', 3, 'Contact details', 'phone', 'Phone Number', '+49 176 63262176', null, 'text', null, false, 110],

            // === 3. SEARCH REQUEST ===
            ['search_request', 2, 'Budget & size', 'max_budget', 'Maximum budget (max. Kaltmiete / Kaufpreis)', 'e.g. 1,200 or 450,000', null, 'text', null, true, 10],
            ['search_request', 2, 'Budget & size', 'min_rooms', 'Minimum rooms (min. Zimmer)', 'e.g. 3', null, 'text', null, true, 20],
            ['search_request', 2, 'Budget & size', 'min_living_area', 'Minimum living area (min. Wohnfläche)', 'Area in m²', null, 'text', null, true, 30],
            ['search_request', 3, 'Household & requirements', 'adults_count', 'Number of adults', 'e.g. 2', null, 'text', null, true, 40],
            ['search_request', 3, 'Household & requirements', 'children_count', 'Number of children', 'e.g. 1', null, 'text', null, false, 50],
            ['search_request', 3, 'Household & requirements', 'desired_move_in_date', 'Desired move-in date', 'e.g. 01.02.2027', null, 'text', null, true, 60],
            ['search_request', 3, 'Household & requirements', 'has_pets', 'Pets allowed required?', null, null, 'yes_no', null, false, 70],
            ['search_request', 3, 'Household & requirements', 'has_parking', 'Parking / Garage required?', null, null, 'yes_no', null, false, 80],
            ['search_request', 3, 'Household & requirements', 'has_balcony', 'Balcony required?', null, null, 'yes_no', null, false, 90],
            ['search_request', 3, 'Household & requirements', 'has_terrace', 'Terrace required?', null, null, 'yes_no', null, false, 100],
            ['search_request', 3, 'Household & requirements', 'has_elevator', 'Elevator required?', null, null, 'yes_no', null, false, 110],
            ['search_request', 4, 'Financial details', 'net_income', 'Household net income / Equity', 'e.g. 3,800', null, 'text', null, false, 120],
        ];

        foreach ($coreFields as $f) {
            ServiceFormField::firstOrCreate(
                [
                    'service_key' => $f[0],
                    'field_key' => $f[3],
                ],
                [
                    'service_key' => $f[0],
                    'step_number' => $f[1],
                    'section_title' => $f[2],
                    'field_key' => $f[3],
                    'label' => $f[4],
                    'placeholder' => $f[5],
                    'helper_text' => $f[6],
                    'field_type' => $f[7],
                    'options' => $f[8],
                    'is_required' => $f[9],
                    'is_visible' => true,
                    'is_custom' => false,
                    'sort_order' => $f[10],
                ]
            );
        }
    }
}
