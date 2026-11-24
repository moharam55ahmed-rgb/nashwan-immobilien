<?php

namespace Tests\Feature;

use App\Models\Property;
use App\Models\PropertyImage;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PropertyTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_list_properties_with_filters(): void
    {
        $p1 = Property::create([
            'slug' => 'house-hockenheim',
            'title' => 'House in Hockenheim',
            'type' => 'Buy',
            'property_category' => 'House',
            'price' => 500000,
            'address' => 'Street 1',
            'city' => 'Hockenheim',
            'region' => 'Rhein-Neckar-Kreis',
            'living_area' => 150,
            'rooms' => 4,
            'status' => 'active',
        ]);

        $p2 = Property::create([
            'slug' => 'flat-schwetzingen',
            'title' => 'Flat in Schwetzingen',
            'type' => 'Rent',
            'property_category' => 'Apartment',
            'price' => 1200,
            'address' => 'Street 2',
            'city' => 'Schwetzingen',
            'region' => 'Rhein-Neckar-Kreis',
            'living_area' => 80,
            'rooms' => 3,
            'status' => 'active',
        ]);

        // Filter: Buy
        $resBuy = $this->getJson('/api/v1/properties?type=Buy');
        $resBuy->assertStatus(200)
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', 'house-hockenheim');

        // Filter: Location
        $resLoc = $this->getJson('/api/v1/properties?location=Schwetzingen');
        $resLoc->assertStatus(200)
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', 'flat-schwetzingen');
    }

    public function test_can_get_featured_properties(): void
    {
        Property::create([
            'slug' => 'featured-house',
            'title' => 'Featured House',
            'type' => 'Buy',
            'property_category' => 'House',
            'price' => 750000,
            'address' => 'Lindenstraße 8',
            'city' => 'Hockenheim',
            'region' => 'Rhein-Neckar-Kreis',
            'living_area' => 200,
            'rooms' => 5,
            'status' => 'active',
            'is_featured' => true,
        ]);

        $res = $this->getJson('/api/v1/properties/featured');
        $res->assertStatus(200)
            ->assertJsonPath('data.0.slug', 'featured-house');
    }

    public function test_can_get_single_property_by_slug(): void
    {
        $property = Property::create([
            'slug' => 'unique-villa',
            'title' => 'Unique Villa',
            'type' => 'Buy',
            'property_category' => 'House',
            'price' => 950000,
            'address' => 'Parkweg 1',
            'city' => 'Walldorf',
            'region' => 'Rhein-Neckar-Kreis',
            'living_area' => 220,
            'rooms' => 6,
            'status' => 'active',
        ]);

        $res = $this->getJson('/api/v1/properties/unique-villa');
        $res->assertStatus(200)
            ->assertJsonPath('data.slug', 'unique-villa')
            ->assertJsonPath('data.price', '950000.00');
    }
}
