<?php

namespace Tests\Feature;

use App\Models\PropertyExpose;
use App\Models\PropertyRequest;
use App\Models\SearchRequest;
use App\Models\User;
use App\Models\Property;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ClientPortalWorkflowsTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_submit_sell_and_rent_out_requests(): void
    {
        $response = $this->postJson('/api/v1/property-requests', [
            'request_type' => 'Sell',
            'property_type' => 'Single-family house',
            'address' => 'Wiesenweg 12, 68799 Reilingen',
            'living_area' => 160,
            'rooms' => 5,
            'full_name' => 'Marwa Elsodany',
            'email' => 'name@example.com',
            'phone' => '+49 176 63262176',
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.request_type', 'Sell')
            ->assertJsonPath('data.status', 'received');
    }

    public function test_can_submit_search_request(): void
    {
        $response = $this->postJson('/api/v1/search-requests', [
            'request_type' => 'Buy',
            'property_types' => ['Houses', 'Apartments'],
            'preferred_cities' => ['Hockenheim', 'Schwetzingen'],
            'search_radius_km' => 25,
            'max_budget' => 850000,
            'min_rooms' => 4,
            'min_living_area' => 140,
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.request_type', 'Buy')
            ->assertJsonPath('data.status', 'active');
    }

    public function test_user_can_sign_agreement_and_unlock_expose(): void
    {
        $user = User::factory()->create();
        $property = Property::create([
            'slug' => 'sample-apartment',
            'title' => 'Property Title B',
            'type' => 'Buy',
            'property_category' => 'Apartment',
            'price' => 380000,
            'address' => 'Main Street',
            'city' => 'Schwetzingen',
            'living_area' => 95,
            'rooms' => 3,
            'status' => 'active',
        ]);

        $expose = PropertyExpose::create([
            'reference_no' => 'REF-0102',
            'user_id' => $user->id,
            'property_id' => $property->id,
            'status' => 'signature_pending',
        ]);

        $res = $this->actingAs($user, 'sanctum')
            ->postJson("/api/v1/user/exposes/{$expose->id}/sign-agreement");

        $res->assertStatus(200)
            ->assertJsonPath('data.status', 'available');

        $this->assertDatabaseHas('property_exposes', [
            'id' => $expose->id,
            'status' => 'available',
        ]);
    }
}
