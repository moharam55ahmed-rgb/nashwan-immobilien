<?php

namespace Tests\Feature;

use App\Models\MediaItem;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class MediaLibraryTest extends TestCase
{
    use RefreshDatabase;

    public function test_media_item_automatically_extracts_metadata(): void
    {
        Storage::fake('public');

        $file = UploadedFile::fake()->image('test-villa-photo.jpg', 800, 600)->size(350);
        $path = $file->store('media', 'public');

        $media = MediaItem::create([
            'path' => $path,
            'folder' => 'properties',
        ]);

        $this->assertEquals(basename($path), $media->filename);
        $this->assertEquals('/storage/' . $path, $media->url);
        $this->assertEquals('image/jpeg', $media->mime_type);
        $this->assertTrue($media->is_image);
        $this->assertFalse($media->is_document);
        $this->assertFalse($media->is_video);
        $this->assertGreaterThan(0, $media->size_bytes);
        $this->assertNotNull($media->human_readable_size);
    }

    public function test_media_item_detects_pdf_documents(): void
    {
        Storage::fake('public');

        $file = UploadedFile::fake()->create('contract-sample.pdf', 500, 'application/pdf');
        $path = $file->store('media', 'public');

        $media = MediaItem::create([
            'path' => $path,
            'folder' => 'documents',
        ]);

        $this->assertEquals(basename($path), $media->filename);
        $this->assertEquals('application/pdf', $media->mime_type);
        $this->assertTrue($media->is_document);
        $this->assertFalse($media->is_image);
    }

    public function test_media_library_filtering_by_type(): void
    {
        Storage::fake('public');

        MediaItem::create([
            'filename' => 'image1.jpg',
            'path' => 'media/image1.jpg',
            'mime_type' => 'image/jpeg',
            'size_bytes' => 1024,
        ]);

        MediaItem::create([
            'filename' => 'doc1.pdf',
            'path' => 'media/doc1.pdf',
            'mime_type' => 'application/pdf',
            'size_bytes' => 2048,
        ]);

        MediaItem::create([
            'filename' => 'video1.mp4',
            'path' => 'media/video1.mp4',
            'mime_type' => 'video/mp4',
            'size_bytes' => 4096,
        ]);

        $images = MediaItem::where('mime_type', 'like', 'image/%')->get();
        $docs = MediaItem::where('mime_type', 'like', 'application/%')->get();
        $videos = MediaItem::where('mime_type', 'like', 'video/%')->get();

        $this->assertCount(1, $images);
        $this->assertCount(1, $docs);
        $this->assertCount(1, $videos);
    }
}
