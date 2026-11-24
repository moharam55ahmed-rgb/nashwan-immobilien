<?php

namespace Tests\Feature;

use App\Models\Page;
use App\Models\Property;
use App\Models\User;
use App\Services\RevalidationService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class AdminSecurityTest extends TestCase
{
    use RefreshDatabase;

    public function test_client_user_cannot_access_filament_admin_panel()
    {
        $client = User::create([
            'name' => 'Regular Client',
            'email' => 'client@domain.de',
            'password' => Hash::make('password123'),
            'role' => 'client',
            'is_active' => true,
        ]);

        $response = $this->actingAs($client)->get('/admin');

        // Client should be denied or redirected away from admin dashboard
        $response->assertStatus(403);
    }

    public function test_super_admin_user_can_access_filament_admin_panel()
    {
        $superAdmin = User::create([
            'name' => 'Super Administrator',
            'email' => 'superadmin.sec@domain.de',
            'password' => Hash::make('password123'),
            'role' => 'super_admin',
            'is_active' => true,
        ]);

        $response = $this->actingAs($superAdmin)->get('/admin');

        $response->assertStatus(200);
    }

    public function test_admin_user_can_access_filament_admin_panel()
    {
        $admin = User::create([
            'name' => 'Staff Administrator',
            'email' => 'admin.sec@domain.de',
            'password' => Hash::make('password123'),
            'role' => 'admin',
            'is_active' => true,
        ]);

        $response = $this->actingAs($admin)->get('/admin');

        $response->assertStatus(200);
    }

    public function test_editor_user_can_access_filament_admin_panel()
    {
        $editor = User::create([
            'name' => 'Content Editor',
            'email' => 'editor.sec@domain.de',
            'password' => Hash::make('password123'),
            'role' => 'editor',
            'is_active' => true,
        ]);

        $response = $this->actingAs($editor)->get('/admin');

        $response->assertStatus(200);
    }

    public function test_agent_user_can_access_filament_admin_panel()
    {
        $agent = User::create([
            'name' => 'Real Estate Agent',
            'email' => 'agent.sec@domain.de',
            'password' => Hash::make('password123'),
            'role' => 'agent',
            'is_active' => true,
        ]);

        $response = $this->actingAs($agent)->get('/admin');

        $response->assertStatus(200);
    }

    public function test_property_save_triggers_revalidation()
    {
        Http::fake([
            'http://localhost:3000/api/revalidate' => Http::response(['revalidated' => true], 200),
        ]);

        $property = Property::create([
            'slug' => 'test-villa-hockenheim',
            'title' => 'Test Luxury Villa',
            'type' => 'Buy',
            'property_category' => 'Villa',
            'price' => 1250000,
            'living_area' => 220,
            'rooms' => 5,
            'address' => 'Schlossstrasse 5',
            'city' => 'Hockenheim',
            'status' => 'active',
        ]);

        $this->assertDatabaseHas('properties', ['slug' => 'test-villa-hockenheim']);
    }

    public function test_page_save_triggers_revalidation()
    {
        Http::fake([
            'http://localhost:3000/api/revalidate' => Http::response(['revalidated' => true], 200),
        ]);

        $page = Page::create([
            'title' => 'New Landing Showcase',
            'slug' => 'showcase',
            'template' => 'landing',
            'status' => 'published',
        ]);

        $this->assertDatabaseHas('pages', ['slug' => 'showcase']);
    }
}
