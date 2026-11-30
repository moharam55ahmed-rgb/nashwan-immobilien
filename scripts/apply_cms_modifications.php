<?php

require 'backend/vendor/autoload.php';
$app = require_once 'backend/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

use App\Models\PageSection;

// 1. Change existing heading & image on Hero section
$hero = PageSection::where('page_id', 2)->where('section_type', 'about_hero')->first();
if ($hero) {
    $content = $hero->content;
    $content['headline'] = 'Real Estate. With Absolute Clarity and Trust.';
    $content['image'] = '/images/hero-main.png';
    $content['background_image'] = '/images/hero-main.png';
    $hero->content = $content;
    $hero->save();
    echo "1. Updated Hero heading to: '{$content['headline']}' and image to: '{$content['image']}'\n";
} else {
    echo "1. Hero section not found!\n";
}

// 2. Add a new section: Guarantee
$newSec = PageSection::updateOrCreate(
    ['page_id' => 2, 'section_type' => 'text_image'],
    [
        'title' => 'Our Core Brokerage Guarantee',
        'sort_order' => 6,
        'is_active' => true,
        'content' => [
            'badge' => 'GUARANTEE & INTEGRITY',
            'headline' => 'Our Core Brokerage Guarantee',
            'body' => "Every property listing at Nashwan & Partner undergoes verified valuation, legal deed inspection, and transparent documentation before publication.\n\nWe guarantee professional diligence under § 34c GewO regulatory standards across Hockenheim and the Rhein-Neckar-Kreis region.",
            'dark_mode' => true,
        ]
    ]
);
echo "2. Added new section: ID={$newSec->id}, title='{$newSec->title}', headline='{$newSec->content['headline']}'\n";

// 3. Reorder two sections: swap services_overview (3 -> 4) and legal_compliance (4 -> 3)
$svc = PageSection::where('page_id', 2)->where('section_type', 'services_overview')->first();
$legal = PageSection::where('page_id', 2)->where('section_type', 'legal_compliance')->first();
if ($svc && $legal) {
    $svc->sort_order = 4;
    $svc->save();
    $legal->sort_order = 3;
    $legal->save();
    echo "3. Reordered sections: 'legal_compliance' now sort=3, 'services_overview' now sort=4\n";
}

echo "--- Current Active Sections on About Page ---\n";
$all = PageSection::where('page_id', 2)->orderBy('sort_order')->get();
foreach ($all as $s) {
    echo "  [#{$s->sort_order}] Type: {$s->section_type} | Title: {$s->title} | Headline: " . ($s->content['headline'] ?? 'N/A') . "\n";
}
