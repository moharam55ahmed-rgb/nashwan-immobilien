<?php

namespace Database\Seeders;

use App\Models\MediaItem;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

class MediaItemSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::where('role', 'admin')->first();
        $adminId = $admin?->id ?? 1;

        $items = [
            [
                'filename' => 'hero-main.png',
                'path' => 'media/hero-main.png',
                'title' => 'Nashwan Modern Architecture Villa',
                'alt_text' => 'Modern luxury villa in Hockenheim with sunset illumination and garden',
                'caption' => 'Official hero header graphic for homepage showcase',
                'folder' => 'pages',
            ],
            [
                'filename' => 'about-office.png',
                'path' => 'media/about-office.png',
                'title' => 'Nashwan & Partner Hockenheim Office',
                'alt_text' => 'Our boutique real estate brokerage office interior in Hockenheim',
                'caption' => 'Interior advisory conference room for discreet client consultations',
                'folder' => 'branding',
            ],
            [
                'filename' => 'category-houses.png',
                'path' => 'media/category-houses.png',
                'title' => 'Single-Family Houses & Villas Category',
                'alt_text' => 'Luxury detached single-family home portfolio category thumbnail',
                'caption' => 'Category thumbnail for residential homes',
                'folder' => 'properties',
            ],
            [
                'filename' => 'category-apartments.png',
                'path' => 'media/category-apartments.png',
                'title' => 'Modern Condominiums & Penthouses',
                'alt_text' => 'Penthouse and apartment portfolio category visual',
                'caption' => 'Urban living and apartment listings preview',
                'folder' => 'properties',
            ],
            [
                'filename' => 'category-commercial.png',
                'path' => 'media/category-commercial.png',
                'title' => 'Commercial & Retail Real Estate',
                'alt_text' => 'Commercial properties and investment assets category thumbnail',
                'caption' => 'Commercial brokerage listings thumbnail',
                'folder' => 'properties',
            ],
            [
                'filename' => 'category-land.png',
                'path' => 'media/category-land.png',
                'title' => 'Building Plots & Development Land',
                'alt_text' => 'Development land and building plots category thumbnail',
                'caption' => 'Land listings in Rhein-Neckar region',
                'folder' => 'properties',
            ],
            [
                'filename' => 'cta-consultation.png',
                'path' => 'media/cta-consultation.png',
                'title' => 'Private Consultation Booking Banner',
                'alt_text' => 'Boutique consultation banner with warm executive atmosphere',
                'caption' => 'Consultation appointment booking section visual',
                'folder' => 'pages',
            ],
            [
                'filename' => 'featured-house.png',
                'path' => 'media/featured-house.png',
                'title' => 'Luxury Detached Residence in Schwetzingen',
                'alt_text' => 'Exclusive architect villa with landscaped pool grounds',
                'caption' => 'Featured showcase property for premium buyers',
                'folder' => 'properties',
            ],
            [
                'filename' => 'featured-apartment.png',
                'path' => 'media/featured-apartment.png',
                'title' => 'City Penthouse with Panoramic Views',
                'alt_text' => 'High-floor modern penthouse terrace overview in Mannheim',
                'caption' => 'Featured apartment listing',
                'folder' => 'properties',
            ],
            [
                'filename' => 'featured-townhouse.png',
                'path' => 'media/featured-townhouse.png',
                'title' => 'Contemporary Multi-Story Townhouse',
                'alt_text' => 'Architectural townhouse facade in Heidelberg',
                'caption' => 'Featured urban residential listing',
                'folder' => 'properties',
            ],
            [
                'filename' => 'logo-red.svg',
                'path' => 'media/logo-red.svg',
                'title' => 'Nashwan & Partner Primary Brand Logo',
                'alt_text' => 'Nashwan & Partner Immobilien official corporate logo red',
                'caption' => 'High-resolution vector identity',
                'folder' => 'branding',
            ],
            [
                'filename' => 'sample-expose-schwetzingen.pdf',
                'path' => 'media/sample-expose-schwetzingen.pdf',
                'title' => 'Exposé — Villa Schwetzingen (Official PDF)',
                'alt_text' => 'Official PDF expose document with floor plans and valuation certificates',
                'caption' => 'Comprehensive client presentation expose with land register details',
                'folder' => 'documents',
            ],
        ];

        foreach ($items as $data) {
            MediaItem::updateOrCreate(
                ['filename' => $data['filename']],
                array_merge($data, [
                    'disk' => 'public',
                    'is_public' => true,
                    'uploaded_by' => $adminId,
                ])
            );
        }
    }
}
