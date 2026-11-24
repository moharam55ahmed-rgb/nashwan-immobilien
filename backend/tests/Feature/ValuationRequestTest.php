<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\ValuationRequest;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ValuationRequestTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_submit_5_step_valuation_request(): void
    {
        $response = $this->postJson('/api/v1/valuation-requests', [
            'property_type' => 'Single-family house (Einfamilienhaus)',
            'address' => 'Lindenstraße 8, 68766 Hockenheim',
            'year_built' => 1998,
            'living_area' => 145,
            'plot_area' => 480,
            'rooms' => 5,
            'bathrooms' => 2,
            'floors' => 2,
            'has_basement' => true,
            'has_garage' => true,
            'condition' => 'Well maintained',
            'usage' => 'Rented (Vermietung)',
            'rental_income' => '€ 1,450 / month',
            'considering_selling' => true,
            'selling_timeframe' => 'In 6 months',
            'valuation_reason' => 'Market value inquiry (Marktwert)',
            'full_name' => 'Marwa Elsodany',
            'email' => 'name@example.com',
            'phone' => '+49 176 63262176',
            'preferred_contact_method' => 'Email',
        ]);

        $response->assertStatus(201)
            ->assertJsonStructure(['message', 'reference_no', 'data'])
            ->assertJsonPath('data.property_type', 'Single-family house (Einfamilienhaus)');

        $this->assertDatabaseHas('valuation_requests', [
            'email' => 'name@example.com',
            'address' => 'Lindenstraße 8, 68766 Hockenheim',
        ]);
    }

    public function test_valuation_requires_mandatory_fields(): void
    {
        $response = $this->postJson('/api/v1/valuation-requests', []);
        $response->assertStatus(422)
            ->assertJsonValidationErrors(['property_type', 'address', 'year_built', 'living_area', 'rooms', 'bathrooms', 'condition', 'usage', 'full_name', 'email']);
    }

    public function test_can_view_valuation_result_sheet(): void
    {
        $valuation = ValuationRequest::create([
            'reference_no' => 'REF-0003',
            'property_type' => 'Single-family house (Einfamilienhaus)',
            'address' => 'Lindenstraße 8, 68766 Hockenheim',
            'year_built' => 1998,
            'living_area' => 145,
            'plot_area' => 480,
            'rooms' => 5,
            'bathrooms' => 2,
            'floors' => 2,
            'condition' => 'Well maintained',
            'usage' => 'Rented (Vermietung)',
            'valuation_reason' => 'Market value inquiry (Marktwert)',
            'full_name' => 'Marwa Elsodany',
            'email' => 'name@example.com',
            'status' => 'result_available',
            'estimated_min_value' => 520000,
            'estimated_max_value' => 560000,
            'valuation_date' => '2026-10-28',
            'summary_notes' => 'Based on comparable sales.',
        ]);

        $response = $this->getJson('/api/v1/valuation-requests/REF-0003/result');
        $response->assertStatus(200)
            ->assertJsonPath('reference_no', 'REF-0003')
            ->assertJsonPath('valuation_result.formatted_range', '€ 520.000 – € 560.000');
    }

    public function test_can_download_valuation_pdf(): void
    {
        ValuationRequest::create([
            'reference_no' => 'REF-0003',
            'property_type' => 'Single-family house',
            'address' => 'Lindenstraße 8',
            'year_built' => 1998,
            'living_area' => 145,
            'rooms' => 5,
            'bathrooms' => 2,
            'floors' => 2,
            'condition' => 'Good',
            'usage' => 'Owner',
            'valuation_reason' => 'Market value inquiry (Marktwert)',
            'full_name' => 'Marwa Elsodany',
            'email' => 'name@example.com',
        ]);

        $response = $this->get('/api/v1/valuation-requests/REF-0003/pdf');
        $response->assertStatus(200)
            ->assertHeader('Content-Disposition', 'attachment; filename="valuation-report-REF-0003.pdf"');
    }
}
