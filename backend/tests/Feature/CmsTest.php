<?php

namespace Tests\Feature;

use App\Models\Page;
use App\Models\PageSection;
use App\Models\Redirect;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class CmsTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_retrieve_published_cms_page_with_sections()
    {
        $page = Page::create([
            'title' => 'Test About Page',
            'slug' => 'test-about',
            'template' => 'default',
            'status' => 'published',
            'published_at' => now()->subDay(),
            'meta_title' => 'About Test Meta Title',
            'meta_description' => 'Test Meta Description',
        ]);

        PageSection::create([
            'page_id' => $page->id,
            'section_type' => 'text_image',
            'title' => 'Company Story',
            'content' => ['body' => 'Welcome to our company.'],
            'sort_order' => 1,
            'is_active' => true,
        ]);

        $response = $this->getJson('/api/v1/cms/pages/test-about');

        $response->assertStatus(200)
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.title', 'Test About Page')
            ->assertJsonPath('data.seo.meta_title', 'About Test Meta Title')
            ->assertJsonCount(1, 'data.sections');
    }

    public function test_draft_page_returns_404_for_public_users()
    {
        Page::create([
            'title' => 'Secret Draft Page',
            'slug' => 'secret-draft',
            'template' => 'default',
            'status' => 'draft',
        ]);

        $response = $this->getJson('/api/v1/cms/pages/secret-draft');

        $response->assertStatus(404);
    }

    public function test_editor_can_preview_draft_page()
    {
        $editor = User::create([
            'name' => 'Editor User',
            'email' => 'editor.test@domain.de',
            'password' => Hash::make('password123'),
            'role' => 'editor',
            'is_active' => true,
        ]);

        $page = Page::create([
            'title' => 'Draft In Review',
            'slug' => 'draft-in-review',
            'template' => 'default',
            'status' => 'draft',
        ]);

        $response = $this->actingAs($editor, 'sanctum')
            ->getJson('/api/v1/cms/pages/draft-in-review?preview=1');

        $response->assertStatus(200)
            ->assertJsonPath('data.title', 'Draft In Review');
    }

    public function test_global_settings_endpoint_returns_grouped_settings()
    {
        SiteSetting::create([
            'group' => 'footer',
            'key' => 'designer_credit',
            'label' => 'Credit',
            'type' => 'text',
            'value' => 'Designed by Qeema Tech 2026',
        ]);

        $response = $this->getJson('/api/v1/settings');

        $response->assertStatus(200)
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.footer.designer_credit', 'Designed by Qeema Tech 2026');
    }

    public function test_redirects_endpoint_detects_301_permanent_redirects()
    {
        Redirect::create([
            'from_path' => '/old-contact',
            'to_path' => '/contact',
            'status_code' => 301,
            'is_active' => true,
        ]);

        $response = $this->getJson('/api/v1/redirects/check?path=/old-contact');

        $response->assertStatus(200)
            ->assertJsonPath('status', 'redirect')
            ->assertJsonPath('redirect_to', '/contact')
            ->assertJsonPath('status_code', 301);
    }

    public function test_client_cannot_access_filament_panel()
    {
        $client = User::create([
            'name' => 'Client User',
            'email' => 'client.test@domain.de',
            'password' => Hash::make('password123'),
            'role' => 'client',
            'is_active' => true,
        ]);

        $this->actingAs($client, 'web')
            ->get('/admin')
            ->assertStatus(403);
    }

    public function test_super_admin_can_access_filament_panel()
    {
        $admin = User::create([
            'name' => 'Super Admin',
            'email' => 'admin.test@domain.de',
            'password' => Hash::make('password123'),
            'role' => 'super_admin',
            'is_active' => true,
        ]);

        $this->actingAs($admin, 'web')
            ->get('/admin')
            ->assertStatus(200);
    }

    public function test_sitemap_xml_generates_valid_xml()
    {
        Page::create([
            'title' => 'Sitemap Test Page',
            'slug' => 'sitemap-page',
            'template' => 'default',
            'status' => 'published',
            'no_index' => false,
        ]);

        $response = $this->get('/sitemap.xml');

        $response->assertStatus(200)
            ->assertHeader('Content-Type', 'application/xml')
            ->assertSee('sitemap-page');
    }
}
