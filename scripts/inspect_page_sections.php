<?php
require 'backend/vendor/autoload.php';
$app = require_once 'backend/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

$sections = \App\Models\PageSection::where('page_id', 2)->orderBy('sort_order')->orderBy('id')->get();
echo "Total sections for page_id=2 (About): " . $sections->count() . "\n";
foreach ($sections as $s) {
    echo "ID: {$s->id} | sort: {$s->sort_order} | type: {$s->section_type} | title: {$s->title} | headline: " . ($s->content['headline'] ?? '') . "\n";
}
